import React from 'react';
import { Link } from './Router';
import { ArrowLeft } from 'lucide-react';

export function Terms() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white p-8 sm:p-12 rounded-2xl shadow-sm border border-slate-100">
        <div className="mb-8">
          <Link to="/" className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-500 gap-1.5 transition">
            <ArrowLeft size={16} /> Back to Homepage
          </Link>
        </div>
        
        <h1 className="text-3xl font-serif font-bold text-slate-900 tracking-tight mb-2">Terms of Service</h1>
        <p className="text-xs text-slate-400 mb-8">Last Updated: July 3, 2026</p>

        <div className="prose prose-slate space-y-6 text-sm leading-relaxed text-slate-600">
          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">1. Acceptance of Terms</h2>
            <p>
              By accessing and using our AI Personalized Children's Book Generator ("Service"), you agree to be bound by these Terms of Service. If you do not agree, please do not use the Service.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">2. Service Description</h2>
            <p>
              The Service utilizes advanced artificial intelligence (including Google Gemini models) to generate personalized children's stories, illustrations, and downloadable PDF books based on inputs provided by the user.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">3. User Content and Privacy</h2>
            <p>
              You represent that you have the right to provide information about the child (name, age, and characteristics) for the purpose of personalizing the book. We respect your family's privacy and process all child-related data in strict accordance with our Privacy Policy.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">4. Intellectual Property and Licensing</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Personal License:</strong> Upon purchasing a book, you receive a non-exclusive, perpetual, worldwide license to download, print, and share the digital book for personal, non-commercial use.</li>
              <li><strong>AI-Generated Elements:</strong> Generated storylines and images are created using Gemini models. AI ownership rights are subject to applicable AI regulations and terms.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">5. Payments and Refunds</h2>
            <p>
              All payments are processed securely through our payment provider (Stripe). Due to the immediate customized computation cost of generating unique AI stories and high-resolution illustration assets, refunds are evaluated on a case-by-case basis.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">6. Child-Safe Content Commitment</h2>
            <p>
              We are strictly committed to keeping all content 100% child-safe. Our prompts feature advanced safety filters that prevent any generated content from containing violence, inappropriate themes, or commercial brand names.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">7. Contact</h2>
            <p>
              For any questions regarding these terms, please contact us at support@mebook-generator.example.com.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
