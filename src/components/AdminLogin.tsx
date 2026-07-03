import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useRoute } from './Router';
import { Shield, Mail, Lock, AlertTriangle, ArrowLeft } from 'lucide-react';

export function AdminLogin() {
  const { navigate } = useRoute();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If already logged in as admin, auto-redirect to /admin
  useEffect(() => {
    if (!supabase) return;
    
    const checkExistingSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        // Check if user is in admin_users
        const { data: adminUser } = await supabase
          .from('admin_users')
          .select('is_active')
          .eq('user_id', session.user.id)
          .single();
          
        if (adminUser?.is_active) {
          navigate('/admin');
        }
      }
    };
    
    checkExistingSession();
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!supabase) {
      setError("Supabase is not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment variables.");
      setLoading(false);
      return;
    }

    try {
      // 1. Sign in with Supabase
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (authError) {
        throw new Error(authError.message);
      }

      if (!authData.user) {
        throw new Error("Failed to authenticate user.");
      }

      // 2. Query admin_users table for active status
      const { data: adminUser, error: adminError } = await supabase
        .from('admin_users')
        .select('*')
        .eq('user_id', authData.user.id)
        .single();

      if (adminError || !adminUser) {
        // Not an admin - sign out and block access
        await supabase.auth.signOut();
        throw new Error("You do not have admin access.");
      }

      if (!adminUser.is_active) {
        await supabase.auth.signOut();
        throw new Error("Your admin account has been deactivated.");
      }

      // 3. Admin verified successfully! Go to /admin
      navigate('/admin');
    } catch (err: any) {
      console.error("Login failure:", err);
      setError(err.message || "An unexpected login error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col items-center justify-center p-6 font-sans">
      <div className="w-full max-w-md bg-white p-8 rounded-[32px] border border-[#2D2A4A]/5 shadow-2xl shadow-[#2D2A4A]/5 space-y-6 relative">
        
        {/* Return Button */}
        <button 
          onClick={() => navigate('/')} 
          className="absolute left-6 top-6 text-[#2D2A4A]/40 hover:text-[#1A1833] transition-colors p-2 rounded-full hover:bg-slate-50"
          title="Return to Catalog"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="text-center pt-4">
          <div className="w-14 h-14 bg-indigo-50 border border-indigo-100/30 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Shield size={28} />
          </div>
          <h2 className="text-2xl font-serif font-bold italic text-[#1A1833] tracking-tight">Staff Entrance Gate</h2>
          <p className="text-xs text-[#2D2A4A]/60 mt-1">Please authenticate with your Supabase credentials to access the admin panel.</p>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-100 text-rose-700 p-4 rounded-xl text-xs flex items-start gap-2.5 leading-relaxed">
            <AlertTriangle className="shrink-0 text-rose-500" size={16} />
            <div>{error}</div>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#2D2A4A]/50">Email Address</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                <Mail size={16} />
              </span>
              <input 
                type="email"
                placeholder="admin@storybook.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl pl-10 pr-4 py-3 text-sm text-[#1A1833] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#2D2A4A]/50">Password</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                <Lock size={16} />
              </span>
              <input 
                type="password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl pl-10 pr-4 py-3 text-sm text-[#1A1833] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-[#1A1833] hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-widest transition shadow-md disabled:opacity-50 hover:scale-[1.01] active:scale-[0.99]"
          >
            {loading ? "Authenticating..." : "Authorize Portal"}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-slate-100">
          <button 
            onClick={() => navigate('/')} 
            className="text-xs font-semibold text-indigo-600 hover:underline"
          >
            Return to Homepage
          </button>
        </div>
      </div>
    </div>
  );
}
