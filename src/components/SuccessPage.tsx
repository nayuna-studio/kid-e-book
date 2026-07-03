import React, { useState, useEffect } from 'react';
import { useRoute, Link } from './Router';
import { 
  CheckCircle2, 
  Download, 
  ArrowRight, 
  BookOpen, 
  Heart, 
  Sparkles, 
  RefreshCw,
  HelpCircle,
  Mail,
  Home
} from 'lucide-react';
import { Order, Book } from '../types';

export function SuccessPage() {
  const { searchParams, navigate } = useRoute();
  const orderId = searchParams.orderId;

  const [order, setOrder] = useState<Order | null>(null);
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // PDF generation simulation states
  const [compilingPdf, setCompilingPdf] = useState(false);
  const [pdfReady, setPdfReady] = useState(false);

  useEffect(() => {
    const fetchOrderDetails = async () => {
      if (!orderId) {
        setError("Missing order confirmation number.");
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`/api/orders/${orderId}`);
        if (!res.ok) {
          setError("Order record not found.");
          return;
        }
        const data = await res.json();
        if (data.order) {
          setOrder(data.order);
          setBook(data.book);
        } else {
          setError("Invalid order response format.");
        }
      } catch (err) {
        setError("Error fetching transaction status.");
      } finally {
        setLoading(false);
      }
    };
    fetchOrderDetails();
  }, [orderId]);

  // Simulate rendering of the high-res vector PDF layout
  const handleDownloadPdf = () => {
    setCompilingPdf(true);
    setTimeout(() => {
      setCompilingPdf(false);
      setPdfReady(true);
      
      // Simulate file download by instantiating a text block representation
      const textBlock = `
=========================================
      MEBOOK.AI PERSONALIZED STORYBOOK   
=========================================
TITLE: ${book?.title || 'Personalized Adventure'}
CREATED FOR: ${book?.child_name || 'Your Child'}
DEDICATION: ${book?.dedication || ''}
EXCEPTIONAL PRINT LEVEL: HIGH-RESOLUTION CMYK VECTOR PDF

This document represents the high quality digital download of your book.
Thank you for supporting mebook.ai!
=========================================
`;
      const blob = new Blob([textBlock], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${book?.child_name || 'MyChild'}_PersonalizedBook.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }, 2500);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <RefreshCw className="animate-spin text-[#4338ca] mx-auto" size={32} />
          <p className="text-xs font-mono font-bold uppercase tracking-wider text-[#2D2A4A]/60">Retrieving confirmation details...</p>
        </div>
      </div>
    );
  }

  if (error || !order || !book) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-[32px] border border-[#2D2A4A]/5 shadow-2xl shadow-[#2D2A4A]/3 max-w-sm text-center space-y-6">
          <HelpCircle className="text-rose-500 mx-auto" size={44} />
          <p className="text-xs text-[#2D2A4A]/80 font-medium">{error || "Could not retrieve transaction details."}</p>
          <Link to="/" className="w-full inline-block py-3 bg-[#4338ca] text-white rounded-full text-xs font-bold transition hover:bg-[#6366f1] shadow-xl shadow-indigo-100">
            Return to Homepage
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2D2A4A] font-sans flex flex-col justify-between">
      
      {/* Dynamic Confetti decoration floating boxes */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
        <div className="absolute top-12 left-1/4 w-3.5 h-3.5 bg-[#4338ca] rounded-full animate-bounce duration-1000" />
        <div className="absolute top-1/4 right-1/4 w-2.5 h-2.5 bg-orange-400 rotate-45" />
        <div className="absolute bottom-1/4 left-1/3 w-3 h-3 bg-indigo-300 rounded-full" />
      </div>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-16 md:py-24 text-center space-y-8">
        
        {/* Confetti celebration header */}
        <div className="space-y-4 max-w-md mx-auto">
          <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
            <CheckCircle2 size={44} className="animate-bounce" />
          </div>
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold text-[#4338ca] uppercase tracking-wider">Order Confirmed!</span>
            <h2 className="text-3xl font-serif text-[#1A1833] italic font-medium tracking-tight leading-tight">Thank You for Your Order!</h2>
            <p className="text-xs text-[#2D2A4A]/60 font-light">Your personalized children's book has been successfully processed into our high-res digital printing queue.</p>
          </div>
        </div>

        {/* Receipt and Actions box */}
        <div className="bg-white p-6 md:p-8 rounded-[32px] border border-[#2D2A4A]/5 shadow-2xl shadow-[#2D2A4A]/3 space-y-6 text-left">
          
          <div className="flex justify-between items-center pb-4 border-b border-[#2D2A4A]/5">
            <div>
              <span className="text-[10px] text-[#2D2A4A]/40 block font-mono">CONFIRMATION NUMBER</span>
              <span className="text-xs font-bold text-[#1A1833] font-mono select-all">MB-{order.id.substring(0, 8).toUpperCase()}</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-[#2D2A4A]/40 block font-mono">TRANSACTION STATUS</span>
              <span className="text-xs font-black text-emerald-600 bg-emerald-50 border border-emerald-150 px-2.5 py-0.5 rounded font-mono uppercase">PAID & COMPILED</span>
            </div>
          </div>

          <div className="space-y-3.5 text-xs text-[#2D2A4A]/80">
            <h4 className="font-serif font-bold text-sm text-[#1A1833] italic pb-1 border-b border-[#2D2A4A]/5">Deliverable Product details</h4>
            
            <div className="flex justify-between">
              <span>Book Title:</span>
              <span className="font-bold text-[#1A1833]">{book.title}</span>
            </div>

            <div className="flex justify-between">
              <span>Personalized Hero:</span>
              <span className="font-bold text-[#1A1833]">{book.child_name} ({book.child_age} yrs)</span>
            </div>

            <div className="flex justify-between">
              <span>Email:</span>
              <span className="font-bold text-[#1A1833]">{book.parent_email}</span>
            </div>

            <div className="flex justify-between">
              <span>Tier Package level:</span>
              <span className="font-bold text-[#4338ca] uppercase font-mono">{order.tier}</span>
            </div>
          </div>

          {/* Simulate compile and download button */}
          <div className="pt-4 border-t border-[#2D2A4A]/5">
            {compilingPdf ? (
              <button
                disabled
                className="w-full inline-flex items-center justify-center gap-2 bg-[#EEF2FF] border border-[#4338ca]/15 py-4 rounded-full text-[#4338ca] text-xs font-bold transition font-mono"
              >
                <RefreshCw className="animate-spin" size={14} /> Assembling CMYK vector print elements...
              </button>
            ) : pdfReady ? (
              <div className="space-y-3">
                <button
                  onClick={handleDownloadPdf}
                  className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 py-4 rounded-full text-white text-xs font-bold transition shadow-xl shadow-emerald-100"
                >
                  <Download size={14} /> Re-download Storybook PDF
                </button>
                <p className="text-[10px] text-emerald-600 text-center font-bold font-mono">✓ High resolution PDF compiled successfully! Check your browser downloads folder.</p>
              </div>
            ) : (
              <button
                onClick={handleDownloadPdf}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#4338ca] hover:bg-[#6366f1] py-4 rounded-full text-white text-xs font-bold transition shadow-xl shadow-indigo-100"
              >
                <Download size={14} /> Compile & Download Storybook PDF
              </button>
            )}
          </div>

          <div className="bg-[#FDFBF7] p-4 rounded-2xl border border-[#2D2A4A]/5 flex items-start gap-2.5 text-[10px] leading-relaxed text-[#2D2A4A]/50 font-light">
            <Mail size={14} className="text-[#4338ca] shrink-0 mt-0.5" />
            <p>We've dispatched confirmation receipt and downloadable link credentials to <span className="font-bold text-[#1A1833]">{book.parent_email}</span> so you can download or print this storybook in any future sessions.</p>
          </div>

        </div>

        {/* Next step buttons */}
        <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/" className="inline-flex items-center justify-center gap-1.5 bg-[#2D2A4A]/5 hover:bg-[#2D2A4A]/10 text-xs font-bold text-[#2D2A4A]/80 px-6 py-3.5 rounded-full transition">
            <Home size={14} /> Go to Homepage
          </Link>
          <Link to={`/book/${book.id}`} className="inline-flex items-center justify-center gap-1.5 bg-[#4338ca] hover:bg-[#6366f1] text-xs font-bold text-white px-6 py-3.5 rounded-full transition shadow-xl shadow-indigo-100">
            <BookOpen size={14} /> Re-open Book Sandbox <ArrowRight size={14} />
          </Link>
        </div>

      </main>

      {/* Footer */}
      <footer className="py-8 border-t border-[#2D2A4A]/5 text-center text-[#2D2A4A]/40 text-xs px-4 flex justify-center gap-1 items-center">
        <span>Made with</span> <Heart size={12} className="text-rose-500" fill="currentColor" /> <span>for wonderful families • mebook.ai © 2026</span>
      </footer>

    </div>
  );
}
