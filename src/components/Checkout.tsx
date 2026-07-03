import React, { useState, useEffect } from 'react';
import { useRoute, Link } from './Router';
import { 
  ArrowLeft, 
  Sparkles, 
  Lock, 
  CreditCard, 
  ShieldCheck, 
  HelpCircle,
  Mail,
  RefreshCw,
  Award,
  CheckCircle2
} from 'lucide-react';
import { Book } from '../types';

export function Checkout() {
  const { matchRoute, navigate } = useRoute();
  const params = matchRoute('/checkout/:bookId');
  const bookId = params?.bookId;

  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Checkout inputs
  const [tier, setTier] = useState<'digital' | 'print' | 'premium'>('print');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const getTierPrice = () => {
    if (tier === 'digital') return 9.99;
    if (tier === 'print') return 24.99;
    return 34.99;
  };

  useEffect(() => {
    const fetchBook = async () => {
      if (!bookId) return;
      try {
        const res = await fetch(`/api/books/${bookId}`);
        if (!res.ok) {
          setError("Book does not exist.");
          return;
        }
        const data = await res.json();
        if (data.book) {
          setBook(data.book);
          setCardName(data.book.child_name + "'s Parent");
        } else {
          setError("Invalid book data loaded.");
        }
      } catch (err) {
        setError("Error fetching checkout details.");
      } finally {
        setLoading(false);
      }
    };
    fetchBook();
  }, [bookId]);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!book) return;

    if (!cardName.trim()) {
      alert("Please provide the cardholder's name.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookId: book.id,
          email: book.parent_email,
          tier,
          price: getTierPrice(),
          cardholderName: cardName
        })
      });

      const data = await res.json();
      if (data.success && data.order) {
        // Redirect to success page with order identifier
        navigate(`/success?orderId=${data.order.id}`);
      } else {
        alert("Payment simulation failed. Please try again.");
      }
    } catch (err) {
      alert("Error sending transaction.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <RefreshCw className="animate-spin text-indigo-600 mx-auto" size={32} />
          <p className="text-sm text-slate-500 font-medium">Preparing purchase pipeline...</p>
        </div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-3xl border border-slate-150 shadow-sm max-w-sm text-center space-y-6">
          <HelpCircle className="text-rose-500 mx-auto" size={44} />
          <p className="text-sm text-slate-600">{error || "Could not retrieve book specifications."}</p>
          <Link to="/" className="w-full inline-block py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold transition shadow">
            Return to Homepage
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2D2A4A] font-sans flex flex-col justify-between">
      
      {/* Checkout Navbar */}
      <header className="bg-[#FDFBF7]/80 backdrop-blur-md border-b border-[#2D2A4A]/5 py-5 px-6 flex items-center justify-between shadow-sm">
        <Link to={`/book/${book.id}`} className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#2D2A4A]/60 hover:text-[#4338ca] transition">
          <ArrowLeft size={16} /> Return to Preview
        </Link>
        <div className="flex items-center gap-1.5">
          <Lock className="text-emerald-600" size={14} />
          <span className="text-xs font-bold text-[#2D2A4A]/80 uppercase tracking-wider">SSL Encrypted Checkout</span>
        </div>
      </header>

      {/* Checkout content */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 md:py-16 grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Left pane: Tiers selector & Stripe Form */}
        <div className="md:col-span-7 space-y-6">
          
          {/* Tiers choosing card */}
          <div className="bg-white p-6 md:p-8 rounded-[32px] border border-[#2D2A4A]/5 shadow-2xl shadow-[#2D2A4A]/3 space-y-6">
            <div className="space-y-1">
              <span className="text-xs font-mono font-bold text-[#4338ca] uppercase tracking-wide">Step 1 of 2</span>
              <h2 className="text-xl md:text-2xl font-serif text-[#1A1833] italic font-medium leading-tight">Select Package Export Level</h2>
            </div>

            <div className="space-y-3">
              {/* Tier 1 */}
              <button
                type="button"
                onClick={() => setTier('digital')}
                className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${
                  tier === 'digital' ? 'bg-[#EEF2FF] border-[#4338ca] shadow-sm' : 'bg-[#FDFBF7] border-[#2D2A4A]/10 hover:bg-[#EEF2FF]/20'
                }`}
              >
                <div className="flex gap-3 items-start">
                  <span className="text-xl mt-0.5">📱</span>
                  <div>
                    <h3 className="text-xs font-bold text-[#1A1833]">Digital PDF Export Package</h3>
                    <p className="text-[10px] text-[#2D2A4A]/50 mt-1 font-light">Excellent for tablets, mobile phones and quick emails</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-black text-[#1A1833] block">$9.99</span>
                  <span className="text-[9px] text-[#4338ca] font-bold uppercase">Save 30%</span>
                </div>
              </button>

              {/* Tier 2 */}
              <button
                type="button"
                onClick={() => setTier('print')}
                className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${
                  tier === 'print' ? 'bg-[#EEF2FF] border-[#4338ca] shadow-sm' : 'bg-[#FDFBF7] border-[#2D2A4A]/10 hover:bg-[#EEF2FF]/20'
                }`}
              >
                <div className="flex gap-3 items-start">
                  <span className="text-xl mt-0.5">📚</span>
                  <div>
                    <h3 className="text-xs font-bold text-[#1A1833] flex items-center gap-1.5">Print-Ready Package <Award size={12} className="text-[#4338ca]" /></h3>
                    <p className="text-[10px] text-[#2D2A4A]/50 mt-1 font-light">Sized vector layout with bleed lines for physical printing</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-black text-[#1A1833] block">$24.99</span>
                  <span className="text-[9px] text-[#4338ca] font-bold uppercase">Popular choice</span>
                </div>
              </button>

              {/* Tier 3 */}
              <button
                type="button"
                onClick={() => setTier('premium')}
                className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${
                  tier === 'premium' ? 'bg-[#EEF2FF] border-[#4338ca] shadow-sm' : 'bg-[#FDFBF7] border-[#2D2A4A]/10 hover:bg-[#EEF2FF]/20'
                }`}
              >
                <div className="flex gap-3 items-start">
                  <span className="text-xl mt-0.5">⭐</span>
                  <div>
                    <h3 className="text-xs font-bold text-[#1A1833]">Premium Companion Package</h3>
                    <p className="text-[10px] text-[#2D2A4A]/50 mt-1 font-light">Includes CMYK, print files, secondary characters and lifetime revision</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-black text-[#1A1833] block">$34.99</span>
                  <span className="text-[9px] text-[#2D2A4A]/40">Lifetime access</span>
                </div>
              </button>
            </div>
          </div>

          {/* Checkout simulated card */}
          <form onSubmit={handlePlaceOrder} className="bg-white p-6 md:p-8 rounded-[32px] border border-[#2D2A4A]/5 shadow-2xl shadow-[#2D2A4A]/3 space-y-6">
            <div className="space-y-1">
              <span className="text-xs font-mono font-bold text-[#4338ca] uppercase tracking-wide">Step 2 of 2</span>
              <h2 className="text-xl md:text-2xl font-serif text-[#1A1833] italic font-medium leading-tight">Payment Authorization</h2>
            </div>

            {/* Sandbox Notice */}
            <div className="bg-[#EEF2FF] border border-[#4338ca]/10 rounded-2xl p-4 flex gap-3 text-[#2D2A4A]/80 text-xs">
              <ShieldCheck size={18} className="text-[#4338ca] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Sandbox Stripe Simulation:</span> Any credit details will be processed securely as test transactions. No actual bank funds will be drawn.
              </div>
            </div>

            <div className="space-y-4">
              {/* Cardholder name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#2D2A4A]/80">Cardholder Name</label>
                <input 
                  type="text" 
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  placeholder="e.g. Mary Jane"
                  className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-[#4338ca]/15"
                  required
                />
              </div>

              {/* Card number */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#2D2A4A]/80 flex items-center gap-1.5"><CreditCard size={14} className="text-[#2D2A4A]/50" /> Card Number</label>
                <input 
                  type="text" 
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="4242 4242 4242 4242"
                  maxLength={19}
                  className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-2xl px-4 py-3 text-sm font-mono focus:ring-2 focus:ring-[#4338ca]/15"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Card Expiration */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#2D2A4A]/80">Expiration Date</label>
                  <input 
                    type="text" 
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    placeholder="MM/YY"
                    maxLength={5}
                    className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-2xl px-4 py-3 text-sm font-mono focus:ring-2 focus:ring-[#4338ca]/15"
                    required
                  />
                </div>

                {/* Card CVC */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#2D2A4A]/80">CVC Code</label>
                  <input 
                    type="text" 
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    placeholder="123"
                    maxLength={4}
                    className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-2xl px-4 py-3 text-sm font-mono focus:ring-2 focus:ring-[#4338ca]/15"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Submit button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#4338ca] hover:bg-[#6366f1] text-sm font-bold text-white py-4 rounded-full transition shadow-xl shadow-indigo-200 disabled:opacity-50 hover:scale-[1.01] active:scale-95 duration-150"
              >
                {submitting ? (
                  <>
                    <RefreshCw className="animate-spin" size={16} /> Authorizing sandbox funds...
                  </>
                ) : (
                  <>
                    Authorize & Place Order (${getTierPrice()})
                  </>
                )}
              </button>
            </div>

            <p className="text-[10px] text-[#2D2A4A]/40 text-center leading-normal">
              By authorizing, you agree to our Terms of Service. Purchases grant immediate lifetime access to download PDFs of this storybook.
            </p>

          </form>

        </div>

        {/* Right pane: Book summary review */}
        <div className="md:col-span-5 space-y-6">
          
          <div className="bg-white p-6 rounded-[32px] border border-[#2D2A4A]/5 shadow-2xl shadow-[#2D2A4A]/3 space-y-6">
            <h3 className="font-serif text-lg text-[#1A1833] font-bold italic">Order Summary</h3>

            {/* Thumbnail book */}
            <div className="flex gap-4 items-center">
              <img 
                src={book.cover_image_url} 
                alt="Book cover" 
                className="w-16 h-16 rounded-2xl object-cover border border-[#2D2A4A]/5 shadow-sm"
              />
              <div>
                <h4 className="text-xs font-black text-[#1A1833] line-clamp-2">{book.title}</h4>
                <p className="text-[10px] text-[#2D2A4A]/50 mt-0.5">Written for {book.child_name}</p>
                <p className="text-[10px] text-[#4338ca] font-bold uppercase font-mono mt-1">{book.story_settings.style} style</p>
              </div>
            </div>

            {/* Details list */}
            <div className="border-t border-[#2D2A4A]/5 pt-4 space-y-2.5 text-xs text-[#2D2A4A]/80">
              <div className="flex justify-between">
                <span>Page Count:</span>
                <span className="font-bold text-[#1A1833]">{book.story_settings.pageCount} Illustrated Pages</span>
              </div>
              <div className="flex justify-between">
                <span>Language:</span>
                <span className="font-bold text-[#1A1833]">{book.story_settings.language}</span>
              </div>
              <div className="flex justify-between">
                <span>Reading Level:</span>
                <span className="font-bold text-[#1A1833]">{book.story_settings.readingAgeLevel}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Email:</span>
                <span className="font-bold text-[#1A1833] truncate max-w-[180px]">{book.parent_email}</span>
              </div>
            </div>

            {/* Pricing receipt */}
            <div className="border-t border-[#2D2A4A]/5 pt-4 space-y-2 text-xs">
              <div className="flex justify-between text-[#2D2A4A]/60">
                <span>Custom children's storybook</span>
                <span>${getTierPrice()}</span>
              </div>
              <div className="flex justify-between text-[#2D2A4A]/60">
                <span>Sales Tax / VAT (0%)</span>
                <span>$0.00</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#1A1833] border-t border-[#2D2A4A]/5 pt-2.5 font-serif italic">
                <span>Total Amount Due:</span>
                <span>${getTierPrice()}</span>
              </div>
            </div>

            <div className="bg-[#FDFBF7] p-4 rounded-2xl border border-[#2D2A4A]/5 flex items-start gap-2.5 text-[10px] leading-relaxed text-[#2D2A4A]/50 font-light">
              <ShieldCheck className="text-[#4338ca] mt-0.5 shrink-0" size={14} />
              <p>Stripe sandbox mode active. Testing values: Use any fictitious credit number, cards, or expiration to test.</p>
            </div>
          </div>

        </div>

      </main>

      {/* Footer disclaimer */}
      <footer className="py-6 border-t border-[#2D2A4A]/5 text-center text-[#2D2A4A]/40 text-xs px-4">
        mebook.ai © 2026 • SSL Secure Transaction Simulator • Gemini AI Book generator
      </footer>

    </div>
  );
}
