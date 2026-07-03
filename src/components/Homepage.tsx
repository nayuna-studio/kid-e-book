import React, { useState } from 'react';
import { Link, useRoute } from './Router';
import { 
  Sparkles, 
  BookOpen, 
  Layers, 
  Download, 
  PenTool, 
  HelpCircle, 
  Globe, 
  ShieldCheck, 
  Star, 
  Heart, 
  ArrowRight,
  Smile,
  ChevronDown
} from 'lucide-react';

export function Homepage() {
  const { navigate } = useRoute();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const sampleBooks = [
    {
      title: "Leo and the Emerald Forest",
      child: "Leo (Age 5)",
      image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=400&auto=format&fit=crop",
      theme: "Adventure & Courage",
      style: "Watercolor Painting"
    },
    {
      title: "Sophia's Lunar Ship",
      child: "Sophia (Age 7)",
      image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=400&auto=format&fit=crop",
      theme: "Space & Spacecraft",
      style: "3D Cartoon"
    },
    {
      title: "The Tiny Glowing Frog",
      child: "Ethan (Age 4)",
      image: "https://images.unsplash.com/photo-1433162653888-a571db5cccc6?q=80&w=400&auto=format&fit=crop",
      theme: "Curiosity & Mossy Trails",
      style: "Soft Pastel Sketch"
    }
  ];

  const faqs = [
    {
      q: "How does the personalization work?",
      a: "You simply enter your child's name, age, hair/skin/eye descriptors, and choose a story theme and reading age level. Our server-side Gemini AI engine dynamically writes a bespoke storyline centered on your child, detailing a helpful lesson they'll love. It even creates a Character Bible to ensure illustrations look consistent across every page."
    },
    {
      q: "What illustration styles do you support?",
      a: "We currently support whimsical watercolor, 3D cartoon, storybook painting, paper cutout, and soft pastel sketches. Each style is processed through our safety filters to guarantee 100% child-friendly vector illustrations."
    },
    {
      q: "Can I edit the story text before purchasing?",
      a: "Yes! Every single page is fully editable right in the book preview dashboard. You can alter storylines, rewrite pages, change the dedication message, and even regenerate individual page images until the book feels perfect for your family."
    },
    {
      q: "What do I get upon successful checkout?",
      a: "Depending on your selection, you receive a high-resolution, print-ready Digital PDF, or our premium package featuring multiple sizing templates ready for physical self-printing."
    },
    {
      q: "Is my child's data secure?",
      a: "Absolutely. We are completely committed to family privacy. All child details are stored on private tables and books are served exclusively via randomized, unique security tokens. We never share your data with third-party networks."
    }
  ];

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2D2A4A] font-sans flex flex-col justify-between">
      
      {/* Navigation Header */}
      <nav className="bg-[#FDFBF7]/80 backdrop-blur-md border-b border-[#2D2A4A]/5 sticky top-0 z-50 py-5 px-6 md:px-12 flex items-center justify-between shadow-sm">
        <Link to="/" className="flex items-center gap-2">
          <Sparkles className="text-[#4338ca] animate-pulse" size={24} />
          <span className="font-serif text-2xl italic font-bold tracking-tight text-[#4338ca]">mebook<span className="text-[#F2A359]">.ai</span></span>
        </Link>
        
        <div className="hidden md:flex items-center gap-8 text-sm font-bold uppercase tracking-widest text-[#2D2A4A]/60">
          <a href="#how-it-works" className="hover:text-[#4338ca] border-b-2 border-transparent hover:border-[#4338ca] pb-1 transition-all">How It Works</a>
          <a href="#features" className="hover:text-[#4338ca] border-b-2 border-transparent hover:border-[#4338ca] pb-1 transition-all">Features</a>
          <a href="#pricing" className="hover:text-[#4338ca] border-b-2 border-transparent hover:border-[#4338ca] pb-1 transition-all">Pricing</a>
          <a href="#faq" className="hover:text-[#4338ca] border-b-2 border-transparent hover:border-[#4338ca] pb-1 transition-all">FAQ</a>
          <Link to="/admin" className="text-xs bg-[#EEF2FF] hover:bg-[#EEF2FF]/80 px-4 py-1.5 rounded-full transition border border-[#4338ca]/10 font-bold tracking-wider uppercase text-[#4338ca]">Admin Panel</Link>
        </div>

        <div>
          <Link to="/create" className="px-6 py-2.5 bg-[#4338ca] text-white rounded-full font-bold shadow-xl shadow-indigo-200 hover:scale-105 active:scale-95 transition-all inline-flex items-center gap-1.5">
            Create Book <ArrowRight size={14} />
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 md:py-28 px-6 md:px-12 overflow-hidden bg-[#FDFBF7]">
        {/* Background Decorative Blobs */}
        <div className="absolute w-96 h-96 bg-[#F2A359] blur-[120px] opacity-20 top-0 right-0 -z-10"></div>
        <div className="absolute w-64 h-64 bg-[#4338ca] blur-[100px] opacity-10 bottom-0 left-0 -z-10"></div>

        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 text-left">
            <span className="inline-block px-3 py-1 bg-[#EEF2FF] text-[#4338ca] text-xs font-bold uppercase tracking-widest rounded-md mb-2 w-max">
              AI-Powered Magic ✨
            </span>
            <h1 className="font-serif text-5xl md:text-6xl leading-[1.05] text-[#1A1833] mb-6 italic font-medium">
              Stories where <br/> 
              <span className="text-[#4338ca] underline decoration-[#F2A359]/30">your child</span> <br/>
              is the hero.
            </h1>
            <p className="text-lg text-[#2D2A4A]/70 mb-10 leading-relaxed font-light">
              Generate a fully personalized, AI-illustrated children’s book in minutes. From dinosaurs to deep space, every page is a masterpiece starring your favorite little human.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link to="/create" className="w-full sm:w-auto py-5 px-8 bg-[#1A1833] text-white rounded-2xl text-lg font-bold flex items-center justify-center gap-3 shadow-2xl shadow-[#1A1833]/25 hover:bg-black transition-all duration-300 hover:scale-105">
                Create a Personalized Book <Sparkles size={16} />
              </Link>
              <a href="#samples" className="w-full sm:w-auto py-5 px-8 bg-white border border-[#2D2A4A]/10 hover:bg-[#FDFBF7] text-[#2D2A4A] rounded-2xl text-lg font-bold flex items-center justify-center gap-2 shadow-lg transition-all duration-300">
                View Example Stories
              </a>
            </div>
            <div className="flex items-center gap-6 pt-4">
              <div className="flex -space-x-2">
                <span className="w-8 h-8 rounded-full bg-rose-200 border-2 border-white flex items-center justify-center text-xs font-bold">👩‍👦</span>
                <span className="w-8 h-8 rounded-full bg-sky-200 border-2 border-white flex items-center justify-center text-xs font-bold">👨‍👧</span>
                <span className="w-8 h-8 rounded-full bg-amber-200 border-2 border-white flex items-center justify-center text-xs font-bold">👩‍👧‍👦</span>
              </div>
              <p className="text-xs text-[#2D2A4A]/50 font-medium">Loved by 4,500+ parents and children worldwide.</p>
            </div>
          </div>

          <div className="relative flex justify-center items-center">
            <div className="bg-white p-4 rounded-[32px] shadow-2xl border border-[#2D2A4A]/5 w-full max-w-sm relative transform rotate-3 hover:rotate-0 transition-transform duration-300 cursor-pointer">
              <div className="aspect-[3/4] bg-[#EEF2FF] rounded-[24px] mb-4 flex flex-col items-center justify-center border border-[#4338ca]/10 overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=600&auto=format&fit=crop" 
                  alt="Leo and the Emerald Forest Book Cover" 
                  className="w-full h-full object-cover rounded-[24px] shadow-inner"
                />
              </div>
              <div className="p-2 space-y-1 text-center">
                <span className="text-[10px] bg-[#EEF2FF] text-[#4338ca] font-bold px-2 py-0.5 rounded-full border border-[#4338ca]/10 uppercase tracking-wider font-mono">FEATURED CREATION</span>
                <h3 className="font-serif text-lg text-center text-[#1A1833] mt-2 font-bold">Leo & the Emerald Forest</h3>
                <p className="text-xs text-[#2D2A4A]/50 italic">"To my sweet boy Leo, may your curiosity always light your path."</p>
                <div className="pt-2 flex justify-center">
                  <Link to="/book/token_leo_adventure" className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-[#4338ca] hover:text-[#6366f1] transition">
                    Preview Book Pages <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Short Explanation Section */}
      <section className="bg-white/50 border-t border-b border-[#2D2A4A]/5 py-10">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center px-6">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-full bg-[#EEF2FF] text-[#4338ca] flex items-center justify-center font-serif text-lg font-bold mx-auto">1</div>
            <h4 className="font-serif text-lg text-[#1A1833] italic font-medium">Personalize</h4>
            <p className="text-xs text-[#2D2A4A]/60">Child's traits & color</p>
          </div>
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-full bg-[#FFFBEB] text-[#B45309] flex items-center justify-center font-serif text-lg font-bold mx-auto">2</div>
            <h4 className="font-serif text-lg text-[#1A1833] italic font-medium">Generate</h4>
            <p className="text-xs text-[#2D2A4A]/60">Bespoke pages & art</p>
          </div>
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-full bg-[#F0FDF4] text-[#15803D] flex items-center justify-center font-serif text-lg font-bold mx-auto">3</div>
            <h4 className="font-serif text-lg text-[#1A1833] italic font-medium">Preview</h4>
            <p className="text-xs text-[#2D2A4A]/60">Edit any story page</p>
          </div>
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-full bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center font-serif text-lg font-bold mx-auto">4</div>
            <h4 className="font-serif text-lg text-[#1A1833] italic font-medium">Purchase</h4>
            <p className="text-xs text-[#2D2A4A]/60">Download high-res PDF</p>
          </div>
        </div>
      </section>

      {/* Examples section */}
      <section id="samples" className="py-20 md:py-28 px-6 md:px-12 bg-[#FDFBF7]">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-3xl md:text-4xl font-serif text-[#1A1833] italic font-medium tracking-tight">Magical Stories Created Daily</h2>
            <p className="text-sm md:text-base text-[#2D2A4A]/70 max-w-xl mx-auto font-light">
              Browse some of our active book previews and look at our watercolor, pastel, and 3D illustration styles.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {sampleBooks.map((book, idx) => (
              <div key={idx} className="bg-white rounded-[32px] overflow-hidden shadow-2xl shadow-[#2D2A4A]/3 border border-[#2D2A4A]/5 p-4 hover:shadow-xl transition-all duration-300">
                <img src={book.image} alt={book.title} className="w-full h-56 object-cover rounded-[24px]" />
                <div className="p-4 space-y-2">
                  <div className="flex justify-between text-[10px] font-mono font-bold uppercase tracking-widest text-[#4338ca]">
                    <span>{book.style}</span>
                    <span>{book.theme}</span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-[#1A1833] italic mt-2">{book.title}</h3>
                  <p className="text-xs text-[#2D2A4A]/60 font-light">A personalized bedtime story featuring <span className="font-bold text-[#2D2A4A]">{book.child}</span>.</p>
                  <div className="pt-4 flex justify-between items-center border-t border-[#2D2A4A]/5">
                    <span className="text-xs text-emerald-600 font-bold uppercase tracking-wider font-mono">100% child safe</span>
                    <Link to={`/book/token_${idx === 0 ? 'leo_adventure' : idx === 1 ? 'sophia_stars' : 'leo_adventure'}`} className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-[#4338ca] hover:text-[#6366f1] transition">
                      Preview Book <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works section */}
      <section id="how-it-works" className="py-20 md:py-28 px-6 md:px-12 bg-white border-t border-[#2D2A4A]/5 relative">
        <div className="max-w-5xl mx-auto space-y-16">
          <div className="text-center space-y-3">
            <h2 className="text-3xl md:text-4xl font-serif text-[#1A1833] italic font-medium tracking-tight">How It Works</h2>
            <p className="text-sm md:text-base text-[#2D2A4A]/70 max-w-xl mx-auto font-light">
              Creating a customized printed or digital story takes less than three minutes of simple parent-guided setup.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            {/* Connector line for workflow */}
            <div className="hidden md:block absolute top-12 left-12 right-12 h-0.5 bg-indigo-100/50 z-0" />

            <div className="space-y-4 text-center relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-[#EEF2FF] border border-[#4338ca]/10 flex items-center justify-center text-[#4338ca] mx-auto font-bold font-serif text-lg shadow-sm">
                1
              </div>
              <h3 className="font-serif font-bold text-md text-[#1A1833]">Add Child Details</h3>
              <p className="text-xs text-[#2D2A4A]/60 leading-relaxed">Enter name, pronouns, hair, eyes, and favorite colors to initialize our Character Bible.</p>
            </div>

            <div className="space-y-4 text-center relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-[#FFFBEB] border border-[#F2A359]/20 flex items-center justify-center text-[#B45309] mx-auto font-bold font-serif text-lg shadow-sm">
                2
              </div>
              <h3 className="font-serif font-bold text-md text-[#1A1833]">Choose Story Theme</h3>
              <p className="text-xs text-[#2D2A4A]/60 leading-relaxed">Pick space, dinosaur, princess, or animal themes, alongside funny, exciting, or calming story tones.</p>
            </div>

            <div className="space-y-4 text-center relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-[#F0FDF4] border border-emerald-200/50 flex items-center justify-center text-[#15803D] mx-auto font-bold font-serif text-lg shadow-sm">
                3
              </div>
              <h3 className="font-serif font-bold text-md text-[#1A1833]">Generate & Edit</h3>
              <p className="text-xs text-[#2D2A4A]/60 leading-relaxed">Watch the pipeline render page-by-page. Edit storylines and customize text blocks immediately in real time.</p>
            </div>

            <div className="space-y-4 text-center relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-[#FEF2F2] border-red-200 flex items-center justify-center text-[#B91C1C] mx-auto font-bold font-serif text-lg shadow-sm">
                4
              </div>
              <h3 className="font-serif font-bold text-md text-[#1A1833]">Download PDF</h3>
              <p className="text-xs text-[#2D2A4A]/60 leading-relaxed">Securely checkout and download high fidelity digital or print-ready PDFs anytime you want.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features bento list */}
      <section id="features" className="py-20 md:py-28 px-6 md:px-12 bg-[#FDFBF7] border-t border-[#2D2A4A]/5">
        <div className="max-w-5xl mx-auto space-y-16">
          <div className="text-center space-y-3">
            <h2 className="text-3xl md:text-4xl font-serif text-[#1A1833] italic font-medium tracking-tight">Premium SaaS Features</h2>
            <p className="text-sm md:text-base text-[#2D2A4A]/70 max-w-xl mx-auto font-light">
              Our personalization platform goes far beyond generic prompts, offering full-featured parent editors.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-[32px] border border-[#2D2A4A]/5 space-y-4 shadow-sm hover:shadow-md transition-all duration-300">
              <div className="p-3 bg-[#EEF2FF] border border-[#4338ca]/10 text-[#4338ca] rounded-xl w-fit"><PenTool size={20} /></div>
              <h3 className="font-serif font-bold text-lg text-[#1A1833]">Personalized Storylines</h3>
              <p className="text-xs text-[#2D2A4A]/60 leading-relaxed">
                Gemini customizes story lines completely matching your child's age, personality traits, and favorite color schemes automatically.
              </p>
            </div>

            <div className="bg-white p-8 rounded-[32px] border border-[#2D2A4A]/5 space-y-4 shadow-sm hover:shadow-md transition-all duration-300">
              <div className="p-3 bg-[#EEF2FF] border border-[#4338ca]/10 text-[#4338ca] rounded-xl w-fit"><Sparkles size={20} /></div>
              <h3 className="font-serif font-bold text-lg text-[#1A1833]">Character Consistency</h3>
              <p className="text-xs text-[#2D2A4A]/60 leading-relaxed">
                We synthesize a Character Bible describing identical hair, eyes, and outfits across every single generated illustration.
              </p>
            </div>

            <div className="bg-white p-8 rounded-[32px] border border-[#2D2A4A]/5 space-y-4 shadow-sm hover:shadow-md transition-all duration-300">
              <div className="p-3 bg-[#EEF2FF] border border-[#4338ca]/10 text-[#4338ca] rounded-xl w-fit"><Globe size={20} /></div>
              <h3 className="font-serif font-bold text-lg text-[#1A1833]">Multiple Languages</h3>
              <p className="text-xs text-[#2D2A4A]/60 leading-relaxed">
                Read in English, Spanish, French, German, Japanese, and Portuguese. Perfect for bilingual households and early learners.
              </p>
            </div>

            <div className="bg-white p-8 rounded-[32px] border border-[#2D2A4A]/5 space-y-4 shadow-sm hover:shadow-md transition-all duration-300">
              <div className="p-3 bg-[#EEF2FF] border border-[#4338ca]/10 text-[#4338ca] rounded-xl w-fit"><Smile size={20} /></div>
              <h3 className="font-serif font-bold text-lg text-[#1A1833]">Age-Appropriate Writing</h3>
              <p className="text-xs text-[#2D2A4A]/60 leading-relaxed">
                Choose dynamic age ranges (0-3 yrs, 4-6 yrs, 7-9 yrs) to balance short rhythmic rhymes with more mature reading vocabularies.
              </p>
            </div>

            <div className="bg-white p-8 rounded-[32px] border border-[#2D2A4A]/5 space-y-4 shadow-sm hover:shadow-md transition-all duration-300">
              <div className="p-3 bg-[#EEF2FF] border border-[#4338ca]/10 text-[#4338ca] rounded-xl w-fit"><Layers size={20} /></div>
              <h3 className="font-serif font-bold text-lg text-[#1A1833]">Editable Story Layouts</h3>
              <p className="text-xs text-[#2D2A4A]/60 leading-relaxed">
                Edit individual paragraphs or completely regenerate visual illustrations on our interactive Book Preview Dashboard.
              </p>
            </div>

            <div className="bg-white p-8 rounded-[32px] border border-[#2D2A4A]/5 space-y-4 shadow-sm hover:shadow-md transition-all duration-300">
              <div className="p-3 bg-[#EEF2FF] border border-[#4338ca]/10 text-[#4338ca] rounded-xl w-fit"><Download size={20} /></div>
              <h3 className="font-serif font-bold text-lg text-[#1A1833]">High-Res Digital PDFs</h3>
              <p className="text-xs text-[#2D2A4A]/60 leading-relaxed">
                Export vector-grade digital PDFs ideal for viewing on tablets, sharing with grandparents, or printing locally anytime.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing section */}
      <section id="pricing" className="py-20 md:py-28 px-6 md:px-12 bg-white border-t border-[#2D2A4A]/5">
        <div className="max-w-5xl mx-auto space-y-16">
          <div className="text-center space-y-3">
            <h2 className="text-3xl md:text-4xl font-serif text-[#1A1833] italic font-medium tracking-tight">Simple, Transparent Pricing</h2>
            <p className="text-sm md:text-base text-[#2D2A4A]/70 max-w-xl mx-auto font-light">
              No subscription traps. Pay only for the specific personalized books you love and want to download.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
            {/* Tier 1 */}
            <div className="bg-[#FDFBF7] p-8 rounded-[32px] border border-[#2D2A4A]/5 space-y-6 flex flex-col justify-between hover:shadow-lg transition-all duration-300">
              <div className="space-y-4">
                <div>
                  <h3 className="font-serif font-bold text-lg text-[#1A1833]">Digital PDF Package</h3>
                  <p className="text-xs text-[#2D2A4A]/40 mt-1">Perfect for tablets & phone reading</p>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-[#1A1833]">$9.99</span>
                  <span className="text-xs text-[#2D2A4A]/40 font-medium">/ book</span>
                </div>
                <ul className="space-y-2.5 text-xs text-[#2D2A4A]/70">
                  <li className="flex items-center gap-2"><ShieldCheck className="text-[#4338ca] shrink-0" size={14} /> Full personalized storyline</li>
                  <li className="flex items-center gap-2"><ShieldCheck className="text-[#4338ca] shrink-0" size={14} /> Character-consistent illustrations</li>
                  <li className="flex items-center gap-2"><ShieldCheck className="text-[#4338ca] shrink-0" size={14} /> Interactive page-by-page editing</li>
                  <li className="flex items-center gap-2"><ShieldCheck className="text-[#4338ca] shrink-0" size={14} /> High-res digital PDF export</li>
                </ul>
              </div>
              <Link to="/create" className="w-full text-center py-3 bg-[#1A1833] hover:bg-black text-sm font-bold text-white rounded-xl transition-colors">
                Create Guest Book
              </Link>
            </div>

            {/* Tier 2 - Recommended */}
            <div className="bg-[#1A1833] text-white p-8 rounded-[32px] border-2 border-[#4338ca] space-y-6 flex flex-col justify-between relative shadow-2xl transform -translate-y-2">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#F2A359] text-[10px] font-bold tracking-wider px-3 py-1 rounded-full text-white uppercase">RECOMMENDED</div>
              <div className="space-y-4">
                <div>
                  <h3 className="font-serif font-bold text-lg text-white">Print-Ready Package</h3>
                  <p className="text-xs text-indigo-200 mt-1">Excellent for self-printing & canvas books</p>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-white">$24.99</span>
                  <span className="text-xs text-indigo-300 font-medium">/ book</span>
                </div>
                <ul className="space-y-2.5 text-xs text-indigo-200">
                  <li className="flex items-center gap-2"><ShieldCheck className="text-[#F2A359] shrink-0" size={14} /> All Digital PDF features</li>
                  <li className="flex items-center gap-2"><ShieldCheck className="text-[#F2A359] shrink-0" size={14} /> CMYK print color format files</li>
                  <li className="flex items-center gap-2"><ShieldCheck className="text-[#F2A359] shrink-0" size={14} /> Margins & bleeds configurations</li>
                  <li className="flex items-center gap-2"><ShieldCheck className="text-[#F2A359] shrink-0" size={14} /> Lifetime downloads and revision</li>
                </ul>
              </div>
              <Link to="/create" className="w-full text-center py-3 bg-[#4338ca] hover:bg-[#6366f1] text-sm font-bold text-white rounded-xl transition-colors shadow shadow-indigo-600/30">
                Start Adventure
              </Link>
            </div>

            {/* Tier 3 */}
            <div className="bg-[#FDFBF7] p-8 rounded-[32px] border border-[#2D2A4A]/5 space-y-6 flex flex-col justify-between hover:shadow-lg transition-all duration-300">
              <div className="space-y-4">
                <div>
                  <h3 className="font-serif font-bold text-lg text-[#1A1833]">Premium Package</h3>
                  <p className="text-xs text-[#2D2A4A]/40 mt-1">Includes secondary companions & vectors</p>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-[#1A1833]">$34.99</span>
                  <span className="text-xs text-[#2D2A4A]/40 font-medium">/ book</span>
                </div>
                <ul className="space-y-2.5 text-xs text-[#2D2A4A]/70">
                  <li className="flex items-center gap-2"><ShieldCheck className="text-[#4338ca] shrink-0" size={14} /> All Print-Ready features</li>
                  <li className="flex items-center gap-2"><ShieldCheck className="text-[#4338ca] shrink-0" size={14} /> Secondary companion characters</li>
                  <li className="flex items-center gap-2"><ShieldCheck className="text-[#4338ca] shrink-0" size={14} /> High resolution raw vectors (PNGs)</li>
                  <li className="flex items-center gap-2"><ShieldCheck className="text-[#4338ca] shrink-0" size={14} /> VIP customer priority server queues</li>
                </ul>
              </div>
              <Link to="/create" className="w-full text-center py-3 bg-[#1A1833] hover:bg-black text-sm font-bold text-white rounded-xl transition-colors">
                Create Guest Book
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section id="faq" className="py-20 md:py-28 px-6 md:px-12 bg-[#FDFBF7] border-t border-[#2D2A4A]/5">
        <div className="max-w-3xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-3xl md:text-4xl font-serif text-[#1A1833] italic font-medium tracking-tight">Frequently Asked Questions</h2>
            <p className="text-sm md:text-base text-[#2D2A4A]/70 font-light">
              Clear answers to the most common inquiries regarding mebook.ai personalization.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div 
                key={idx} 
                className="bg-white border border-[#2D2A4A]/5 rounded-2xl overflow-hidden shadow-sm transition"
              >
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full p-6 text-left flex items-center justify-between font-serif font-bold text-[#1A1833] gap-4"
                >
                  <span>{faq.q}</span>
                  <ChevronDown 
                    size={18} 
                    className={`text-[#4338ca] transition-transform duration-300 shrink-0 ${activeFaq === idx ? 'transform rotate-180' : ''}`} 
                  />
                </button>
                {activeFaq === idx && (
                  <div className="px-6 pb-6 text-sm text-[#2D2A4A]/80 leading-relaxed border-t border-[#2D2A4A]/5 pt-4">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1A1833] text-indigo-200/60 border-t border-[#2D2A4A]/10 py-16 px-6 md:px-12">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 border-b border-white/5 pb-12 mb-12">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="text-[#F2A359]" size={24} />
              <span className="font-serif font-black text-xl text-white tracking-tight">mebook<span className="text-[#F2A359]">.ai</span></span>
            </div>
            <p className="text-xs text-indigo-200/50 leading-relaxed max-w-xs">
              Designing premium AI-powered children's literature with consistent Character Bibles and magical art aesthetics.
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="text-white text-xs font-bold uppercase tracking-wider">Product Scope</h4>
            <div className="flex flex-col gap-2.5 text-xs text-indigo-250">
              <Link to="/create" className="hover:text-white transition">Book Generation Wizard</Link>
              <a href="#samples" className="hover:text-white transition">Example Book Covers</a>
              <a href="#pricing" className="hover:text-white transition">Pricing Packages</a>
              <Link to="/admin" className="hover:text-white transition">Console Operations</Link>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-white text-xs font-bold uppercase tracking-wider">Legal Agreements</h4>
            <div className="flex flex-col gap-2.5 text-xs text-indigo-250">
              <Link to="/terms" className="hover:text-white transition">Terms of Service</Link>
              <Link to="/privacy" className="hover:text-white transition">Privacy Policy</Link>
              <p className="text-[11px] text-indigo-250/40 mt-2">mebook.ai © 2026. All rights reserved.</p>
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-indigo-250/40">
          <p>Commitment: 100% kid-safe prompts, no copyrighted studio models, fully custom watercolor vectors.</p>
          <div className="flex gap-4">
            <span className="flex items-center gap-1"><Heart size={12} className="text-[#F2A359]" fill="currentColor" /> Handcrafted for Families</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
