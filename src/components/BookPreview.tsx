import React, { useState, useEffect } from 'react';
import { useRoute, Link } from './Router';
import { 
  ArrowLeft, 
  ArrowRight, 
  Sparkles, 
  Edit2, 
  Check, 
  RefreshCw, 
  Lock, 
  HelpCircle,
  FileText,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Heart
} from 'lucide-react';
import { Book, BookPage } from '../types';

export function BookPreview() {
  const { matchRoute, navigate } = useRoute();
  const params = matchRoute('/book/:bookId');
  const bookId = params?.bookId;

  const [book, setBook] = useState<Book | null>(null);
  const [pages, setPages] = useState<BookPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Active viewing page index (0 is Cover, 1 to N are pages)
  const [activeIndex, setActiveIndex] = useState(0);

  // Editing state
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [editTextContent, setEditTextContent] = useState('');
  const [updatingText, setUpdatingText] = useState(false);

  // Book detail edit states (Title, dedication)
  const [editingDetails, setEditingDetails] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDedication, setEditDedication] = useState('');
  const [updatingDetails, setUpdatingDetails] = useState(false);

  // Individual assets regeneration states
  const [regeneratingImageId, setRegeneratingImageId] = useState<string | null>(null);
  const [regeneratingTextId, setRegeneratingTextId] = useState<string | null>(null);

  const fetchBookDetails = async () => {
    if (!bookId) return;
    setLoading(true);
    try {
      const res = await fetch(`/.netlify/functions/books?action=get-book&bookId=${bookId}`);
      if (!res.ok) {
        setError("This personalized book does not exist or has expired.");
        setLoading(false);
        return;
      }
      const data = await res.json();
      if (data.book) {
        setBook(data.book);
        setPages(data.pages || []);
        setEditTitle(data.book.title);
        setEditDedication(data.book.dedication);
      } else {
        setError("Could not parse book layout.");
      }
    } catch (err) {
      setError("Network error fetching preview details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookDetails();
  }, [bookId]);

  // Handle saving page text edit
  const handleSavePageText = async (pageId: string) => {
    setUpdatingText(true);
    try {
      const res = await fetch('/.netlify/functions/books?action=update-page', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageId, page_text: editTextContent })
      });
      const data = await res.json();
      if (data.success) {
        setPages(prev => prev.map(p => p.id === pageId ? { ...p, page_text: editTextContent } : p));
        setEditingTextId(null);
      }
    } catch (err) {
      alert("Failed to save changes.");
    } finally {
      setUpdatingText(false);
    }
  };

  // Handle updating overall title and dedication
  const handleSaveBookDetails = async () => {
    if (!book) return;
    setUpdatingDetails(true);
    try {
      const res = await fetch('/.netlify/functions/books?action=update-book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId: book.id, title: editTitle, dedication: editDedication })
      });
      const data = await res.json();
      if (data.success) {
        setBook(prev => prev ? { ...prev, title: editTitle, dedication: editDedication } : null);
        setEditingDetails(false);
      }
    } catch (err) {
      alert("Failed to update general details.");
    } finally {
      setUpdatingDetails(false);
    }
  };

  // Handle regenerating individual page illustration using Gemini API
  const handleRegenerateImage = async (page: BookPage) => {
    setRegeneratingImageId(page.id);
    try {
      const res = await fetch('/.netlify/functions/generation?action=retry-page-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageId: page.id })
      });
      const data = await res.json();
      if (data.success) {
        setPages(prev => prev.map(p => p.id === page.id ? { ...p, image_url: data.page.image_url } : p));
        // If first page, also update book cover url
        if (page.page_number === 1) {
          setBook(prev => prev ? { ...prev, cover_image_url: data.page.image_url } : null);
        }
      } else {
        alert(data.error || "Image generation limit hit. Please retry in a moment.");
      }
    } catch (err) {
      alert("An error occurred during Gemini image call.");
    } finally {
      setRegeneratingImageId(null);
    }
  };

  // Handle rewriting individual page storyline using Gemini
  const handleRegenerateText = async (page: BookPage) => {
    setRegeneratingTextId(page.id);
    try {
      const res = await fetch('/.netlify/functions/generation?action=retry-page-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageId: page.id })
      });
      const data = await res.json();
      if (data.success) {
        setPages(prev => prev.map(p => p.id === page.id ? { ...p, page_text: data.page.page_text } : p));
        if (editingTextId === page.id) {
          setEditTextContent(data.page.page_text);
        }
      } else {
        alert(data.error || "Rewrite threshold hit. Please retry.");
      }
    } catch (err) {
      alert("An error occurred during Gemini text rewrite.");
    } finally {
      setRegeneratingTextId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <RefreshCw className="animate-spin text-indigo-600 mx-auto" size={36} />
          <p className="text-sm text-slate-500 font-medium">Assembling vector assets and layout configurations...</p>
        </div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-150 max-w-md w-full text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
            <HelpCircle size={32} />
          </div>
          <div className="space-y-2">
            <h3 className="font-serif font-bold text-lg text-slate-900">Book Not Found</h3>
            <p className="text-sm text-slate-500">{error || "Failed to parse requested storyboard metadata."}</p>
          </div>
          <Link to="/" className="w-full inline-block py-2.5 bg-indigo-600 hover:bg-indigo-500 text-sm font-bold text-white rounded-xl transition shadow">
            Return to Homepage
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2D2A4A] font-sans flex flex-col justify-between">
      
      {/* Header operations */}
      <header className="bg-[#FDFBF7]/80 backdrop-blur-md border-b border-[#2D2A4A]/5 sticky top-0 z-50 px-6 py-5 flex items-center justify-between shadow-sm">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#2D2A4A]/60 hover:text-[#4338ca] transition">
          <ArrowLeft size={16} /> Homepage
        </Link>
        
        <div className="text-center hidden md:block">
          <h1 className="font-serif italic font-medium text-[#1A1833] text-lg truncate max-w-sm">{book.title}</h1>
          <p className="text-[10px] text-[#2D2A4A]/50 font-bold uppercase tracking-wider mt-0.5">Child: {book.child_name} ({book.child_age} yrs) • Style: <span className="capitalize text-[#4338ca]">{book.story_settings.style}</span></p>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={() => setEditingDetails(true)}
            className="px-4 py-2 rounded-full border border-[#2D2A4A]/10 hover:bg-[#EEF2FF]/40 text-xs font-bold text-[#2D2A4A]/70 transition-all"
          >
            Edit Cover Details
          </button>
          <button 
            onClick={() => navigate(`/checkout/${book.id}`)}
            className="inline-flex items-center gap-1.5 bg-[#4338ca] hover:bg-[#6366f1] text-xs font-bold text-white px-5 py-2 rounded-full transition-all shadow-md hover:shadow-indigo-500/10"
          >
            Continue to Checkout <ArrowRight size={12} />
          </button>
        </div>
      </header>

      {/* Main preview workspace */}
      <main className="flex-1 py-12 px-4 max-w-5xl w-full mx-auto space-y-8">
        
        {/* Book editor warning banner */}
        <div className="bg-amber-50/70 border border-[#F2A359]/20 rounded-2xl p-4 flex gap-3 text-amber-900 text-xs leading-relaxed max-w-3xl mx-auto shadow-sm">
          <Sparkles size={18} className="text-[#F2A359] shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Sandbox Editor Active:</span> You are logged in as a guest. Feel free to customize text fields, rewrite pages, or regenerate illustrations until the adventure satisfies you. Once checked out, a high quality vector PDF will be compiled.
          </div>
        </div>

        {/* Dynamic Booklet presentation box */}
        <div className="max-w-4xl mx-auto flex flex-col items-center gap-6">
          
          <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-center bg-white p-6 md:p-8 rounded-[32px] shadow-2xl shadow-[#2D2A4A]/3 border border-[#2D2A4A]/5 min-h-[420px]">
            
            {/* Left page: Illustration */}
            <div className="md:col-span-6 relative aspect-square rounded-2xl overflow-hidden border border-[#2D2A4A]/5 shadow-inner bg-[#FDFBF7] flex items-center justify-center">
              {activeIndex === 0 ? (
                // Cover Page Image
                <img 
                  src={book.cover_image_url} 
                  alt="Book Cover" 
                  className="w-full h-full object-cover"
                />
              ) : (
                // Pages Image
                <>
                  <img 
                    src={pages[activeIndex - 1]?.image_url} 
                    alt={`Page ${activeIndex}`} 
                    className={`w-full h-full object-cover transition duration-300 ${regeneratingImageId === pages[activeIndex - 1]?.id ? 'opacity-30 scale-95 blur-sm' : 'opacity-100'}`}
                  />
                  {/* Regenerate illustration indicator */}
                  {regeneratingImageId === pages[activeIndex - 1]?.id && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#2D2A4A]/10 gap-2">
                      <RefreshCw className="animate-spin text-[#4338ca]" size={32} />
                      <p className="text-[10px] text-[#2D2A4A] font-bold font-mono">Invoking Gemini Image AI...</p>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Right page: Content / Text edit */}
            <div className="md:col-span-6 flex flex-col justify-between h-full min-h-[300px] py-4 pl-0 md:pl-4">
              
              {/* Cover view */}
              {activeIndex === 0 ? (
                <div className="space-y-6 text-center md:text-left">
                  <div className="space-y-2">
                    <span className="text-[9px] bg-[#EEF2FF] border border-[#4338ca]/10 text-[#4338ca] px-3 py-1 rounded-full font-bold uppercase font-mono tracking-widest">DEDICATED FRONT COVER</span>
                    <h2 className="text-3xl font-serif text-[#1A1833] italic font-medium tracking-tight leading-snug">{book.title}</h2>
                  </div>
                  
                  <div className="bg-[#FDFBF7] p-5 rounded-2xl border border-[#2D2A4A]/5 italic text-xs leading-relaxed text-[#2D2A4A]/80 shadow-sm">
                    <span className="font-serif font-bold not-italic block text-[10px] text-[#4338ca] uppercase font-mono tracking-wider mb-2">Dedication Message:</span>
                    "{book.dedication || `To ${book.child_name}`}"
                  </div>

                  <div className="text-xs text-[#2D2A4A]/40 pt-4 border-t border-[#2D2A4A]/5 font-light">
                    <p>Written by Gemini AI storybooks</p>
                    <p className="mt-1">Illustration aesthetics configured in <span className="font-bold text-[#4338ca] capitalize">{book.story_settings.style}</span> style</p>
                  </div>
                </div>
              ) : (
                // Page storyline details
                <div className="space-y-6 flex-1 flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center pb-3 border-b border-[#2D2A4A]/5">
                      <span className="text-xs font-bold text-[#4338ca] font-mono tracking-wider">PAGE {activeIndex} OF {pages.length}</span>
                      <div className="flex gap-1">
                        <button 
                          onClick={() => handleRegenerateText(pages[activeIndex - 1])}
                          disabled={regeneratingTextId === pages[activeIndex - 1].id}
                          className="p-1.5 rounded hover:bg-[#EEF2FF]/40 text-[#2D2A4A]/40 hover:text-[#4338ca] transition"
                          title="Rewrite this page's text using Gemini"
                        >
                          <RefreshCw size={14} className={regeneratingTextId === pages[activeIndex - 1].id ? 'animate-spin text-[#4338ca]' : ''} />
                        </button>
                        <button 
                          onClick={() => handleRegenerateImage(pages[activeIndex - 1])}
                          disabled={regeneratingImageId === pages[activeIndex - 1].id}
                          className="p-1.5 rounded hover:bg-[#EEF2FF]/40 text-[#2D2A4A]/40 hover:text-[#4338ca] transition"
                          title="Regenerate individual illustration"
                        >
                          <Sparkles size={14} className={regeneratingImageId === pages[activeIndex - 1].id ? 'animate-pulse text-[#4338ca]' : ''} />
                        </button>
                      </div>
                    </div>

                    {/* Inline Story Text Editing form */}
                    {editingTextId === pages[activeIndex - 1].id ? (
                      <div className="space-y-3">
                        <textarea
                          rows={4}
                          value={editTextContent}
                          onChange={(e) => setEditTextContent(e.target.value)}
                          className="w-full p-4 text-sm bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#4338ca]/15"
                        />
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => setEditingTextId(null)}
                            className="px-3 py-1.5 rounded-xl bg-[#2D2A4A]/5 text-[11px] font-bold text-[#2D2A4A]/70 transition hover:bg-[#2D2A4A]/10"
                          >
                            Cancel
                          </button>
                          <button 
                            onClick={() => handleSavePageText(pages[activeIndex - 1].id)}
                            disabled={updatingText}
                            className="inline-flex items-center gap-1 px-4 py-1.5 rounded-xl bg-[#4338ca] hover:bg-[#6366f1] text-[11px] font-bold text-white transition disabled:opacity-50"
                          >
                            {updatingText ? <RefreshCw className="animate-spin" size={10} /> : <Check size={10} />}
                            Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4 group relative">
                        <p className="text-base font-serif text-[#2D2A4A] leading-relaxed text-center md:text-left bg-[#FDFBF7] p-5 rounded-2xl border border-[#2D2A4A]/5 shadow-sm">
                          {pages[activeIndex - 1]?.page_text}
                        </p>
                        <button 
                          onClick={() => {
                            setEditingTextId(pages[activeIndex - 1].id);
                            setEditTextContent(pages[activeIndex - 1].page_text);
                          }}
                          className="absolute right-2 bottom-2 p-1.5 bg-white border border-[#2D2A4A]/10 text-[#2D2A4A]/40 rounded shadow hover:text-[#4338ca] transition opacity-0 group-hover:opacity-100"
                          title="Edit page narrative"
                        >
                          <Edit2 size={12} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Art Prompt Debugging logs */}
                  <div className="text-[10px] text-[#2D2A4A]/60 bg-[#FDFBF7] p-3.5 rounded-xl border border-[#2D2A4A]/5 leading-relaxed font-mono">
                    <span className="font-semibold text-[#4338ca] block uppercase mb-1.5 tracking-wider">Illustration Instruction:</span>
                    "{pages[activeIndex - 1]?.image_prompt}"
                  </div>
                </div>
              )}

              {/* Book pagination controls */}
              <div className="pt-4 flex items-center justify-between border-t border-[#2D2A4A]/5 mt-4">
                <button
                  onClick={() => {
                    if (activeIndex > 0) setActiveIndex(activeIndex - 1);
                  }}
                  disabled={activeIndex === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#2D2A4A]/10 text-xs font-bold text-[#2D2A4A]/70 transition hover:bg-[#EEF2FF]/20 disabled:opacity-30"
                >
                  <ChevronLeft size={16} /> Prev Page
                </button>
                
                <span className="text-xs text-[#2D2A4A]/50 font-mono font-bold">
                  {activeIndex === 0 ? "Cover Page" : `Page ${activeIndex} of ${pages.length}`}
                </span>

                <button
                  onClick={() => {
                    if (activeIndex < pages.length) setActiveIndex(activeIndex + 1);
                  }}
                  disabled={activeIndex === pages.length}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#2D2A4A]/10 text-xs font-bold text-[#2D2A4A]/70 transition hover:bg-[#EEF2FF]/20 disabled:opacity-30"
                >
                  Next Page <ChevronRight size={16} />
                </button>
              </div>

            </div>

          </div>

          {/* Quick page indexes circles */}
          <div className="flex gap-1.5 flex-wrap justify-center max-w-lg">
            <button 
              onClick={() => setActiveIndex(0)}
              className={`w-8 h-8 rounded-full border text-xs font-bold transition-all flex items-center justify-center ${activeIndex === 0 ? 'bg-[#4338ca] border-[#4338ca] text-white shadow-md' : 'bg-white border-[#2D2A4A]/10 text-[#2D2A4A]/60 hover:bg-[#EEF2FF]/40'}`}
            >
              C
            </button>
            {pages.map((p, idx) => (
              <button 
                key={p.id}
                onClick={() => setActiveIndex(idx + 1)}
                className={`w-8 h-8 rounded-full border text-xs font-bold transition-all flex items-center justify-center ${activeIndex === idx + 1 ? 'bg-[#4338ca] border-[#4338ca] text-white shadow-md' : 'bg-white border-[#2D2A4A]/10 text-[#2D2A4A]/60 hover:bg-[#EEF2FF]/40'}`}
              >
                {idx + 1}
              </button>
            ))}
          </div>

        </div>

        {/* Global Cover Edit details modal */}
        {editingDetails && (
          <div className="fixed inset-0 bg-[#2D2A4A]/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
            <div className="bg-white p-6 md:p-8 rounded-[32px] border border-[#2D2A4A]/5 max-w-md w-full space-y-6 shadow-2xl animate-in fade-in zoom-in duration-200">
              <div className="space-y-1">
                <h3 className="font-serif text-lg font-bold text-[#1A1833] italic">Modify Book Cover Details</h3>
                <p className="text-xs text-[#2D2A4A]/50">Updates title styling and dedications printed on downloads</p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#2D2A4A]/80">Custom Book Title</label>
                  <input 
                    type="text" 
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-2xl px-4 py-3 text-sm text-[#2D2A4A] focus:outline-none focus:ring-2 focus:ring-[#4338ca]/15"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#2D2A4A]/80">Printed Dedication</label>
                  <textarea 
                    rows={3}
                    value={editDedication}
                    onChange={(e) => setEditDedication(e.target.value)}
                    className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-2xl p-3 text-sm text-[#2D2A4A] focus:outline-none focus:ring-2 focus:ring-[#4338ca]/15"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button 
                  onClick={() => setEditingDetails(false)}
                  className="px-5 py-2.5 bg-[#2D2A4A]/5 text-xs font-bold text-[#2D2A4A]/70 rounded-full hover:bg-[#2D2A4A]/10 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSaveBookDetails}
                  disabled={updatingDetails}
                  className="inline-flex items-center gap-1 bg-[#4338ca] hover:bg-[#6366f1] text-xs font-bold text-white px-6 py-2.5 rounded-full transition-all shadow disabled:opacity-50"
                >
                  {updatingDetails ? <RefreshCw className="animate-spin" size={12} /> : <Check size={12} />}
                  Save Details
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic callout to checkout */}
        <div className="max-w-3xl mx-auto bg-gradient-to-br from-[#2D2A4A] to-[#1A1833] text-[#FDFBF7] p-8 md:p-12 rounded-[32px] border border-[#2D2A4A]/10 shadow-2xl shadow-indigo-950/20 text-center space-y-4">
          <h3 className="font-serif text-2xl text-white italic font-medium">Love this personalized adventure?</h3>
          <p className="text-xs text-indigo-200/80 max-w-md mx-auto leading-relaxed font-light">
            Order high resolution digital PDFs containing all {pages.length} illustrated pages in premium vectors, completely print ready!
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <button 
              onClick={() => navigate(`/checkout/${book.id}`)}
              className="inline-flex items-center gap-2 bg-[#FDFBF7] text-[#1A1833] px-8 py-3.5 rounded-full text-sm font-bold shadow-xl hover:bg-[#EEF2FF] transition-all hover:scale-105 active:scale-95"
            >
              Continue to Checkout <ArrowRight size={14} />
            </button>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="py-8 bg-transparent text-center text-[#2D2A4A]/40 text-xs px-4 flex flex-col sm:flex-row justify-between items-center max-w-5xl w-full mx-auto gap-4">
        <p>mebook.ai © 2026. All operations running under secure guest tokens.</p>
        <div className="flex gap-4 text-[#2D2A4A]/40 font-bold">
          <Link to="/terms" className="hover:text-[#4338ca] transition">Terms</Link>
          <Link to="/privacy" className="hover:text-[#4338ca] transition">Privacy</Link>
        </div>
      </footer>

    </div>
  );
}
