import React from 'react';
import { Link } from './Router';
import { ArrowLeft } from 'lucide-react';

export function Privacy() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white p-8 sm:p-12 rounded-2xl shadow-sm border border-slate-100">
        <div className="mb-8">
          <Link to="/" className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-500 gap-1.5 transition">
            <ArrowLeft size={16} /> Back to Homepage
          </Link>
        </div>
        
        <h1 className="text-3xl font-serif font-bold text-slate-900 tracking-tight mb-2">Privacy Policy</h1>
        <p className="text-xs text-slate-400 mb-8">Last Updated: July 3, 2026</p>

        <div className="prose prose-slate space-y-6 text-sm leading-relaxed text-slate-600">
          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">1. Information We Collect</h2>
            <p>
              We collect information that you explicitly enter when designing a personalized children's book:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Child Details:</strong> First name, age, pronouns, and physical descriptors (hair/skin/eye color) solely used to construct illustration and storyline prompts.</li>
              <li><strong>Customer Contact:</strong> Parent/customer email address used to save work progress, receive purchase confirmations, and access digital PDF downloads.</li>
              <li><strong>Payment Info:</strong> All credit card details are handled directly by Stripe. We do not store sensitive financial details on our servers.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">2. How We Use Information</h2>
            <p>
              Your inputs are packaged securely and passed to Google Gemini APIs to run the story and image rendering engines. We never sell, rent, or distribute your family's personal details to any third-party marketing networks.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">3. Cookies and Analytics</h2>
            <p>
              We use lightweight, privacy-focused cookies and local storage state to remember your current book configuration, dynamic wizard steps, and your unique guest public token. This ensures you can edit your book before completing a checkout.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">4. Children's Online Privacy Protection</h2>
            <p>
              We comply strictly with children's online privacy laws (COPPA). Our Service is directed to parents, guardians, and educators. Children themselves are not permitted to register accounts or place transactions without supervised parent presence.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">5. Data Retention</h2>
            <p>
              Guest books are saved on our servers using secure, randomized public tokens so that parents can view and edit them. You can request absolute deletion of your custom books and associated metadata by emailing us at any time.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">6. Security</h2>
            <p>
              We implement industry-standard secure socket layer (SSL/TLS) encryption to protect all data transmissions. Access to generated book assets is guarded by unique private tokens.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
