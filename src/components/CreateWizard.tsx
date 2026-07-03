import React, { useState, useEffect, useRef } from 'react';
import { useRoute } from './Router';
import { 
  Sparkles, 
  ArrowLeft, 
  ArrowRight, 
  Smile, 
  BookOpen, 
  Palette, 
  CheckCircle2, 
  RefreshCw, 
  HelpCircle,
  FileText,
  Mail,
  Camera,
  Layers,
  Upload,
  Heart
} from 'lucide-react';
import { Book, BookPage, BookTheme, Storyline, IllustrationStyle } from '../types';

export function CreateWizard() {
  const { navigate } = useRoute();
  
  // Dynamic Catalogs fetched from DB
  const [themesList, setThemesList] = useState<BookTheme[]>([]);
  const [storylinesList, setStorylinesList] = useState<Storyline[]>([]);
  const [stylesList, setStylesList] = useState<IllustrationStyle[]>([]);
  
  // Loading and catalogs status
  const [loadingCatalogs, setLoadingCatalogs] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingStep, setSavingStep] = useState(false);

  // wizard step state (1 to 6)
  const [wizardStep, setWizardStep] = useState(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Created draft book from DB
  const [currentBook, setCurrentBook] = useState<Book | null>(null);

  // Dynamic values stored locally during configuring
  const [selectedThemeId, setSelectedThemeId] = useState<string>('');
  const [selectedStorylineId, setSelectedStorylineId] = useState<string>('');
  const [selectedStyleId, setSelectedStyleId] = useState<string>('');

  // Child details state (Pre-seeded with adorable defaults)
  const [childName, setChildName] = useState('Leo');
  const [childAge, setChildAge] = useState('5');
  const [pronouns, setPronouns] = useState('he/him');
  const [hairColor, setHairColor] = useState('Curly Brown');
  const [skinTone, setSkinTone] = useState('Light');
  const [eyeColor, setEyeColor] = useState('Brown');
  const [favoriteColor, setFavoriteColor] = useState('Indigo');
  const [traits, setTraits] = useState<string[]>(['Curious', 'Brave']);
  const [parentEmail, setParentEmail] = useState('');
  const [dedication, setDedication] = useState('');

  // Generation status and polling percentage
  const [genStatus, setGenStatus] = useState<Book['status']>('draft_image_uploaded');
  const [genStepMessage, setGenStepMessage] = useState('Awaiting starting signal...');
  const [progressPercent, setProgressPercent] = useState(5);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // ============================================================================
  // FETCH BOOK CATALOG OPTIONS FROM BACKEND API
  // ============================================================================
  useEffect(() => {
    const fetchInitialCatalogs = async () => {
      setLoadingCatalogs(true);
      try {
        const [themesRes, stylesRes] = await Promise.all([
          fetch('/.netlify/functions/catalog?action=themes').then(r => r.json()),
          fetch('/.netlify/functions/catalog?action=styles').then(r => r.json())
        ]);
        setThemesList(themesRes || []);
        setStylesList(stylesRes || []);
      } catch (err) {
        console.error("Failed to load catalog configurations from database:", err);
        setErrorMsg("Failed to connect to catalog database. Please verify backend is running.");
      } finally {
        setLoadingCatalogs(false);
      }
    };
    fetchInitialCatalogs();
  }, []);

  // Fetch storylines filtered by selected theme
  useEffect(() => {
    if (!selectedThemeId) {
      setStorylinesList([]);
      return;
    }
    const fetchStorylines = async () => {
      try {
        const res = await fetch(`/.netlify/functions/catalog?action=storylines&themeId=${selectedThemeId}`);
        const data = await res.json();
        setStorylinesList(data || []);
      } catch (err) {
        console.error("Failed to load storyline templates:", err);
      }
    };
    fetchStorylines();
  }, [selectedThemeId]);

  // Sync title and dedication automatically on child name changes
  useEffect(() => {
    if (childName && !dedication) {
      setDedication(`To my beloved ${childName}, may your journey through life be filled with magic and endless wonder.`);
    }
  }, [childName]);

  // ============================================================================
  // STEP 1: UPLOAD CHILD REFERENCE PHOTO (CREATES LIVE BACKEND DRAFT RECORD)
  // ============================================================================
  const processImageFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      await createDraftBook(base64String, file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const createDraftBook = async (base64Image: string, fileName: string) => {
    setUploadingImage(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/.netlify/functions/books?action=start-with-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64Image, fileName })
      });
      if (!res.ok) throw new Error("Server rejected image creation request.");
      
      const bookData: Book = await res.json();
      setCurrentBook(bookData);
      setWizardStep(2); // Go to theme select
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to upload reference character image.");
    } finally {
      setUploadingImage(false);
    }
  };

  // ============================================================================
  // STEP ROUTE ACTIONS (SAVES PARAMETERS BACKEND OR DATABASES IMMEDIATELY)
  // ============================================================================

  // Step 2: Select Theme
  const handleSelectTheme = async (themeId: string) => {
    if (!currentBook) return;
    setSavingStep(true);
    setSelectedThemeId(themeId);
    try {
      const res = await fetch('/.netlify/functions/books?action=select-theme', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId: currentBook.id, themeId })
      });
      if (res.ok) {
        const updated = await res.json();
        setCurrentBook(updated);
        setWizardStep(3); // Go to storylines selection
      }
    } catch (err) {
      console.error("Error saving theme choice:", err);
    } finally {
      setSavingStep(false);
    }
  };

  // Step 3: Select Storyline
  const handleSelectStoryline = async (storylineId: string) => {
    if (!currentBook) return;
    setSavingStep(true);
    setSelectedStorylineId(storylineId);
    try {
      const res = await fetch('/.netlify/functions/books?action=select-storyline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId: currentBook.id, storylineId })
      });
      if (res.ok) {
        const updated = await res.json();
        setCurrentBook(updated);
        setWizardStep(4); // Go to child details
      }
    } catch (err) {
      console.error("Error saving storyline choice:", err);
    } finally {
      setSavingStep(false);
    }
  };

  // Step 4: Add / Confirm Child Details
  const handleSaveChildDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentBook) return;
    if (!childName.trim()) {
      alert("Child name is required to continue.");
      return;
    }
    if (!parentEmail.trim() || !parentEmail.includes('@')) {
      alert("Please provide a valid parent email address to save progress.");
      return;
    }

    setSavingStep(true);
    try {
      const res = await fetch('/.netlify/functions/books?action=child-details', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookId: currentBook.id,
          child_name: childName,
          child_age: parseInt(childAge, 10),
          pronouns,
          hairColor,
          skinTone,
          eyeColor,
          favoriteColor,
          personalityTraits: traits,
          customer_email: parentEmail,
          dedication
        })
      });

      if (res.ok) {
        const updated = await res.json();
        setCurrentBook(updated);
        setWizardStep(5); // Go to style select
      }
    } catch (err) {
      console.error("Error saving child metadata details:", err);
    } finally {
      setSavingStep(false);
    }
  };

  // Step 5: Select Style
  const handleSelectStyle = async (styleId: string) => {
    if (!currentBook) return;
    setSavingStep(true);
    setSelectedStyleId(styleId);
    try {
      const res = await fetch('/.netlify/functions/books?action=select-style', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId: currentBook.id, styleId })
      });
      if (res.ok) {
        const updated = await res.json();
        setCurrentBook(updated);
        setWizardStep(6); // Go to Final Review Screen step
      }
    } catch (err) {
      console.error("Error saving illustration art style selection:", err);
    } finally {
      setSavingStep(false);
    }
  };

  const handleStartGeneration = () => {
    if (!currentBook) return;
    setWizardStep(7); // Go to Generation progress step
    triggerBookGeneration(currentBook.id);
  };

  // Step 6: Trigger full AI production pipeline
  const triggerBookGeneration = async (bookId: string) => {
    setGenStatus('generating_character');
    setGenStepMessage('Connecting to Gemini AI and initializing Character Bible...');
    setProgressPercent(5);

    try {
      const res = await fetch('/.netlify/functions/generation?action=start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.jobId) {
          runStepByStepGeneration(data.jobId, bookId);
        } else {
          throw new Error("No jobId returned from start action");
        }
      } else {
        setGenStatus('failed');
        setGenStepMessage('The generation engine rejected the configuration request.');
      }
    } catch (err) {
      setGenStatus('failed');
      setGenStepMessage('Connection error starting production pipeline.');
    }
  };

  // Run step-by-step pipeline recursively to prevent serverless execution timeouts
  const runStepByStepGeneration = async (jobId: string, bookId: string) => {
    try {
      const res = await fetch('/.netlify/functions/generation?action=process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId })
      });
      if (!res.ok) {
        throw new Error("Step processing failed on backend");
      }

      const jobData = await res.json();

      if (jobData.status === 'completed') {
        setGenStatus('ready');
        setGenStepMessage('Completed all pages!');
        setProgressPercent(100);
      } else if (jobData.status === 'failed') {
        setGenStatus('failed');
        setGenStepMessage(jobData.error_message || 'The AI pipeline halted with an error.');
      } else {
        // Increment progress percent smoothly
        setProgressPercent(jobData.progress_percent || 20);

        // Fetch book progress message
        const bRes = await fetch(`/.netlify/functions/books?action=get-book&bookId=${bookId}`);
        if (bRes.ok) {
          const bData = await bRes.json();
          if (bData.book) {
            setGenStepMessage(bData.book.generation_step || `Processing step ${jobData.job_step}...`);
          }
        } else {
          setGenStepMessage(`Processing step ${jobData.job_step}...`);
        }

        // Call next step in pipeline
        setTimeout(() => {
          runStepByStepGeneration(jobId, bookId);
        }, 500);
      }
    } catch (err) {
      console.error("Step-by-step processing error:", err);
      // Wait and try again in case of transient network noise
      setTimeout(() => {
        runStepByStepGeneration(jobId, bookId);
      }, 3000);
    }
  };

  const toggleTrait = (trait: string) => {
    if (traits.includes(trait)) {
      setTraits(traits.filter(t => t !== trait));
    } else {
      if (traits.length < 3) {
        setTraits([...traits, trait]);
      } else {
        alert("Select at most 3 traits for descriptive alignment.");
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2D2A4A] flex flex-col justify-between font-sans">
      
      {/* Editorial Top Navigation Header */}
      <header className="bg-[#FDFBF7]/90 backdrop-blur-md border-b border-[#2D2A4A]/5 sticky top-0 z-50 px-8 py-5 flex items-center justify-between">
        <button 
          onClick={() => {
            if (wizardStep > 1 && wizardStep < 7) {
              setWizardStep(wizardStep - 1);
            } else {
              navigate('/');
            }
          }}
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#2D2A4A]/60 hover:text-[#1A1833] transition"
        >
          <ArrowLeft size={16} /> {wizardStep === 1 ? 'Exit Editor' : 'Back'}
        </button>
        
        <div className="flex items-center gap-2">
          <Sparkles className="text-[#1A1833]" size={18} />
          <span className="font-serif italic font-medium text-lg text-[#1A1833]">mebook.ai creator</span>
        </div>

        {/* Step dots */}
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5, 6, 7].map((s) => (
            <span 
              key={s} 
              className={`w-3 h-3 rounded-full border border-[#2D2A4A]/10 transition-all duration-300 ${s === wizardStep ? 'bg-[#1A1833] w-6' : s < wizardStep ? 'bg-[#1A1833]/50' : 'bg-[#2D2A4A]/5'}`} 
            />
          ))}
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-12 md:py-16">
        
        {errorMsg && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {/* STEP 1: UPLOAD KID IMAGE */}
        {wizardStep === 1 && (
          <div className="space-y-8 max-w-2xl mx-auto bg-white p-8 md:p-12 rounded-[32px] border border-[#2D2A4A]/5 shadow-sm">
            <div className="space-y-3 text-center">
              <span className="text-[10px] font-bold text-[#2D2A4A]/50 uppercase tracking-widest font-mono">Step 1 of 7</span>
              <h2 className="text-3xl font-serif text-[#1A1833] italic font-medium tracking-tight">Upload Child Photo</h2>
              <p className="text-sm text-[#2D2A4A]/60 leading-relaxed font-light">
                The uploaded photo is used only as visual inspiration to create a safe storybook-style character. The final illustration will not be a realistic copy of the child.
              </p>
            </div>

            {/* Custom drag-and-drop zone */}
            <div 
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="group border-2 border-dashed border-[#2D2A4A]/10 hover:border-[#1A1833]/40 rounded-[28px] p-10 bg-[#FDFBF7]/40 hover:bg-[#EEF2FF]/20 text-center cursor-pointer transition-all space-y-4"
            >
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden" 
              />
              
              <div className="w-16 h-16 rounded-full bg-white border border-[#2D2A4A]/5 flex items-center justify-center mx-auto text-[#2D2A4A]/60 group-hover:scale-110 transition shadow-sm">
                {uploadingImage ? <RefreshCw className="animate-spin text-slate-400" size={24} /> : <Upload size={24} />}
              </div>

              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#1A1833]">
                  {uploadingImage ? "Processing reference file..." : "Drag and drop or click to upload photo"}
                </p>
                <p className="text-[11px] text-[#2D2A4A]/40 font-light">
                  PNG, JPG, or JPEG up to 10MB
                </p>
              </div>
            </div>

            {/* Guidance block */}
            <div className="p-5 bg-[#FDFBF7] rounded-2xl border border-[#2D2A4A]/5">
              <h4 className="text-xs font-bold text-[#1A1833] flex items-center gap-1.5 mb-1.5">
                <Smile size={14} className="text-amber-500" /> Character Inspiration Guidelines
              </h4>
              <p className="text-xs text-[#2D2A4A]/60 leading-relaxed font-light">
                This image helps guide the character's visual depiction. For the best result, upload a clear front-facing photo of the child. We do not store or sell photos.
              </p>
            </div>
          </div>
        )}

        {/* STEP 2: SELECT BOOK THEME */}
        {wizardStep === 2 && (
          <div className="space-y-8 bg-white p-8 md:p-12 rounded-[32px] border border-[#2D2A4A]/5 shadow-sm">
            <div className="space-y-3">
              <span className="text-[10px] font-bold text-[#2D2A4A]/50 uppercase tracking-widest font-mono">Step 2 of 7</span>
              <h2 className="text-3xl font-serif text-[#1A1833] italic font-medium tracking-tight">Select Story Theme</h2>
              <p className="text-sm text-[#2D2A4A]/60 font-light">Choose a beautiful theme to filter custom storylines specifically for your child's age range.</p>
            </div>

            {loadingCatalogs ? (
              <div className="text-center py-12"><RefreshCw className="animate-spin mx-auto text-slate-400" /></div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {themesList.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => handleSelectTheme(t.id)}
                    disabled={savingStep}
                    className="p-5 rounded-2xl border border-[#2D2A4A]/10 hover:border-[#1A1833] text-left hover:shadow-md transition-all bg-[#FDFBF7]/30 hover:bg-white flex flex-col justify-between gap-4 h-40 group"
                  >
                    <span className="text-3xl group-hover:scale-115 transition duration-300">{t.icon}</span>
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-[#1A1833] uppercase tracking-wider">{t.name}</h4>
                      <p className="text-[10px] text-[#2D2A4A]/50 font-light leading-snug line-clamp-2">{t.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STEP 3: SELECT STORYLINE */}
        {wizardStep === 3 && (
          <div className="space-y-8 bg-white p-8 md:p-12 rounded-[32px] border border-[#2D2A4A]/5 shadow-sm">
            <div className="space-y-3">
              <span className="text-[10px] font-bold text-[#2D2A4A]/50 uppercase tracking-widest font-mono">Step 3 of 7</span>
              <h2 className="text-3xl font-serif text-[#1A1833] italic font-medium tracking-tight">Select Storyline Arc</h2>
              <p className="text-sm text-[#2D2A4A]/60 font-light">Choose the perfect storyline narrative. These arcs have proven educational metrics and cute plot points.</p>
            </div>

            {storylinesList.length === 0 ? (
              <div className="text-center py-12 text-xs text-[#2D2A4A]/50 italic">No storylines found for this theme.</div>
            ) : (
              <div className="space-y-3.5">
                {storylinesList.map((sl) => (
                  <button
                    key={sl.id}
                    onClick={() => handleSelectStoryline(sl.id)}
                    disabled={savingStep}
                    className="w-full p-6 rounded-2xl border border-[#2D2A4A]/10 hover:border-[#1A1833] hover:shadow-sm transition-all bg-[#FDFBF7]/30 hover:bg-white text-left flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                  >
                    <div className="space-y-1 max-w-xl">
                      <h4 className="text-xs font-bold text-[#1A1833] uppercase tracking-wider">{sl.title}</h4>
                      <p className="text-xs text-[#2D2A4A]/60 leading-relaxed font-light">{sl.description}</p>
                      <div className="flex items-center gap-4 pt-1 text-[10px] font-mono font-bold text-indigo-600">
                        <span>Ages: {sl.age_min}-{sl.age_max} yrs</span>
                        <span>•</span>
                        <span>Length: {sl.default_page_count} pgs</span>
                      </div>
                    </div>
                    
                    <div className="text-xs font-semibold px-4 py-2 bg-[#1A1833] text-white rounded-full flex items-center gap-1.5 self-end sm:self-auto shrink-0 transition group-hover:translate-x-1">
                      Choose Arc <ArrowRight size={14} />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STEP 4: ADD / CONFIRM CHILD DETAILS */}
        {wizardStep === 4 && (
          <form onSubmit={handleSaveChildDetails} className="space-y-8 bg-white p-8 md:p-12 rounded-[32px] border border-[#2D2A4A]/5 shadow-sm">
            <div className="space-y-3">
              <span className="text-[10px] font-bold text-[#2D2A4A]/50 uppercase tracking-widest font-mono">Step 4 of 7</span>
              <h2 className="text-3xl font-serif text-[#1A1833] italic font-medium tracking-tight">Add Hero Metadata</h2>
              <p className="text-sm text-[#2D2A4A]/60 font-light">Confirm pronouns, visual description traits, and your receipt email details.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#1A1833] uppercase tracking-wider">Child's Name</label>
                <input 
                  type="text"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-4 py-3 text-sm text-[#2D2A4A] focus:outline-none focus:border-[#1A1833]"
                  required
                />
              </div>

              {/* Age */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#1A1833] uppercase tracking-wider">Child's Age</label>
                <select 
                  value={childAge}
                  onChange={(e) => setChildAge(e.target.value)}
                  className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-4 py-3 text-sm text-[#2D2A4A] focus:outline-none"
                >
                  {[2, 3, 4, 5, 6, 7, 8, 9, 10].map(a => (
                    <option key={a} value={a}>{a} Years Old</option>
                  ))}
                </select>
              </div>

              {/* Pronouns */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#1A1833] uppercase tracking-wider">Pronouns</label>
                <div className="grid grid-cols-3 gap-2">
                  {['he/him', 'she/her', 'they/them'].map(p => (
                    <button
                      type="button"
                      key={p}
                      onClick={() => setPronouns(p)}
                      className={`py-2.5 text-xs font-bold rounded-xl transition border ${pronouns === p ? 'bg-[#EEF2FF] border-[#4338ca] text-[#4338ca]' : 'bg-[#FDFBF7] border-[#2D2A4A]/10 text-[#2D2A4A]/70'}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Favorite color */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#1A1833] uppercase tracking-wider">Favorite Color</label>
                <input 
                  type="text"
                  value={favoriteColor}
                  onChange={(e) => setFavoriteColor(e.target.value)}
                  placeholder="e.g. Lavender, Emerald Green"
                  className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-4 py-3 text-sm text-[#2D2A4A] focus:outline-none"
                />
              </div>

              {/* Hair Color selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#1A1833] uppercase tracking-wider">Hair style/color</label>
                <select 
                  value={hairColor}
                  onChange={(e) => setHairColor(e.target.value)}
                  className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-4 py-3 text-sm text-[#2D2A4A] focus:outline-none"
                >
                  <option>Curly Brown</option>
                  <option>Short Blonde</option>
                  <option>Blonde Pigtails</option>
                  <option>Wavy Black</option>
                  <option>Straight Red</option>
                  <option>Spiky Black</option>
                  <option>Curly Dark Brown</option>
                </select>
              </div>

              {/* Eye Color */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#1A1833] uppercase tracking-wider">Eye color</label>
                <select 
                  value={eyeColor}
                  onChange={(e) => setEyeColor(e.target.value)}
                  className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-4 py-3 text-sm text-[#2D2A4A] focus:outline-none"
                >
                  <option>Brown</option>
                  <option>Blue</option>
                  <option>Green</option>
                  <option>Hazel</option>
                  <option>Dark Brown</option>
                </select>
              </div>

              {/* Traits checklist */}
              <div className="md:col-span-2 border-t border-[#2D2A4A]/5 pt-6 space-y-3">
                <label className="text-xs font-bold text-[#1A1833] uppercase tracking-wider block">Personality Traits (Max 3)</label>
                <div className="flex flex-wrap gap-2">
                  {['Curious', 'Brave', 'Creative', 'Friendly', 'Quiet', 'Lively', 'Kind', 'Generous', 'Dreamer', 'Helpful'].map(t => {
                    const active = traits.includes(t);
                    return (
                      <button
                        type="button"
                        key={t}
                        onClick={() => toggleTrait(t)}
                        className={`px-4 py-2 rounded-full text-xs font-bold transition border ${active ? 'bg-[#1A1833] border-[#1A1833] text-white shadow-sm' : 'bg-[#FDFBF7] border-[#2D2A4A]/10 text-[#2D2A4A]/60 hover:bg-[#2D2A4A]/5'}`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dedication Textbox */}
              <div className="md:col-span-2 border-t border-[#2D2A4A]/5 pt-6 space-y-1.5">
                <label className="text-xs font-bold text-[#1A1833] uppercase tracking-wider block">Dedication Message (Printed on first page)</label>
                <textarea 
                  rows={2}
                  value={dedication}
                  onChange={(e) => setDedication(e.target.value)}
                  className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl p-4 text-sm text-[#2D2A4A] focus:outline-none"
                />
              </div>

              {/* Parent Email */}
              <div className="md:col-span-2 border-t border-[#2D2A4A]/5 pt-6 space-y-1.5">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-bold text-[#1A1833] uppercase tracking-wider flex items-center gap-1.5">
                    <Mail size={14} /> Parent / Customer Email
                  </label>
                  <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded font-mono">DRAFT RESTORE KEY</span>
                </div>
                <input 
                  type="email"
                  placeholder="e.g. you@example.com"
                  value={parentEmail}
                  onChange={(e) => setParentEmail(e.target.value)}
                  className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-4 py-3.5 text-sm text-[#2D2A4A] placeholder-[#2D2A4A]/30 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  required
                />
                <p className="text-[10px] text-[#2D2A4A]/40 font-light leading-snug">
                  We secure draft books using parent email. You will use this email during mock Checkout to retrieve print packages.
                </p>
              </div>

            </div>

            <div className="border-t border-[#2D2A4A]/5 pt-6 flex justify-end">
              <button
                type="submit"
                disabled={savingStep}
                className="px-8 py-3.5 bg-[#1A1833] hover:bg-[#2D2A4A] text-white rounded-full font-bold shadow-md transition-all inline-flex items-center gap-2"
              >
                {savingStep ? "Saving details..." : "Save & Continue"} <ArrowRight size={16} />
              </button>
            </div>
          </form>
        )}

        {/* STEP 5: SELECT ILLUSTRATION STYLE */}
        {wizardStep === 5 && (
          <div className="space-y-8 bg-white p-8 md:p-12 rounded-[32px] border border-[#2D2A4A]/5 shadow-sm">
            <div className="space-y-3">
              <span className="text-[10px] font-bold text-[#2D2A4A]/50 uppercase tracking-widest font-mono">Step 5 of 7</span>
              <h2 className="text-3xl font-serif text-[#1A1833] italic font-medium tracking-tight">Select Illustration Style</h2>
              <p className="text-sm text-[#2D2A4A]/60 font-light">Pick the art style that will render child-friendly, consistent images across the book pages.</p>
            </div>

            {loadingCatalogs ? (
              <div className="text-center py-12"><RefreshCw className="animate-spin mx-auto text-slate-400" /></div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {stylesList.map((st) => (
                  <button
                    key={st.id}
                    onClick={() => handleSelectStyle(st.id)}
                    disabled={savingStep}
                    className="p-5 rounded-2xl border border-[#2D2A4A]/10 hover:border-[#1A1833] text-center hover:shadow-md transition-all bg-[#FDFBF7]/30 hover:bg-white flex flex-col justify-between gap-3 h-52 group"
                  >
                    <img 
                      src={st.preview_image_url} 
                      alt={st.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-24 object-cover rounded-xl border border-[#2D2A4A]/5 shadow-inner" 
                    />
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-bold text-[#1A1833] uppercase tracking-wider">{st.name}</h4>
                      <p className="text-[9px] text-[#2D2A4A]/40 font-light leading-tight line-clamp-2">{st.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STEP 6: FINAL REVIEW SCREEN */}
        {wizardStep === 6 && currentBook && (
          <div className="space-y-8 bg-white p-8 md:p-12 rounded-[32px] border border-[#2D2A4A]/5 shadow-sm">
            <div className="space-y-3">
              <span className="text-[10px] font-bold text-[#2D2A4A]/50 uppercase tracking-widest font-mono">Step 6 of 7</span>
              <h2 className="text-3xl font-serif text-[#1A1833] italic font-medium tracking-tight">Review Your Story Parameters</h2>
              <p className="text-sm text-[#2D2A4A]/60 font-light">
                Please double check all your configurations. Once you click generate, the Gemini AI pipeline will compile your custom children's book.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-4">
              
              {/* Left column: Photo and Style Preview */}
              <div className="md:col-span-5 space-y-6">
                
                {/* Kid Photo Box */}
                <div className="bg-[#FDFBF7] p-5 rounded-2xl border border-[#2D2A4A]/5 text-center space-y-3">
                  <span className="text-[10px] font-bold text-[#2D2A4A]/40 uppercase tracking-widest font-mono block">Visual Inspiration Photo</span>
                  <div className="w-32 h-32 rounded-full overflow-hidden mx-auto border-2 border-indigo-100 shadow-sm bg-indigo-50/50 flex items-center justify-center">
                    {currentBook.child_reference_image_url ? (
                      <img 
                        src={currentBook.child_reference_image_url} 
                        alt="Child Reference" 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-2xl">👦👧</div>
                    )}
                  </div>
                  <p className="text-[10px] text-[#2D2A4A]/50 leading-relaxed font-light">
                    Used as style inspiration for safe storybook illustration.
                  </p>
                </div>

                {/* Selected Style Box */}
                {stylesList.find(st => st.id === selectedStyleId || st.id === currentBook.illustration_style_id) && (
                  <div className="bg-[#FDFBF7] p-5 rounded-2xl border border-[#2D2A4A]/5 space-y-3">
                    <span className="text-[10px] font-bold text-[#2D2A4A]/40 uppercase tracking-widest font-mono block">Selected Art Style</span>
                    {(() => {
                      const stObj = stylesList.find(st => st.id === selectedStyleId || st.id === currentBook.illustration_style_id);
                      return (
                        <>
                          <img 
                            src={stObj?.preview_image_url} 
                            alt={stObj?.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-24 object-cover rounded-xl border border-[#2D2A4A]/5 shadow-sm"
                          />
                          <div className="text-center">
                            <h4 className="text-xs font-bold text-[#1A1833] uppercase tracking-wider">{stObj?.name}</h4>
                            <p className="text-[10px] text-[#2D2A4A]/50 font-light leading-snug">{stObj?.description}</p>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>

              {/* Right column: Details and Story Settings */}
              <div className="md:col-span-7 space-y-6">
                
                {/* Child metadata list */}
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-[#1A1833] uppercase tracking-wider border-b border-[#2D2A4A]/5 pb-2">Hero Profile</h3>
                  <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs">
                    <div>
                      <span className="text-[#2D2A4A]/40 block uppercase tracking-wider text-[9px] font-mono">Hero's Name</span>
                      <span className="font-semibold text-[#1A1833]">{childName}</span>
                    </div>
                    <div>
                      <span className="text-[#2D2A4A]/40 block uppercase tracking-wider text-[9px] font-mono">Hero's Age</span>
                      <span className="font-semibold text-[#1A1833]">{childAge} Years Old</span>
                    </div>
                    <div>
                      <span className="text-[#2D2A4A]/40 block uppercase tracking-wider text-[9px] font-mono">Pronouns</span>
                      <span className="font-semibold text-[#1A1833]">{pronouns}</span>
                    </div>
                    <div>
                      <span className="text-[#2D2A4A]/40 block uppercase tracking-wider text-[9px] font-mono">Favorite Color</span>
                      <span className="font-semibold text-[#1A1833]">{favoriteColor}</span>
                    </div>
                    <div>
                      <span className="text-[#2D2A4A]/40 block uppercase tracking-wider text-[9px] font-mono">Hair Style</span>
                      <span className="font-semibold text-[#1A1833]">{hairColor}</span>
                    </div>
                    <div>
                      <span className="text-[#2D2A4A]/40 block uppercase tracking-wider text-[9px] font-mono">Eye Color</span>
                      <span className="font-semibold text-[#1A1833]">{eyeColor}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[#2D2A4A]/40 block uppercase tracking-wider text-[9px] font-mono">Personality Traits</span>
                      <div className="flex gap-1.5 flex-wrap pt-1">
                        {traits.map(tr => (
                          <span key={tr} className="px-2.5 py-0.5 bg-[#EEF2FF] border border-indigo-100 rounded-full text-[10px] text-indigo-700 font-bold">{tr}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Narrative arc selections */}
                <div className="space-y-4 pt-4 border-t border-[#2D2A4A]/5">
                  <h3 className="text-xs font-bold text-[#1A1833] uppercase tracking-wider border-b border-[#2D2A4A]/5 pb-2">Narrative Core</h3>
                  <div className="space-y-3 text-xs">
                    <div>
                      <span className="text-[#2D2A4A]/40 block uppercase tracking-wider text-[9px] font-mono">Theme Category</span>
                      <span className="font-semibold text-[#1A1833] uppercase tracking-wide">
                        {themesList.find(t => t.id === selectedThemeId || t.id === currentBook.theme_id)?.name || currentBook.story_settings?.theme}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#2D2A4A]/40 block uppercase tracking-wider text-[9px] font-mono">Selected Storyline</span>
                      <div className="p-3.5 bg-[#FDFBF7] rounded-xl border border-[#2D2A4A]/5 mt-1 space-y-1">
                        <span className="font-bold text-[#1A1833] block">
                          {storylinesList.find(s => s.id === selectedStorylineId || s.id === currentBook.storyline_id)?.title || "Custom Storyline"}
                        </span>
                        <p className="text-[11px] text-[#2D2A4A]/60 font-light leading-relaxed">
                          {storylinesList.find(s => s.id === selectedStorylineId || s.id === currentBook.storyline_id)?.description}
                        </p>
                      </div>
                    </div>
                    {dedication && (
                      <div>
                        <span className="text-[#2D2A4A]/40 block uppercase tracking-wider text-[9px] font-mono">Dedication Text</span>
                        <p className="italic text-[#2D2A4A]/70 font-serif pt-0.5 font-light">"{dedication}"</p>
                      </div>
                    )}
                    <div>
                      <span className="text-[#2D2A4A]/40 block uppercase tracking-wider text-[9px] font-mono">Notification / Receipt Email</span>
                      <span className="font-semibold text-[#1A1833] font-mono">{parentEmail}</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>

            <div className="border-t border-[#2D2A4A]/5 pt-8 flex justify-between items-center">
              <button 
                onClick={() => setWizardStep(5)}
                className="text-xs font-bold text-[#1A1833] uppercase tracking-wider hover:underline flex items-center gap-1"
              >
                <ArrowLeft size={14} /> Back to Styles
              </button>
              
              <button
                onClick={handleStartGeneration}
                className="px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full font-bold shadow-md transition-all inline-flex items-center gap-2 text-sm"
              >
                Generate My Book <Sparkles size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 7: GENERATE & PROGRESS MONITOR */}
        {wizardStep === 7 && (
          <div className="space-y-8 max-w-xl mx-auto bg-white p-8 md:p-12 rounded-[32px] border border-[#2D2A4A]/5 shadow-sm text-center">
            
            <div className="space-y-4">
              <div className="w-20 h-20 bg-[#FDFBF7] text-[#1A1833] border border-[#2D2A4A]/10 rounded-full flex items-center justify-center mx-auto shadow-sm">
                {genStatus === 'ready' ? (
                  <CheckCircle2 size={36} className="text-emerald-500 animate-bounce" />
                ) : genStatus === 'failed' ? (
                  <HelpCircle size={36} className="text-rose-500" />
                ) : (
                  <RefreshCw className="animate-spin text-[#1A1833]" size={32} />
                )}
              </div>

              <div className="space-y-1">
                <h3 className="font-serif text-2xl font-bold italic text-[#1A1833]">
                  {genStatus === 'generating_character' && "Character Bible Sync..."}
                  {genStatus === 'generating_story' && "Drafting Gemini Narrative..."}
                  {genStatus === 'generating_prompts' && "Synthesizing Art Prompts..."}
                  {genStatus === 'generating_images' && "Drawing Book Pages..."}
                  {genStatus === 'ready' && "Your Masterpiece is Compiled!"}
                  {genStatus === 'failed' && "AI Pipeline Halts"}
                </h3>
                <p className="text-xs text-[#2D2A4A]/60 max-w-sm mx-auto font-light leading-relaxed">
                  {genStepMessage}
                </p>
              </div>

              {/* Progress Bar Container */}
              <div className="space-y-1.5 pt-4">
                <div className="flex justify-between text-[10px] font-mono font-bold uppercase tracking-wider text-[#2D2A4A]/50">
                  <span>Compilation Engine Status</span>
                  <span>{progressPercent}%</span>
                </div>
                <div className="w-full h-2 bg-[#2D2A4A]/5 rounded-full overflow-hidden border border-[#2D2A4A]/5">
                  <div 
                    className="h-full bg-[#1A1833] transition-all duration-500 rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Dynamic steps logs checklist */}
              <div className="pt-6 border-t border-[#2D2A4A]/5 space-y-3.5 text-left text-xs font-semibold max-w-xs mx-auto">
                <div className="flex items-center justify-between text-[#2D2A4A]/80">
                  <span className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${genStatus !== 'idle' ? 'bg-[#1A1833]' : 'bg-[#2D2A4A]/10'}`} />
                    Character Bible Generation
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-wider font-bold text-indigo-600">
                    {genStatus === 'generating_character' ? 'Active' : 'Completed'}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[#2D2A4A]/80">
                  <span className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${['generating_story', 'generating_prompts', 'generating_images', 'ready'].includes(genStatus) ? 'bg-[#1A1833]' : 'bg-[#2D2A4A]/10'}`} />
                    Personalized Story Narration
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-wider font-bold text-indigo-600">
                    {genStatus === 'generating_story' ? 'Active' : 
                     ['generating_character'].includes(genStatus) ? 'Pending' : 'Completed'}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[#2D2A4A]/80">
                  <span className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${['generating_prompts', 'generating_images', 'ready'].includes(genStatus) ? 'bg-[#1A1833]' : 'bg-[#2D2A4A]/10'}`} />
                    Stable Style Prompts Compile
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-wider font-bold text-indigo-600">
                    {genStatus === 'generating_prompts' ? 'Active' : 
                     ['generating_character', 'generating_story'].includes(genStatus) ? 'Pending' : 'Completed'}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[#2D2A4A]/80">
                  <span className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${genStatus === 'ready' ? 'bg-[#1A1833]' : 'bg-[#2D2A4A]/10'}`} />
                    High-Fidelity Artwork Render
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-wider font-bold text-indigo-600">
                    {genStatus === 'generating_images' ? 'Active' : 
                     genStatus === 'ready' ? 'Completed' : 'Pending'}
                  </span>
                </div>
              </div>

              {/* Ready Action */}
              {genStatus === 'ready' && currentBook && (
                <div className="pt-6 border-t border-[#2D2A4A]/5">
                  <button
                    onClick={() => navigate(`/book/${currentBook.id}`)}
                    className="px-8 py-4 bg-[#1A1833] hover:bg-[#2D2A4A] text-white rounded-full font-bold shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-2 mx-auto text-sm uppercase tracking-wider"
                  >
                    Open Storybook Preview <BookOpen size={16} />
                  </button>
                </div>
              )}

              {/* Failure retry */}
              {genStatus === 'failed' && (
                <div className="pt-6 border-t border-[#2D2A4A]/5 flex justify-center gap-3">
                  <button 
                    onClick={() => setWizardStep(4)}
                    className="px-4 py-2 border border-[#2D2A4A]/10 text-xs font-bold rounded-full uppercase tracking-wider hover:bg-[#FDFBF7]"
                  >
                    Adjust details
                  </button>
                  <button 
                    onClick={() => triggerBookGeneration(currentBook!.id)}
                    className="px-5 py-2 bg-[#1A1833] text-white text-xs font-bold rounded-full uppercase tracking-wider hover:bg-slate-800"
                  >
                    Retry Generation
                  </button>
                </div>
              )}

            </div>

          </div>
        )}

      </main>

      <footer className="py-8 border-t border-[#2D2A4A]/5 text-center text-[#2D2A4A]/40 text-xs">
        Secure database encryption enabled • Personalized with Google Gemini AI models
      </footer>

    </div>
  );
}
