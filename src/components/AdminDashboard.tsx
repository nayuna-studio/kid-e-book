import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  DollarSign, 
  Users, 
  Sparkles, 
  Settings, 
  Terminal, 
  Layers, 
  Search, 
  ArrowLeft, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Eye, 
  Edit, 
  Save, 
  Plus, 
  RefreshCw,
  HelpCircle,
  ExternalLink,
  Tag,
  BookMarked,
  Brush,
  ChevronRight,
  EyeOff
} from 'lucide-react';
import { Link, useRoute } from './Router';
import { supabase } from '../lib/supabase';
import { Book, BookPage, Order, Customer, GenerationJob, PromptTemplate, BookTheme, Storyline, IllustrationStyle } from '../types';

export function AdminDashboard() {
  const { navigate } = useRoute();
  const [activeTab, setActiveTab] = useState<'overview' | 'books' | 'orders' | 'customers' | 'generations' | 'prompts' | 'settings' | 'themes' | 'storylines' | 'styles' | 'ai_settings'>('overview');
  
  // Admin Authorization State
  const [adminToken, setAdminToken] = useState<string>('');
  const [loadingSession, setLoadingSession] = useState(true);

  // Check active Supabase session and verify admin role
  useEffect(() => {
    if (!supabase) {
      setLoadingSession(false);
      return;
    }

    const checkSessionAndRole = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const { data: adminUser, error: adminError } = await supabase
            .from('admin_users')
            .select('*')
            .eq('user_id', session.user.id)
            .single();

          if (!adminError && adminUser?.is_active) {
            setAdminToken(session.access_token);
          } else {
            console.warn("User is not an active admin.");
            await supabase.auth.signOut();
            navigate('/admin/login');
          }
        } else {
          navigate('/admin/login');
        }
      } catch (err) {
        console.error("Session verification error:", err);
        navigate('/admin/login');
      } finally {
        setLoadingSession(false);
      }
    };

    checkSessionAndRole();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        try {
          const { data: adminUser } = await supabase
            .from('admin_users')
            .select('is_active')
            .eq('user_id', session.user.id)
            .single();

          if (adminUser?.is_active) {
            setAdminToken(session.access_token);
          } else {
            setAdminToken('');
          }
        } catch (err) {
          setAdminToken('');
        }
      } else {
        setAdminToken('');
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [navigate]);

  // States for API data
  const [metrics, setMetrics] = useState<any>(null);
  const [booksList, setBooksList] = useState<Book[]>([]);
  const [ordersList, setOrdersList] = useState<Order[]>([]);
  const [customersList, setCustomersList] = useState<any[]>([]);
  const [generationsList, setGenerationsList] = useState<GenerationJob[]>([]);
  const [promptsList, setPromptsList] = useState<PromptTemplate[]>([]);
  const [settings, setSettings] = useState<any>(null);

  // New Catalog States
  const [themesList, setThemesList] = useState<BookTheme[]>([]);
  const [storylinesList, setStorylinesList] = useState<Storyline[]>([]);
  const [stylesList, setStylesList] = useState<IllustrationStyle[]>([]);

  // AI Settings States
  const [aiProvidersList, setAIProvidersList] = useState<any[]>([]);
  const [aiModesList, setAIModesList] = useState<any[]>([]);
  
  // Search & Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Editing state
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [selectedBookPages, setSelectedBookPages] = useState<BookPage[]>([]);
  const [editingPrompt, setEditingPrompt] = useState<PromptTemplate | null>(null);
  const [promptContent, setPromptContent] = useState('');
  const [savingState, setSavingState] = useState(false);
  const [loading, setLoading] = useState(true);

  // Catalog Add/Edit form state
  const [isAddingTheme, setIsAddingTheme] = useState(false);
  const [editingThemeId, setEditingThemeId] = useState<string | null>(null);
  const [themeForm, setThemeForm] = useState({
    name: '',
    slug: '',
    description: '',
    icon: '📔',
    is_active: true,
    sort_order: 1,
    hero_image_url: ''
  });

  const [isAddingStoryline, setIsAddingStoryline] = useState(false);
  const [editingStorylineId, setEditingStorylineId] = useState<string | null>(null);
  const [storylineForm, setStorylineForm] = useState({
    theme_id: '',
    title: '',
    slug: '',
    description: '',
    age_min: 4,
    age_max: 8,
    default_page_count: 8,
    moral: '',
    is_active: true,
    sort_order: 1
  });

  const [isAddingStyle, setIsAddingStyle] = useState(false);
  const [editingStyleId, setEditingStyleId] = useState<string | null>(null);
  const [styleForm, setStyleForm] = useState({
    name: '',
    slug: '',
    description: '',
    preview_image_url: '',
    prompt_suffix: '',
    is_active: true,
    sort_order: 1
  });

  // AI Settings Add/Edit form state
  const [isAddingMode, setIsAddingMode] = useState(false);
  const [editingModeId, setEditingModeId] = useState<string | null>(null);
  const [modeForm, setModeForm] = useState({
    name: '',
    slug: '',
    description: '',
    story_provider_id: '',
    image_provider_id: '',
    vision_provider_id: '',
    story_model: '',
    image_model: '',
    vision_model: '',
    is_active: true,
    is_default: false
  });

  const [editingProviderId, setEditingProviderId] = useState<string | null>(null);
  const [providerForm, setProviderForm] = useState({
    is_active: true,
    api_key_env_name: ''
  });

  // Customized authorization-safe fetch wrapper
  const adminFetch = async (url: string, options: RequestInit = {}) => {
    const headers = {
      ...(options.headers || {}),
      'Authorization': `Bearer ${adminToken}`
    };
    const res = await fetch(url, { ...options, headers });
    if (res.status === 401) {
      if (supabase) {
        await supabase.auth.signOut();
      }
      setAdminToken('');
      navigate('/admin/login');
      throw new Error('Unauthorized');
    }
    return res;
  };

  // Fetch all admin data
  const fetchAllData = async () => {
    if (!adminToken) return;
    setLoading(true);
    try {
      const [
        resMetrics, 
        resBooks, 
        resOrders, 
        resCustomers, 
        resGenerations, 
        resPrompts, 
        resSettings,
        resThemes,
        resStorylines,
        resStyles,
        resAIProviders,
        resAIModes
      ] = await Promise.all([
        adminFetch('/api/admin/metrics').then(r => r.json()),
        adminFetch('/api/admin/books').then(r => r.json()),
        adminFetch('/api/admin/orders').then(r => r.json()),
        adminFetch('/api/admin/customers').then(r => r.json()),
        adminFetch('/api/admin/generations').then(r => r.json()),
        adminFetch('/api/admin/prompts').then(r => r.json()),
        adminFetch('/api/admin/settings').then(r => r.json()),
        adminFetch('/api/admin/themes').then(r => r.json()),
        adminFetch('/api/admin/storylines').then(r => r.json()),
        adminFetch('/api/admin/styles').then(r => r.json()),
        adminFetch('/api/admin/ai_providers').then(r => r.json()),
        adminFetch('/api/admin/ai_modes').then(r => r.json())
      ]);

      setMetrics(resMetrics);
      setBooksList(resBooks || []);
      setOrdersList(resOrders || []);
      setCustomersList(resCustomers || []);
      setGenerationsList(resGenerations || []);
      setPromptsList(resPrompts || []);
      setSettings(resSettings);
      setThemesList(resThemes || []);
      setStorylinesList(resStorylines || []);
      setStylesList(resStyles || []);
      setAIProvidersList(resAIProviders || []);
      setAIModesList(resAIModes || []);
    } catch (err) {
      console.error("Failed to load admin dashboard statistics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (adminToken) {
      fetchAllData();
    }
  }, [adminToken]);

  // AI Providers Submit Handler
  const handleProviderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProviderId) return;
    setSavingState(true);
    try {
      const res = await adminFetch(`/api/admin/ai_providers/${editingProviderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(providerForm)
      });
      if (res.ok) {
        await fetchAllData();
        setEditingProviderId(null);
        alert("AI Provider updated successfully!");
      } else {
        const err = await res.json();
        alert(err.error || "Failed to update AI Provider.");
      }
    } catch (err) {
      alert("Error saving provider.");
    } finally {
      setSavingState(false);
    }
  };

  // AI Modes Submit Handler
  const handleModeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingState(true);
    try {
      const url = editingModeId ? `/api/admin/ai_modes/${editingModeId}` : '/api/admin/ai_modes';
      const method = editingModeId ? 'PUT' : 'POST';
      const res = await adminFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(modeForm)
      });
      if (res.ok) {
        await fetchAllData();
        setIsAddingMode(false);
        setEditingModeId(null);
        alert("AI Mode saved successfully!");
      } else {
        const err = await res.json();
        alert(err.error || "Failed to save AI Mode.");
      }
    } catch (err) {
      alert("Error saving mode.");
    } finally {
      setSavingState(false);
    }
  };

  // Make AI Mode Default Handler
  const handleMakeModeDefault = async (modeId: string) => {
    setSavingState(true);
    try {
      const res = await adminFetch(`/api/admin/ai_modes/${modeId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_default: true })
      });
      if (res.ok) {
        await fetchAllData();
        alert("Selected AI mode marked as default globally!");
      } else {
        const err = await res.json();
        alert(err.error || "Failed to make mode default.");
      }
    } catch (err) {
      alert("Error setting default mode.");
    } finally {
      setSavingState(false);
    }
  };

  // Handle saving modified prompts
  const handleSavePrompt = async () => {
    if (!editingPrompt) return;
    setSavingState(true);
    try {
      const res = await adminFetch('/api/admin/prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingPrompt.id,
          content: promptContent,
          name: editingPrompt.name
        })
      });
      const data = await res.json();
      if (data.success) {
        setPromptsList(prev => prev.map(p => p.id === editingPrompt.id ? data.template : p));
        setEditingPrompt(null);
        alert("Prompt template version bumped and marked as ACTIVE.");
      }
    } catch (err) {
      alert("Failed to update prompt template.");
    } finally {
      setSavingState(false);
    }
  };

  // Handle saving global settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingState(true);
    try {
      const res = await adminFetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      const data = await res.json();
      if (data.success) {
        alert("SaaS core pricing configurations updated in-memory!");
      }
    } catch (err) {
      alert("Failed to update settings.");
    } finally {
      setSavingState(false);
    }
  };

  // Open book detailed view
  const handleViewBookDetails = async (book: Book) => {
    try {
      const res = await fetch(`/api/books/${book.id}`);
      const data = await res.json();
      if (data.book) {
        setSelectedBook(data.book);
        setSelectedBookPages(data.pages || []);
      }
    } catch (err) {
      alert("Failed to load book pages.");
    }
  };


  // ============================================================================
  // CATALOG OPERATIONS (THEMES, STORYLINES, STYLES)
  // ============================================================================

  // Themes
  const handleThemeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingState(true);
    try {
      const url = editingThemeId ? `/api/admin/themes/${editingThemeId}` : '/api/admin/themes';
      const method = editingThemeId ? 'PUT' : 'POST';
      
      const res = await adminFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(themeForm)
      });
      
      if (res.ok) {
        await fetchAllData();
        setIsAddingTheme(false);
        setEditingThemeId(null);
        setThemeForm({ name: '', slug: '', description: '', icon: '📔', is_active: true, sort_order: 1, hero_image_url: '' });
        alert("Theme successfully configured in catalog!");
      } else {
        const errData = await res.json();
        alert(errData.error || "Failed to save theme choice.");
      }
    } catch (err) {
      alert("Network error saving theme.");
    } finally {
      setSavingState(false);
    }
  };

  // Storylines
  const handleStorylineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingState(true);
    try {
      const url = editingStorylineId ? `/api/admin/storylines/${editingStorylineId}` : '/api/admin/storylines';
      const method = editingStorylineId ? 'PUT' : 'POST';

      const res = await adminFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(storylineForm)
      });

      if (res.ok) {
        await fetchAllData();
        setIsAddingStoryline(false);
        setEditingStorylineId(null);
        setStorylineForm({ theme_id: '', title: '', slug: '', description: '', age_min: 4, age_max: 8, default_page_count: 8, moral: '', is_active: true, sort_order: 1 });
        alert("Storyline successfully configured and assigned!");
      } else {
        const errData = await res.json();
        alert(errData.error || "Failed to save storyline.");
      }
    } catch (err) {
      alert("Network error saving storyline.");
    } finally {
      setSavingState(false);
    }
  };

  // Styles
  const handleStyleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingState(true);
    try {
      const url = editingStyleId ? `/api/admin/styles/${editingStyleId}` : '/api/admin/styles';
      const method = editingStyleId ? 'PUT' : 'POST';

      const res = await adminFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(styleForm)
      });

      if (res.ok) {
        await fetchAllData();
        setIsAddingStyle(false);
        setEditingStyleId(null);
        setStyleForm({ name: '', slug: '', description: '', preview_image_url: '', prompt_suffix: '', is_active: true, sort_order: 1 });
        alert("Illustration style successfully configured!");
      } else {
        const errData = await res.json();
        alert(errData.error || "Failed to save style.");
      }
    } catch (err) {
      alert("Network error saving style.");
    } finally {
      setSavingState(false);
    }
  };

  if (loadingSession) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center p-6 text-center font-sans">
        <div className="space-y-4">
          <RefreshCw className="animate-spin text-[#4338ca] mx-auto" size={40} />
          <p className="text-xs font-mono font-bold uppercase tracking-wider text-[#2D2A4A]/60">Verifying security session...</p>
        </div>
      </div>
    );
  }

  if (!adminToken) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] flex flex-col items-center justify-center p-6 text-center space-y-4 font-sans">
        <p className="text-sm font-medium text-rose-500">Redirecting to staff login portal...</p>
        <button 
          onClick={() => navigate('/admin/login')} 
          className="px-4 py-2 bg-[#1A1833] hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-widest rounded-full transition"
        >
          Go to Login
        </button>
      </div>
    );
  }

  if (loading && !metrics) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <RefreshCw className="animate-spin text-[#4338ca] mx-auto" size={40} />
          <p className="text-xs font-mono font-bold uppercase tracking-wider text-[#2D2A4A]/60">Querying secure cloud database tables...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2D2A4A] flex">
      
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-[#FDFBF7] border-r border-[#2D2A4A]/5 flex flex-col shrink-0">
        <div className="p-6 border-b border-[#2D2A4A]/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="text-[#4338ca]" size={20} />
            <span className="font-serif font-bold text-lg text-[#1A1833] italic">SaaS Board</span>
          </div>
          <span className="text-[10px] bg-[#EEF2FF] text-[#4338ca] px-1.5 py-0.5 rounded border border-[#4338ca]/10 font-mono font-bold">v1.1</span>
        </div>

        <nav className="p-4 flex-1 space-y-1 overflow-y-auto">
          <div className="text-[10px] font-bold text-[#2D2A4A]/40 px-4 py-2 uppercase tracking-widest">Dashboards</div>
          <button
            onClick={() => { setActiveTab('overview'); setSelectedBook(null); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition text-left ${activeTab === 'overview' ? 'bg-[#EEF2FF] text-[#4338ca] border border-[#4338ca]/10' : 'text-[#2D2A4A]/60 hover:bg-[#EEF2FF]/20 hover:text-[#4338ca]'}`}
          >
            <Layers size={18} /> Overview
          </button>
          <button
            onClick={() => { setActiveTab('books'); setSelectedBook(null); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition text-left ${activeTab === 'books' ? 'bg-[#EEF2FF] text-[#4338ca] border border-[#4338ca]/10' : 'text-[#2D2A4A]/60 hover:bg-[#EEF2FF]/20 hover:text-[#4338ca]'}`}
          >
            <BookOpen size={18} /> Books Managed
          </button>
          <button
            onClick={() => { setActiveTab('orders'); setSelectedBook(null); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition text-left ${activeTab === 'orders' ? 'bg-[#EEF2FF] text-[#4338ca] border border-[#4338ca]/10' : 'text-[#2D2A4A]/60 hover:bg-[#EEF2FF]/20 hover:text-[#4338ca]'}`}
          >
            <DollarSign size={18} /> Stripe Orders
          </button>
          <button
            onClick={() => { setActiveTab('customers'); setSelectedBook(null); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition text-left ${activeTab === 'customers' ? 'bg-[#EEF2FF] text-[#4338ca] border border-[#4338ca]/10' : 'text-[#2D2A4A]/60 hover:bg-[#EEF2FF]/20 hover:text-[#4338ca]'}`}
          >
            <Users size={18} /> Guest Customers
          </button>
          <button
            onClick={() => { setActiveTab('generations'); setSelectedBook(null); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition text-left ${activeTab === 'generations' ? 'bg-[#EEF2FF] text-[#4338ca] border border-[#4338ca]/10' : 'text-[#2D2A4A]/60 hover:bg-[#EEF2FF]/20 hover:text-[#4338ca]'}`}
          >
            <Terminal size={18} /> AI Generations
          </button>

          <div className="text-[10px] font-bold text-[#2D2A4A]/40 px-4 py-2 pt-4 uppercase tracking-widest">Book Catalogs</div>
          <button
            onClick={() => { setActiveTab('themes'); setSelectedBook(null); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition text-left ${activeTab === 'themes' ? 'bg-[#EEF2FF] text-[#4338ca] border border-[#4338ca]/10' : 'text-[#2D2A4A]/60 hover:bg-[#EEF2FF]/20 hover:text-[#4338ca]'}`}
          >
            <Tag size={18} /> Book Themes
          </button>
          <button
            onClick={() => { setActiveTab('storylines'); setSelectedBook(null); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition text-left ${activeTab === 'storylines' ? 'bg-[#EEF2FF] text-[#4338ca] border border-[#4338ca]/10' : 'text-[#2D2A4A]/60 hover:bg-[#EEF2FF]/20 hover:text-[#4338ca]'}`}
          >
            <BookMarked size={18} /> Storylines
          </button>
          <button
            onClick={() => { setActiveTab('styles'); setSelectedBook(null); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition text-left ${activeTab === 'styles' ? 'bg-[#EEF2FF] text-[#4338ca] border border-[#4338ca]/10' : 'text-[#2D2A4A]/60 hover:bg-[#EEF2FF]/20 hover:text-[#4338ca]'}`}
          >
            <Brush size={18} /> Art Styles
          </button>
          <button
            onClick={() => { setActiveTab('prompts'); setSelectedBook(null); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition text-left ${activeTab === 'prompts' ? 'bg-[#EEF2FF] text-[#4338ca] border border-[#4338ca]/10' : 'text-[#2D2A4A]/60 hover:bg-[#EEF2FF]/20 hover:text-[#4338ca]'}`}
          >
            <Layers size={18} /> Prompts Engine
          </button>
          <button
            onClick={() => { setActiveTab('settings'); setSelectedBook(null); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition text-left ${activeTab === 'settings' ? 'bg-[#EEF2FF] text-[#4338ca] border border-[#4338ca]/10' : 'text-[#2D2A4A]/60 hover:bg-[#EEF2FF]/20 hover:text-[#4338ca]'}`}
          >
            <Settings size={18} /> Config SaaS
          </button>
          <button
            onClick={() => { setActiveTab('ai_settings'); setSelectedBook(null); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition text-left ${activeTab === 'ai_settings' ? 'bg-[#EEF2FF] text-[#4338ca] border border-[#4338ca]/10' : 'text-[#2D2A4A]/60 hover:bg-[#EEF2FF]/20 hover:text-[#4338ca]'}`}
          >
            <Sparkles size={18} /> AI Settings
          </button>
        </nav>

        <div className="p-4 border-t border-[#2D2A4A]/5 space-y-2">
          <button 
            onClick={async () => {
              if (supabase) {
                await supabase.auth.signOut();
              }
              navigate('/admin/login');
            }}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-full text-xs font-bold uppercase tracking-widest bg-rose-50 hover:bg-rose-100 text-rose-700 transition border border-rose-200/50 cursor-pointer"
          >
            Sign Out
          </button>
          <Link to="/" className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-full text-xs font-bold uppercase tracking-widest bg-[#2D2A4A]/5 text-[#2D2A4A]/80 hover:bg-[#2D2A4A]/10 transition border border-[#2D2A4A]/5">
            <ArrowLeft size={14} /> Exit Console
          </Link>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#FDFBF7]">
        
        {/* Top Header info */}
        <header className="h-16 border-b border-[#2D2A4A]/5 bg-white/80 backdrop-blur-md px-8 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-widest text-[#1A1833]">{selectedBook ? "Book Details Editor" : activeTab} Panel</h2>
            <p className="text-[10px] text-[#2D2A4A]/50">Admin view • Subdomain simulation ready</p>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={fetchAllData}
              className="p-2 rounded-xl bg-[#FDFBF7] border border-[#2D2A4A]/5 hover:bg-[#EEF2FF]/40 text-[#2D2A4A]/50 hover:text-[#4338ca] transition"
              title="Refresh database records"
            >
              <RefreshCw size={16} />
            </button>
            <div className="text-right">
              <p className="text-xs font-bold text-[#1A1833]">Staff Mode</p>
              <p className="text-[10px] text-[#4338ca] font-mono">nayuna.amazon@gmail.com</p>
            </div>
          </div>
        </header>

        {/* Dashboard Panels */}
        <div className="flex-1 p-8 overflow-y-auto max-w-7xl w-full mx-auto bg-[#FDFBF7]">
          
          {/* Detailed Book Overlay Modal/View */}
          {selectedBook ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <button 
                  onClick={() => setSelectedBook(null)}
                  className="inline-flex items-center text-sm font-semibold text-slate-400 hover:text-slate-600 gap-2 transition animate-pulse"
                >
                  <ArrowLeft size={16} /> Back to Books List
                </button>
                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-0.5 rounded text-xs font-mono border ${
                    selectedBook.status === 'ready' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                    selectedBook.status === 'failed' ? 'bg-rose-50 text-rose-600 border-rose-200' :
                    'bg-amber-50 text-amber-600 border-amber-200 animate-pulse'
                  }`}>
                    {selectedBook.status.toUpperCase()}
                  </span>
                  <a 
                    href={`/book/${selectedBook.public_token}`} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition shadow-md"
                  >
                    Open Live App Book Preview <ExternalLink size={12} />
                  </a>
                </div>
              </div>

              {/* Grid book review */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-[#2D2A4A]/5 space-y-4">
                  <img 
                    src={selectedBook.cover_image_url} 
                    alt="Book Cover" 
                    referrerPolicy="no-referrer"
                    className="w-full aspect-square object-cover rounded-xl border border-[#2D2A4A]/5 shadow-lg"
                  />
                  <div>
                    <h3 className="font-serif font-bold text-xl text-[#1A1833]">{selectedBook.title}</h3>
                    <p className="text-xs text-[#2D2A4A]/60 mt-1">Child: <span className="text-[#1A1833] font-semibold">{selectedBook.child_name}</span> (Age {selectedBook.child_age})</p>
                    <p className="text-xs text-[#2D2A4A]/60">Customer: <span className="text-indigo-600 font-mono">{selectedBook.customer_email}</span></p>
                    <p className="text-xs text-[#2D2A4A]/60">Token: <span className="text-slate-800 font-mono bg-slate-100 px-1 py-0.5 rounded">{selectedBook.public_token}</span></p>
                  </div>

                  <div className="border-t border-[#2D2A4A]/5 pt-4 space-y-2 text-xs">
                    <p className="text-[#2D2A4A]/60">Pronouns: <span className="text-slate-800 font-medium">{selectedBook.child_details?.pronouns}</span></p>
                    <p className="text-[#2D2A4A]/60">Hair: <span className="text-slate-800 font-medium">{selectedBook.child_details?.hairColor}</span></p>
                    <p className="text-[#2D2A4A]/60">Eyes: <span className="text-slate-800 font-medium">{selectedBook.child_details?.eyeColor}</span></p>
                    <p className="text-[#2D2A4A]/60">Theme: <span className="text-slate-800 font-medium capitalize">{selectedBook.story_settings?.theme}</span></p>
                    <p className="text-[#2D2A4A]/60">Tone: <span className="text-slate-800 font-medium capitalize">{selectedBook.story_settings?.tone}</span></p>
                    <p className="text-[#2D2A4A]/60">Moral: <span className="text-slate-800 font-medium italic">"{selectedBook.story_settings?.moral}"</span></p>
                    <p className="text-[#2D2A4A]/60">Style: <span className="text-slate-800 font-medium capitalize">{selectedBook.story_settings?.style}</span></p>
                  </div>
                </div>

                <div className="lg:col-span-2 space-y-4">
                  <h3 className="font-semibold text-md text-[#1A1833]">Generated Story Pages</h3>
                  <div className="space-y-4">
                    {selectedBookPages.map((page) => (
                      <div key={page.id} className="bg-white p-4 rounded-xl border border-[#2D2A4A]/5 flex gap-4">
                        <img 
                          src={page.image_url} 
                          alt={`Page ${page.page_number}`} 
                          referrerPolicy="no-referrer"
                          className="w-24 h-24 object-cover rounded-lg border border-[#2D2A4A]/5 shrink-0 animate-pulse"
                        />
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-indigo-600 font-mono">PAGE {page.page_number}</span>
                            <span className="text-[10px] text-slate-400 font-mono">ID: {page.id}</span>
                          </div>
                          <p className="text-sm text-[#2D2A4A] leading-relaxed bg-[#FDFBF7]/40 p-3 rounded-lg border border-[#2D2A4A]/5">
                            {page.page_text}
                          </p>
                          <div className="text-[10px] text-slate-400 bg-slate-50 p-2 rounded font-mono border border-slate-200/50">
                            <span className="text-indigo-600">Image Prompt:</span> {page.image_prompt}
                          </div>
                        </div>
                      </div>
                    ))}
                    {selectedBookPages.length === 0 && (
                      <div className="bg-white text-center py-12 rounded-xl border border-dashed border-[#2D2A4A]/10">
                        <Clock className="mx-auto text-slate-300 mb-2 animate-pulse" size={24} />
                        <p className="text-sm text-slate-400">Pages generation pending outline pipeline...</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* OVERVIEW PANEL */}
              {activeTab === 'overview' && metrics && (
                <div className="space-y-8">
                  {/* Cards Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-white p-6 rounded-[32px] border border-[#2D2A4A]/5 relative overflow-hidden shadow-2xl shadow-[#2D2A4A]/3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#2D2A4A]/50">Managed Books</span>
                        <BookOpen size={16} className="text-[#4338ca]" />
                      </div>
                      <p className="text-3xl font-serif italic text-[#1A1833] mt-4 font-medium">{metrics.totalBooks}</p>
                      <p className="text-[9px] text-[#2D2A4A]/40 mt-1 font-mono">drafts + completed pipeline</p>
                    </div>

                    <div className="bg-white p-6 rounded-[32px] border border-[#2D2A4A]/5 relative overflow-hidden shadow-2xl shadow-[#2D2A4A]/3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#2D2A4A]/50">Gross Revenue</span>
                        <DollarSign size={16} className="text-emerald-600" />
                      </div>
                      <p className="text-3xl font-serif italic text-emerald-600 mt-4 font-medium">${metrics.revenue.toFixed(2)}</p>
                      <p className="text-[9px] text-emerald-600/40 mt-1 font-mono">Stripe simulator logs</p>
                    </div>

                    <div className="bg-white p-6 rounded-[32px] border border-[#2D2A4A]/5 relative overflow-hidden shadow-2xl shadow-[#2D2A4A]/3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#2D2A4A]/50">Successful Sales</span>
                        <CheckCircle size={16} className="text-emerald-500" />
                      </div>
                      <p className="text-3xl font-serif italic text-[#1A1833] mt-4 font-medium">{metrics.totalOrders}</p>
                      <p className="text-[9px] text-emerald-600/40 mt-1 font-mono">PDF print packages purchased</p>
                    </div>

                    <div className="bg-white p-6 rounded-[32px] border border-[#2D2A4A]/5 relative overflow-hidden shadow-2xl shadow-[#2D2A4A]/3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#2D2A4A]/50">Failed Renders</span>
                        <AlertTriangle size={16} className="text-rose-500" />
                      </div>
                      <p className="text-3xl font-serif italic text-[#1A1833] mt-4 font-medium">{metrics.failedGenerations}</p>
                      <p className="text-[9px] text-rose-500/40 mt-1 font-mono">automatic pipeline aborts</p>
                    </div>
                  </div>

                  {/* Recents logs */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Recent Books */}
                    <div className="bg-white p-6 rounded-3xl border border-[#2D2A4A]/5 space-y-4">
                      <h3 className="font-serif font-bold text-md text-[#1A1833] italic">Recently Created Draft Projects</h3>
                      <div className="divide-y divide-[#2D2A4A]/5">
                        {metrics.recentBooks.map((b: Book) => (
                          <div key={b.id} className="py-3 flex justify-between items-center text-xs">
                            <div>
                              <p className="font-bold text-[#1A1833]">{b.title}</p>
                              <p className="text-[10px] text-[#2D2A4A]/50 mt-0.5">Hero: {b.child_name} ({b.child_age} yrs)</p>
                            </div>
                            <button 
                              onClick={() => handleViewBookDetails(b)}
                              className="px-2.5 py-1 rounded bg-[#EEF2FF] text-[#4338ca] font-semibold text-[10px] uppercase tracking-wider"
                            >
                              Details
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recent Orders */}
                    <div className="bg-white p-6 rounded-3xl border border-[#2D2A4A]/5 space-y-4">
                      <h3 className="font-serif font-bold text-md text-[#1A1833] italic">Latest Payments Receipts</h3>
                      <div className="divide-y divide-[#2D2A4A]/5">
                        {metrics.recentOrders.map((o: Order) => (
                          <div key={o.id} className="py-3 flex justify-between items-center text-xs">
                            <div>
                              <p className="font-bold text-[#1A1833]">{o.customer_email}</p>
                              <p className="text-[10px] text-[#2D2A4A]/50 mt-0.5 font-mono uppercase">{o.product_type.replace(/_/g, ' ')}</p>
                            </div>
                            <span className="font-mono font-bold text-emerald-600">${(o.amount_cents / 100).toFixed(2)}</span>
                          </div>
                        ))}
                        {metrics.recentOrders.length === 0 && (
                          <div className="text-center py-8 text-xs text-[#2D2A4A]/40 italic">No payments logged yet.</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* BOOKS PANEL */}
              {activeTab === 'books' && (
                <div className="space-y-6">
                  {/* Filter / Search section */}
                  <div className="flex gap-4 items-center bg-white p-4 rounded-2xl border border-[#2D2A4A]/5">
                    <Search className="text-slate-400 shrink-0" size={18} />
                    <input 
                      type="text"
                      placeholder="Search books by child name, customer email, or tokens..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="flex-1 bg-[#FDFBF7]/40 border border-[#2D2A4A]/10 px-3 py-1.5 rounded-lg text-xs"
                    />
                  </div>

                  <div className="bg-white rounded-2xl border border-[#2D2A4A]/5 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-[#2D2A4A]/5 text-xs text-slate-400 uppercase font-bold">
                            <th className="p-4 pl-6">Child Details</th>
                            <th className="p-4">Book Title</th>
                            <th className="p-4">Customer Email</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Style choice</th>
                            <th className="p-4 pr-6 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#2D2A4A]/5 text-xs font-semibold text-[#2D2A4A]/80">
                          {booksList
                            .filter(b => b.child_name.toLowerCase().includes(searchTerm.toLowerCase()) || b.customer_email.toLowerCase().includes(searchTerm.toLowerCase()) || b.title.toLowerCase().includes(searchTerm.toLowerCase()))
                            .map((b) => (
                              <tr key={b.id} className="hover:bg-[#FDFBF7]/40 transition">
                                <td className="p-4 pl-6">
                                  <p className="font-bold text-[#1A1833]">{b.child_name}</p>
                                  <p className="text-[9px] text-[#2D2A4A]/40 mt-0.5">Age {b.child_age} • {b.child_details?.pronouns || "they/them"}</p>
                                </td>
                                <td className="p-4 font-serif italic text-slate-800">{b.title}</td>
                                <td className="p-4 font-mono font-medium">{b.customer_email}</td>
                                <td className="p-4">
                                  <span className={`inline-flex items-center gap-1 text-[9px] px-2 py-0.5 rounded font-mono border ${
                                    b.status === 'ready' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                    b.status === 'failed' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                                    'bg-amber-50 text-amber-600 border-amber-100 animate-pulse'
                                  }`}>
                                    {b.status.toUpperCase()}
                                  </span>
                                </td>
                                <td className="p-4 text-slate-500 font-mono text-[10px]">{b.story_settings?.style || "Watercolor"}</td>
                                <td className="p-4 pr-6 text-right">
                                  <button 
                                    onClick={() => handleViewBookDetails(b)}
                                    className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-xs text-slate-800 font-bold transition"
                                  >
                                    View Pages
                                  </button>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ORDERS PANEL */}
              {activeTab === 'orders' && (
                <div className="space-y-6">
                  <div className="bg-white rounded-2xl border border-[#2D2A4A]/5 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-[#2D2A4A]/5 text-xs text-slate-400 uppercase font-bold">
                            <th className="p-4 pl-6">Order ID</th>
                            <th className="p-4">Customer Email</th>
                            <th className="p-4">Product Type</th>
                            <th className="p-4">Price paid</th>
                            <th className="p-4">Payment state</th>
                            <th className="p-4 pr-6 text-right">Stripe Reference</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#2D2A4A]/5 text-xs font-semibold text-[#2D2A4A]/80">
                          {ordersList.map((o) => (
                            <tr key={o.id} className="hover:bg-[#FDFBF7]/40 transition">
                              <td className="p-4 pl-6 font-mono text-[10px] text-indigo-600">{o.id}</td>
                              <td className="p-4 font-mono font-medium">{o.customer_email}</td>
                              <td className="p-4 uppercase text-[10px] font-mono tracking-wider">{o.product_type.replace(/_/g, ' ')}</td>
                              <td className="p-4 font-mono text-slate-800 font-bold">${(o.amount_cents / 100).toFixed(2)}</td>
                              <td className="p-4">
                                <span className={`inline-flex items-center gap-1 text-[9px] px-2 py-0.5 rounded font-mono border ${
                                  o.payment_status === 'paid' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                                }`}>
                                  {o.payment_status.toUpperCase()}
                                </span>
                              </td>
                              <td className="p-4 pr-6 text-right font-mono text-[9px] text-slate-400">{o.stripe_session_id}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* CUSTOMERS PANEL */}
              {activeTab === 'customers' && (
                <div className="space-y-6">
                  <div className="bg-white rounded-2xl border border-[#2D2A4A]/5 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-[#2D2A4A]/5 text-xs text-slate-400 uppercase font-bold">
                            <th className="p-4 pl-6">Customer / Profile</th>
                            <th className="p-4">Email Address</th>
                            <th className="p-4">Books Designed</th>
                            <th className="p-4">Packages Bought</th>
                            <th className="p-4 pr-6 text-right">Gross Spendings</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#2D2A4A]/5 text-xs font-semibold text-[#2D2A4A]/80">
                          {customersList.map((c) => (
                            <tr key={c.id || c.email} className="hover:bg-[#FDFBF7]/40 transition">
                              <td className="p-4 pl-6">
                                <p className="font-bold text-[#1A1833]">{c.name || "Anonymous Guest"}</p>
                                <p className="text-[10px] text-[#2D2A4A]/40 mt-0.5">Joined {new Date(c.created_at || Date.now()).toLocaleDateString()}</p>
                              </td>
                              <td className="p-4 font-mono font-medium">{c.email}</td>
                              <td className="p-4 font-mono">{c.booksCount || 0} pgs</td>
                              <td className="p-4 font-mono">{c.ordersCount || 0} bought</td>
                              <td className="p-4 pr-6 text-right font-mono font-bold text-emerald-600">${(c.totalSpent || 0).toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* GENERATIONS PANEL */}
              {activeTab === 'generations' && (
                <div className="space-y-6">
                  <div className="bg-white rounded-2xl border border-[#2D2A4A]/5 overflow-hidden shadow-sm">
                    <div className="p-6 border-b border-[#2D2A4A]/5">
                      <h3 className="font-serif font-bold text-lg text-[#1A1833] italic">AI Generation Logs</h3>
                      <p className="text-xs text-[#2D2A4A]/50 mt-1">Simulated metrics of background generation models.</p>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-[#2D2A4A]/5 text-xs text-slate-400 uppercase font-bold">
                            <th className="p-4 pl-6">Job ID</th>
                            <th className="p-4">Type</th>
                            <th className="p-4">Model Used</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Error Diagnostics</th>
                            <th className="p-4 pr-6 text-right">Timestamp</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#2D2A4A]/5 text-xs font-semibold text-[#2D2A4A]/80">
                          {generationsList.map((job) => (
                            <tr key={job.id} className="hover:bg-[#FDFBF7]/40 transition">
                              <td className="p-4 pl-6 font-mono text-[10px] text-indigo-600">{job.id}</td>
                              <td className="p-4 uppercase text-[10px] tracking-wider font-mono">{job.job_type.replace(/_/g, ' ')}</td>
                              <td className="p-4 text-slate-400 text-[10px] font-mono">gemini-3.5-flash</td>
                              <td className="p-4">
                                <span className={`inline-flex items-center gap-1 text-[9px] px-2 py-0.5 rounded font-mono border ${
                                  job.status === 'completed' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'
                                }`}>
                                  {job.status.toUpperCase()}
                                </span>
                              </td>
                              <td className="p-4 text-rose-500 font-mono text-[10px] max-w-sm truncate" title={job.error_message}>
                                {job.error_message || <span className="text-slate-400 italic font-light">No errors. pipeline safe.</span>}
                              </td>
                              <td className="p-4 pr-6 text-right text-[10px] font-mono text-slate-400">
                                {new Date(job.created_at).toLocaleTimeString()}
                              </td>
                            </tr>
                          ))}
                          {generationsList.length === 0 && (
                            <tr>
                              <td colSpan={6} className="text-center py-12 text-xs italic text-slate-400">
                                No active background jobs compiled yet. Generations are triggered on the step-by-step pipeline.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}


              {/* BOOK THEMES TAB */}
              {activeTab === 'themes' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-[#2D2A4A]/5">
                    <p className="text-xs font-bold text-[#1A1833]">MANAGE DISCOVERY THEMES</p>
                    <button 
                      onClick={() => {
                        setIsAddingTheme(true);
                        setEditingThemeId(null);
                        setThemeForm({ name: '', slug: '', description: '', icon: '📔', is_active: true, sort_order: 1, hero_image_url: '' });
                      }}
                      className="inline-flex items-center gap-1 px-4 py-2 bg-[#1A1833] hover:bg-slate-800 text-white text-xs font-bold rounded-full transition-all"
                    >
                      <Plus size={14} /> Add Theme
                    </button>
                  </div>

                  {/* Add/Edit Theme Overlay Form */}
                  {(isAddingTheme || editingThemeId) && (
                    <form onSubmit={handleThemeSubmit} className="bg-white p-6 rounded-2xl border border-[#2D2A4A]/5 space-y-4 max-w-lg shadow-sm">
                      <h4 className="font-serif font-bold text-md italic text-[#1A1833]">
                        {editingThemeId ? "Update Book Theme" : "Create New Book Theme"}
                      </h4>
                      <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
                        <div className="space-y-1">
                          <label>Theme Name</label>
                          <input 
                            type="text" 
                            value={themeForm.name} 
                            onChange={(e) => setThemeForm({...themeForm, name: e.target.value})}
                            placeholder="e.g. Wonderland, Outer Space"
                            className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-3 py-2"
                            required
                          />
                        </div>
                        <div className="space-y-1">
                          <label>Theme Slug</label>
                          <input 
                            type="text" 
                            value={themeForm.slug} 
                            onChange={(e) => setThemeForm({...themeForm, slug: e.target.value})}
                            placeholder="e.g. wonderland"
                            className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-3 py-2"
                            required
                          />
                        </div>
                        <div className="space-y-1 col-span-2">
                          <label>Theme Description</label>
                          <textarea 
                            value={themeForm.description} 
                            onChange={(e) => setThemeForm({...themeForm, description: e.target.value})}
                            placeholder="Describe what values this children theme provides..."
                            className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-3 py-2"
                          />
                        </div>
                        <div className="space-y-1">
                          <label>Icon Emoji</label>
                          <input 
                            type="text" 
                            value={themeForm.icon} 
                            onChange={(e) => setThemeForm({...themeForm, icon: e.target.value})}
                            className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-3 py-2"
                          />
                        </div>
                        <div className="space-y-1">
                          <label>Sort Order Index</label>
                          <input 
                            type="number" 
                            value={themeForm.sort_order} 
                            onChange={(e) => setThemeForm({...themeForm, sort_order: parseInt(e.target.value, 10)})}
                            className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-3 py-2"
                          />
                        </div>
                        <div className="flex items-center gap-2 pt-4">
                          <input 
                            type="checkbox" 
                            checked={themeForm.is_active} 
                            onChange={(e) => setThemeForm({...themeForm, is_active: e.target.checked})}
                            id="theme_active"
                          />
                          <label htmlFor="theme_active">Active & Visible in Creator</label>
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 border-t pt-4">
                        <button 
                          type="button" 
                          onClick={() => { setIsAddingTheme(false); setEditingThemeId(null); }}
                          className="px-4 py-2 border rounded-full text-xs"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit" 
                          disabled={savingState}
                          className="px-5 py-2 bg-[#1A1833] hover:bg-slate-800 text-white rounded-full text-xs font-bold"
                        >
                          {savingState ? "Saving..." : "Save Theme"}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* List of Themes */}
                  <div className="bg-white rounded-2xl border border-[#2D2A4A]/5 overflow-hidden">
                    <table className="w-full text-left text-xs font-semibold text-[#2D2A4A]/80">
                      <thead>
                        <tr className="border-b bg-[#FDFBF7]/30 text-slate-400 p-4">
                          <th className="p-4 pl-6">Icon</th>
                          <th className="p-4">Name</th>
                          <th className="p-4">Slug</th>
                          <th className="p-4">Sort Order</th>
                          <th className="p-4">Status</th>
                          <th className="p-4 pr-6 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#2D2A4A]/5">
                        {themesList.map((t) => (
                          <tr key={t.id} className="hover:bg-slate-50/50">
                            <td className="p-4 pl-6 text-2xl">{t.icon}</td>
                            <td className="p-4">
                              <p className="font-bold text-[#1A1833]">{t.name}</p>
                              <p className="text-[10px] text-slate-400 mt-0.5">{t.description}</p>
                            </td>
                            <td className="p-4 font-mono text-[10px]">{t.slug}</td>
                            <td className="p-4 font-mono">{t.sort_order}</td>
                            <td className="p-4">
                              <span className={`px-2 py-0.5 rounded-full font-mono text-[9px] border ${t.is_active ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                                {t.is_active ? 'ACTIVE' : 'DISABLED'}
                              </span>
                            </td>
                            <td className="p-4 pr-6 text-right">
                              <button 
                                onClick={() => {
                                  setEditingThemeId(t.id);
                                  setIsAddingTheme(false);
                                  setThemeForm({
                                    name: t.name,
                                    slug: t.slug,
                                    description: t.description,
                                    icon: t.icon,
                                    is_active: t.is_active,
                                    sort_order: t.sort_order,
                                    hero_image_url: t.hero_image_url || ''
                                  });
                                }}
                                className="p-1.5 hover:bg-slate-100 text-indigo-600 rounded"
                              >
                                <Edit size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}


              {/* BOOK STORYLINES TAB */}
              {activeTab === 'storylines' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-[#2D2A4A]/5">
                    <p className="text-xs font-bold text-[#1A1833]">MANAGE NARRATIVE ARCS</p>
                    <button 
                      onClick={() => {
                        setIsAddingStoryline(true);
                        setEditingStorylineId(null);
                        setStorylineForm({
                          theme_id: themesList[0]?.id || '',
                          title: '',
                          slug: '',
                          description: '',
                          age_min: 4,
                          age_max: 8,
                          default_page_count: 8,
                          moral: '',
                          is_active: true,
                          sort_order: 1
                        });
                      }}
                      className="inline-flex items-center gap-1 px-4 py-2 bg-[#1A1833] hover:bg-slate-800 text-white text-xs font-bold rounded-full transition-all"
                    >
                      <Plus size={14} /> Add Storyline
                    </button>
                  </div>

                  {/* Add/Edit Storyline Overlay Form */}
                  {(isAddingStoryline || editingStorylineId) && (
                    <form onSubmit={handleStorylineSubmit} className="bg-white p-6 rounded-2xl border border-[#2D2A4A]/5 space-y-4 max-w-lg shadow-sm">
                      <h4 className="font-serif font-bold text-md italic text-[#1A1833]">
                        {editingStorylineId ? "Update Narrative Arc" : "Assign New Narrative Storyline"}
                      </h4>
                      <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
                        <div className="space-y-1 col-span-2">
                          <label>Assign to Parent Theme</label>
                          <select 
                            value={storylineForm.theme_id}
                            onChange={(e) => setStorylineForm({...storylineForm, theme_id: e.target.value})}
                            className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-3 py-2"
                            required
                          >
                            <option value="">-- Choose theme category --</option>
                            {themesList.map(t => (
                              <option key={t.id} value={t.id}>{t.icon} {t.name}</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label>Storyline Title</label>
                          <input 
                            type="text" 
                            value={storylineForm.title} 
                            onChange={(e) => setStorylineForm({...storylineForm, title: e.target.value})}
                            placeholder="e.g. Barnaby the squirrel"
                            className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-3 py-2"
                            required
                          />
                        </div>
                        <div className="space-y-1">
                          <label>Storyline Slug</label>
                          <input 
                            type="text" 
                            value={storylineForm.slug} 
                            onChange={(e) => setStorylineForm({...storylineForm, slug: e.target.value})}
                            className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-3 py-2"
                            required
                          />
                        </div>
                        <div className="space-y-1 col-span-2">
                          <label>Moral Lesson / Purpose</label>
                          <input 
                            type="text" 
                            value={storylineForm.moral} 
                            onChange={(e) => setStorylineForm({...storylineForm, moral: e.target.value})}
                            placeholder="e.g. Sharing clover honey fairly makes friends happy."
                            className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-3 py-2"
                          />
                        </div>
                        <div className="space-y-1 col-span-2">
                          <label>Plot Outline Summary</label>
                          <textarea 
                            value={storylineForm.description} 
                            onChange={(e) => setStorylineForm({...storylineForm, description: e.target.value})}
                            placeholder="Provide plot details to guide Gemini AI outlines..."
                            className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-3 py-2"
                          />
                        </div>
                        <div className="space-y-1">
                          <label>Age Min</label>
                          <input 
                            type="number" 
                            value={storylineForm.age_min} 
                            onChange={(e) => setStorylineForm({...storylineForm, age_min: parseInt(e.target.value, 10)})}
                            className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-3 py-2"
                          />
                        </div>
                        <div className="space-y-1">
                          <label>Age Max</label>
                          <input 
                            type="number" 
                            value={storylineForm.age_max} 
                            onChange={(e) => setStorylineForm({...storylineForm, age_max: parseInt(e.target.value, 10)})}
                            className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-3 py-2"
                          />
                        </div>
                        <div className="space-y-1">
                          <label>Default Page Count</label>
                          <input 
                            type="number" 
                            value={storylineForm.default_page_count} 
                            onChange={(e) => setStorylineForm({...storylineForm, default_page_count: parseInt(e.target.value, 10)})}
                            className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-3 py-2"
                          />
                        </div>
                        <div className="space-y-1">
                          <label>Sort Order</label>
                          <input 
                            type="number" 
                            value={storylineForm.sort_order} 
                            onChange={(e) => setStorylineForm({...storylineForm, sort_order: parseInt(e.target.value, 10)})}
                            className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-3 py-2"
                          />
                        </div>
                        <div className="flex items-center gap-2 pt-4">
                          <input 
                            type="checkbox" 
                            checked={storylineForm.is_active} 
                            onChange={(e) => setStorylineForm({...storylineForm, is_active: e.target.checked})}
                            id="story_active"
                          />
                          <label htmlFor="story_active">Active storyline</label>
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 border-t pt-4">
                        <button 
                          type="button" 
                          onClick={() => { setIsAddingStoryline(false); setEditingStorylineId(null); }}
                          className="px-4 py-2 border rounded-full text-xs"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit" 
                          disabled={savingState}
                          className="px-5 py-2 bg-[#1A1833] hover:bg-slate-800 text-white rounded-full text-xs font-bold"
                        >
                          {savingState ? "Saving..." : "Save Storyline"}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* List of Storylines */}
                  <div className="bg-white rounded-2xl border border-[#2D2A4A]/5 overflow-hidden">
                    <table className="w-full text-left text-xs font-semibold text-[#2D2A4A]/80">
                      <thead>
                        <tr className="border-b bg-[#FDFBF7]/30 text-slate-400 p-4">
                          <th className="p-4 pl-6">Parent Theme Category</th>
                          <th className="p-4">Storyline Details</th>
                          <th className="p-4">Moral / Purpose</th>
                          <th className="p-4">Age range</th>
                          <th className="p-4">Length</th>
                          <th className="p-4">Status</th>
                          <th className="p-4 pr-6 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#2D2A4A]/5">
                        {storylinesList.map((sl) => {
                          const theme = themesList.find(t => t.id === sl.theme_id);
                          return (
                            <tr key={sl.id} className="hover:bg-slate-50/50">
                              <td className="p-4 pl-6">
                                <span className="font-bold text-[#1A1833]">{theme ? `${theme.icon} ${theme.name}` : 'Unknown Theme'}</span>
                              </td>
                              <td className="p-4">
                                <p className="font-bold text-[#1A1833]">{sl.title}</p>
                                <p className="text-[10px] text-slate-400 mt-0.5">{sl.description}</p>
                              </td>
                              <td className="p-4 text-slate-500 font-serif italic">"{sl.moral}"</td>
                              <td className="p-4 font-mono">{sl.age_min} - {sl.age_max} yrs</td>
                              <td className="p-4 font-mono">{sl.default_page_count} pages</td>
                              <td className="p-4">
                                <span className={`px-2 py-0.5 rounded-full font-mono text-[9px] border ${sl.is_active ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                                  {sl.is_active ? 'ACTIVE' : 'DISABLED'}
                                </span>
                              </td>
                              <td className="p-4 pr-6 text-right">
                                <button 
                                  onClick={() => {
                                    setEditingStorylineId(sl.id);
                                    setIsAddingStoryline(false);
                                    setStorylineForm({
                                      theme_id: sl.theme_id,
                                      title: sl.title,
                                      slug: sl.slug,
                                      description: sl.description,
                                      age_min: sl.age_min,
                                      age_max: sl.age_max,
                                      default_page_count: sl.default_page_count,
                                      moral: sl.moral,
                                      is_active: sl.is_active,
                                      sort_order: sl.sort_order
                                    });
                                  }}
                                  className="p-1.5 hover:bg-slate-100 text-indigo-600 rounded"
                                >
                                  <Edit size={14} />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}


              {/* ILLUSTRATION STYLES TAB */}
              {activeTab === 'styles' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-[#2D2A4A]/5">
                    <p className="text-xs font-bold text-[#1A1833]">MANAGE ART RENDERING MODES</p>
                    <button 
                      onClick={() => {
                        setIsAddingStyle(true);
                        setEditingStyleId(null);
                        setStyleForm({
                          name: '',
                          slug: '',
                          description: '',
                          preview_image_url: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?q=80&w=300&auto=format&fit=crop',
                          prompt_suffix: '',
                          is_active: true,
                          sort_order: 1
                        });
                      }}
                      className="inline-flex items-center gap-1 px-4 py-2 bg-[#1A1833] hover:bg-slate-800 text-white text-xs font-bold rounded-full transition-all"
                    >
                      <Plus size={14} /> Add Style
                    </button>
                  </div>

                  {/* Add/Edit Style Form */}
                  {(isAddingStyle || editingStyleId) && (
                    <form onSubmit={handleStyleSubmit} className="bg-white p-6 rounded-2xl border border-[#2D2A4A]/5 space-y-4 max-w-lg shadow-sm">
                      <h4 className="font-serif font-bold text-md italic text-[#1A1833]">
                        {editingStyleId ? "Update Illustration Style" : "Configure New Art Rendering Style"}
                      </h4>
                      <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
                        <div className="space-y-1">
                          <label>Style Name</label>
                          <input 
                            type="text" 
                            value={styleForm.name} 
                            onChange={(e) => setStyleForm({...styleForm, name: e.target.value})}
                            placeholder="e.g. Watercolor storybook, Clay render"
                            className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-3 py-2"
                            required
                          />
                        </div>
                        <div className="space-y-1">
                          <label>Style Slug</label>
                          <input 
                            type="text" 
                            value={styleForm.slug} 
                            onChange={(e) => setStyleForm({...styleForm, slug: e.target.value})}
                            className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-3 py-2"
                            required
                          />
                        </div>
                        <div className="space-y-1 col-span-2">
                          <label>Preview Image URL</label>
                          <input 
                            type="text" 
                            value={styleForm.preview_image_url} 
                            onChange={(e) => setStyleForm({...styleForm, preview_image_url: e.target.value})}
                            className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-3 py-2"
                          />
                        </div>
                        <div className="space-y-1 col-span-2">
                          <label>Art Prompt Suffix Tags (Saves style context in Stable Diffusion/Imagen)</label>
                          <textarea 
                            value={styleForm.prompt_suffix} 
                            onChange={(e) => setStyleForm({...styleForm, prompt_suffix: e.target.value})}
                            placeholder="e.g. watercolor kids storybook illustration style, pencil sketch textures, warm cozy lighting, child friendly..."
                            className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-3 py-2"
                            rows={3}
                          />
                        </div>
                        <div className="space-y-1 col-span-2">
                          <label>Description</label>
                          <textarea 
                            value={styleForm.description} 
                            onChange={(e) => setStyleForm({...styleForm, description: e.target.value})}
                            className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-3 py-2"
                          />
                        </div>
                        <div className="space-y-1">
                          <label>Sort Order</label>
                          <input 
                            type="number" 
                            value={styleForm.sort_order} 
                            onChange={(e) => setStyleForm({...styleForm, sort_order: parseInt(e.target.value, 10)})}
                            className="w-full bg-[#FDFBF7] border border-[#2D2A4A]/10 rounded-xl px-3 py-2"
                          />
                        </div>
                        <div className="flex items-center gap-2 pt-4">
                          <input 
                            type="checkbox" 
                            checked={styleForm.is_active} 
                            onChange={(e) => setStyleForm({...styleForm, is_active: e.target.checked})}
                            id="style_active"
                          />
                          <label htmlFor="style_active">Active & visible in creator</label>
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 border-t pt-4">
                        <button 
                          type="button" 
                          onClick={() => { setIsAddingStyle(false); setEditingStyleId(null); }}
                          className="px-4 py-2 border rounded-full text-xs"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit" 
                          disabled={savingState}
                          className="px-5 py-2 bg-[#1A1833] hover:bg-slate-800 text-white rounded-full text-xs font-bold"
                        >
                          {savingState ? "Saving..." : "Save Style"}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* List of Styles */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {stylesList.map((st) => (
                      <div key={st.id} className="bg-white p-5 rounded-3xl border border-[#2D2A4A]/5 space-y-4 flex flex-col justify-between">
                        <div className="space-y-3">
                          <img 
                            src={st.preview_image_url} 
                            alt={st.name} 
                            referrerPolicy="no-referrer"
                            className="w-full h-28 object-cover rounded-2xl border"
                          />
                          <div>
                            <div className="flex justify-between items-center">
                              <h4 className="font-bold text-sm text-[#1A1833]">{st.name}</h4>
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono border ${st.is_active ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                                {st.is_active ? 'ACTIVE' : 'DISABLED'}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed font-light">{st.description}</p>
                          </div>
                          
                          <div className="bg-[#FDFBF7] p-2.5 rounded-xl border border-[#2D2A4A]/5 font-mono text-[9px] text-slate-500 overflow-y-auto max-h-16 leading-relaxed">
                            <span className="text-indigo-600 font-bold">SD Tags:</span> {st.prompt_suffix}
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2 border-t border-slate-50">
                          <button 
                            onClick={() => {
                              setEditingStyleId(st.id);
                              setIsAddingStyle(false);
                              setStyleForm({
                                name: st.name,
                                slug: st.slug,
                                description: st.description,
                                preview_image_url: st.preview_image_url,
                                prompt_suffix: st.prompt_suffix,
                                is_active: st.is_active,
                                sort_order: st.sort_order
                              });
                            }}
                            className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-[#1A1833] text-xs font-bold transition flex items-center gap-1"
                          >
                            <Edit size={12} /> Edit Details
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}


              {/* PROMPTS PANEL */}
              {activeTab === 'prompts' && (
                <div className="space-y-6">
                  {editingPrompt ? (
                    <div className="bg-white p-8 rounded-2xl border border-[#2D2A4A]/5 space-y-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="font-serif font-bold text-lg text-[#1A1833]">Edit prompt: {editingPrompt.name}</h3>
                          <p className="text-xs text-slate-400">Type: <span className="text-indigo-600 font-mono">{editingPrompt.type}</span> • Version: {editingPrompt.version}</p>
                        </div>
                        <button 
                          onClick={() => setEditingPrompt(null)}
                          className="px-3 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-600">Prompt Content Template (Supports {"{{variables}}"} rendering)</label>
                        <textarea 
                          rows={8}
                          value={promptContent}
                          onChange={(e) => setPromptContent(e.target.value)}
                          className="w-full bg-[#FDFBF7]/40 border border-[#2D2A4A]/10 rounded-xl p-4 text-sm text-[#2D2A4A] font-mono placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>

                      <div className="flex justify-end gap-3 pt-2">
                        <button 
                          onClick={handleSavePrompt}
                          disabled={savingState}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1A1833] hover:bg-slate-800 text-sm font-semibold text-white transition shadow disabled:opacity-50"
                        >
                          {savingState ? <RefreshCw className="animate-spin" size={14} /> : <Save size={14} />}
                          Save Active Prompt Version
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {promptsList.map((tmpl) => (
                        <div key={tmpl.id} className="bg-white p-6 rounded-2xl border border-[#2D2A4A]/5 space-y-4 flex flex-col justify-between shadow-sm">
                          <div className="space-y-2">
                            <div className="flex justify-between items-start">
                              <span className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-100 px-2 py-0.5 rounded font-mono font-bold">
                                {tmpl.type.toUpperCase().replace(/_/g, ' ')}
                              </span>
                              <span className="text-xs text-slate-400 font-mono">v{tmpl.version} active</span>
                            </div>
                            <h4 className="font-serif font-bold text-md text-[#1A1833] italic">{tmpl.name}</h4>
                            <p className="text-xs text-slate-500 font-mono bg-[#FDFBF7]/40 p-3 rounded-lg border border-[#2D2A4A]/10 h-28 overflow-y-auto leading-relaxed">
                              {tmpl.content}
                            </p>
                          </div>
                          <div className="pt-2 flex justify-end">
                            <button 
                              onClick={() => { setEditingPrompt(tmpl); setPromptContent(tmpl.content); }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-indigo-600 text-xs font-bold transition border border-slate-200"
                            >
                              <Edit size={12} /> Edit Template
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* SETTINGS PANEL */}
              {activeTab === 'settings' && settings && (
                <div className="bg-white p-8 rounded-2xl border border-[#2D2A4A]/5 max-w-2xl shadow-sm">
                  <div className="border-b border-slate-100 pb-4 mb-6">
                    <h3 className="font-serif font-bold text-lg text-[#1A1833] italic">SaaS Pricing & Core Defaults</h3>
                    <p className="text-xs text-slate-400 mt-1">Configure live store parameters displayed during customer wizard previews & stripe checkout.</p>
                  </div>

                  <form onSubmit={handleSaveSettings} className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-400">Digital Book PDF Price ($)</label>
                        <input 
                          type="number" 
                          step="0.01"
                          value={settings.digitalPdfPrice}
                          onChange={(e) => setSettings({ ...settings, digitalPdfPrice: e.target.value })}
                          className="w-full bg-[#FDFBF7]/40 border border-[#2D2A4A]/10 rounded-lg px-3 py-2 text-sm text-[#2D2A4A] focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-400">Print-Ready PDF Price ($)</label>
                        <input 
                          type="number" 
                          step="0.01"
                          value={settings.printReadyPdfPrice}
                          onChange={(e) => setSettings({ ...settings, printReadyPdfPrice: e.target.value })}
                          className="w-full bg-[#FDFBF7]/40 border border-[#2D2A4A]/10 rounded-lg px-3 py-2 text-sm text-[#2D2A4A] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-400">Premium Package Price ($)</label>
                      <input 
                        type="number" 
                        step="0.01"
                        value={settings.premiumPackagePrice}
                        onChange={(e) => setSettings({ ...settings, premiumPackagePrice: e.target.value })}
                        className="w-full bg-[#FDFBF7]/40 border border-[#2D2A4A]/10 rounded-lg px-3 py-2 text-sm text-[#2D2A4A] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-400">Default Book Page Count</label>
                      <input 
                        type="number" 
                        value={settings.defaultPageCount}
                        onChange={(e) => setSettings({ ...settings, defaultPageCount: e.target.value })}
                        className="w-full bg-[#FDFBF7]/40 border border-[#2D2A4A]/10 rounded-lg px-3 py-2 text-sm text-[#2D2A4A] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-slate-400">Supported Book Languages (Comma Separated)</label>
                      <input 
                        type="text" 
                        value={Array.isArray(settings.supportedLanguages) ? settings.supportedLanguages.join(', ') : settings.supportedLanguages}
                        onChange={(e) => setSettings({ ...settings, supportedLanguages: e.target.value.split(',').map((s: string) => s.trim()) })}
                        className="w-full bg-[#FDFBF7]/40 border border-[#2D2A4A]/10 rounded-lg px-3 py-2 text-sm text-[#2D2A4A] focus:outline-none"
                      />
                    </div>

                    <div className="border-t border-slate-100 pt-6 flex justify-end">
                      <button 
                        type="submit"
                        disabled={savingState}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A1833] hover:bg-slate-800 text-xs font-bold text-white transition shadow disabled:opacity-50"
                      >
                        {savingState ? <RefreshCw className="animate-spin" size={14} /> : <Save size={14} />}
                        Save Pricing Policies
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* AI SETTINGS PANEL */}
              {activeTab === 'ai_settings' && (
                <div className="space-y-12">
                  
                  {/* AI Providers / API Keys Section */}
                  <div className="bg-white p-8 rounded-2xl border border-[#2D2A4A]/5 shadow-sm space-y-6">
                    <div className="border-b border-slate-100 pb-4">
                      <h3 className="font-serif font-bold text-lg text-[#1A1833] italic">AI Providers & API Integrations</h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Control active LLM, Vision, and Image Generation backends. API keys are safely retrieved server-side from Netlify environment variables.
                      </p>
                    </div>

                    {editingProviderId && (
                      <form onSubmit={handleProviderSubmit} className="bg-[#FDFBF7] p-6 rounded-xl border border-[#2D2A4A]/10 max-w-md space-y-4">
                        <h4 className="font-serif font-bold text-sm italic text-[#1A1833]">Update Provider Settings</h4>
                        <div className="space-y-3 text-xs font-semibold">
                          <div className="flex items-center justify-between">
                            <label className="text-slate-600">Is Provider Active?</label>
                            <input 
                              type="checkbox"
                              checked={providerForm.is_active}
                              onChange={(e) => setProviderForm({ ...providerForm, is_active: e.target.checked })}
                              className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 rounded border-gray-300"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-slate-600">API Key Env Var Name</label>
                            <input 
                              type="text"
                              value={providerForm.api_key_env_name}
                              onChange={(e) => setProviderForm({ ...providerForm, api_key_env_name: e.target.value })}
                              className="w-full bg-white border border-[#2D2A4A]/10 rounded-lg px-3 py-2 text-xs"
                              placeholder="e.g. GEMINI_API_KEY"
                            />
                          </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                          <button 
                            type="button" 
                            onClick={() => setEditingProviderId(null)}
                            className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-[#1A1833] text-xs font-bold transition"
                          >
                            Cancel
                          </button>
                          <button 
                            type="submit"
                            disabled={savingState}
                            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#1A1833] hover:bg-slate-800 text-white text-xs font-bold transition shadow disabled:opacity-50"
                          >
                            {savingState ? <RefreshCw className="animate-spin" size={12} /> : <Save size={12} />}
                            Save Provider
                          </button>
                        </div>
                      </form>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {aiProvidersList.map((prov) => (
                        <div key={prov.id} className="border border-[#2D2A4A]/5 p-5 rounded-xl bg-[#FDFBF7]/40 flex flex-col justify-between space-y-4">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <h4 className="font-serif font-bold text-sm text-[#1A1833]">{prov.name}</h4>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                                prov.is_active ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'
                              }`}>
                                {prov.is_active ? 'Active' : 'Disabled'}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-400 font-mono">Slug: {prov.slug}</p>
                            <div className="flex gap-1 flex-wrap">
                              {prov.supports_story && <span className="bg-indigo-50 border border-indigo-100 text-[#4338ca] text-[9px] px-1.5 py-0.5 rounded">Story</span>}
                              {prov.supports_images && <span className="bg-pink-50 border border-pink-100 text-pink-600 text-[9px] px-1.5 py-0.5 rounded">Images</span>}
                              {prov.supports_vision && <span className="bg-cyan-50 border border-cyan-100 text-cyan-600 text-[9px] px-1.5 py-0.5 rounded">Vision</span>}
                            </div>
                            <p className="text-[11px] text-slate-500 font-medium">
                              Env Variable: <code className="bg-slate-100 text-[#2D2A4A] px-1.5 py-0.5 rounded font-mono text-[10px]">{prov.api_key_env_name || "None"}</code>
                            </p>
                          </div>
                          <div className="flex justify-end pt-2">
                            <button 
                              onClick={() => {
                                setEditingProviderId(prov.id);
                                setProviderForm({
                                  is_active: !!prov.is_active,
                                  api_key_env_name: prov.api_key_env_name || ''
                                });
                              }}
                              className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-indigo-600 text-[11px] font-bold transition border border-slate-200"
                            >
                              Configure
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* AI Modes Section */}
                  <div className="bg-white p-8 rounded-2xl border border-[#2D2A4A]/5 shadow-sm space-y-6">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                      <div>
                        <h3 className="font-serif font-bold text-lg text-[#1A1833] italic">AI Orchestration Modes</h3>
                        <p className="text-xs text-slate-400 mt-1">
                          Group and map specific providers and model identifiers to distinct generation workflows.
                        </p>
                      </div>
                      <button 
                        onClick={() => {
                          setIsAddingMode(true);
                          setEditingModeId(null);
                          setModeForm({
                            name: '',
                            slug: '',
                            description: '',
                            story_provider_id: aiProvidersList.find(p => p.supports_story)?.id || '',
                            image_provider_id: aiProvidersList.find(p => p.supports_images)?.id || '',
                            vision_provider_id: aiProvidersList.find(p => p.supports_vision)?.id || '',
                            story_model: 'gemini-3.5-flash',
                            image_model: 'gemini-3.1-flash-lite-image',
                            vision_model: 'gemini-3.5-flash',
                            is_active: true,
                            is_default: false
                          });
                        }}
                        className="inline-flex items-center gap-1 px-4 py-2 bg-[#1A1833] hover:bg-slate-800 text-white text-xs font-bold rounded-full transition-all"
                      >
                        <Plus size={14} /> Add AI Mode
                      </button>
                    </div>

                    {/* Add/Edit AI Mode Form */}
                    {(isAddingMode || editingModeId) && (
                      <form onSubmit={handleModeSubmit} className="bg-[#FDFBF7] p-6 rounded-xl border border-[#2D2A4A]/10 max-w-xl space-y-4">
                        <h4 className="font-serif font-bold text-sm italic text-[#1A1833]">
                          {editingModeId ? "Edit AI Mode" : "Create New AI Mode"}
                        </h4>
                        <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
                          <div className="space-y-1">
                            <label className="text-slate-600">Mode Name</label>
                            <input 
                              type="text"
                              value={modeForm.name}
                              onChange={(e) => setModeForm({ ...modeForm, name: e.target.value })}
                              className="w-full bg-white border border-[#2D2A4A]/10 rounded-lg px-3 py-2 text-xs"
                              placeholder="e.g. Premium Mode"
                              required
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-slate-600">Slug</label>
                            <input 
                              type="text"
                              value={modeForm.slug}
                              onChange={(e) => setModeForm({ ...modeForm, slug: e.target.value })}
                              className="w-full bg-white border border-[#2D2A4A]/10 rounded-lg px-3 py-2 text-xs"
                              placeholder="e.g. premium-mode"
                              required
                            />
                          </div>
                        </div>

                        <div className="space-y-1 text-xs font-semibold">
                          <label className="text-slate-600">Description</label>
                          <textarea 
                            value={modeForm.description}
                            onChange={(e) => setModeForm({ ...modeForm, description: e.target.value })}
                            className="w-full bg-white border border-[#2D2A4A]/10 rounded-lg px-3 py-2 text-xs"
                            placeholder="Enter description of this orchestration pattern"
                            rows={2}
                          />
                        </div>

                        {/* Story Provider & Model */}
                        <div className="grid grid-cols-2 gap-4 text-xs font-semibold border-t border-slate-100 pt-3">
                          <div className="space-y-1">
                            <label className="text-slate-600">Story Provider</label>
                            <select 
                              value={modeForm.story_provider_id}
                              onChange={(e) => setModeForm({ ...modeForm, story_provider_id: e.target.value })}
                              className="w-full bg-white border border-[#2D2A4A]/10 rounded-lg px-3 py-2 text-xs"
                            >
                              <option value="">None</option>
                              {aiProvidersList.filter(p => p.supports_story).map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                              ))}
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="text-slate-600">Story Model ID</label>
                            <input 
                              type="text"
                              value={modeForm.story_model}
                              onChange={(e) => setModeForm({ ...modeForm, story_model: e.target.value })}
                              className="w-full bg-white border border-[#2D2A4A]/10 rounded-lg px-3 py-2 text-xs"
                              placeholder="e.g. gemini-3.5-flash"
                            />
                          </div>
                        </div>

                        {/* Image Provider & Model */}
                        <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
                          <div className="space-y-1">
                            <label className="text-slate-600">Image Provider</label>
                            <select 
                              value={modeForm.image_provider_id}
                              onChange={(e) => setModeForm({ ...modeForm, image_provider_id: e.target.value })}
                              className="w-full bg-white border border-[#2D2A4A]/10 rounded-lg px-3 py-2 text-xs"
                            >
                              <option value="">None</option>
                              {aiProvidersList.filter(p => p.supports_images).map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                              ))}
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="text-slate-600">Image Model ID</label>
                            <input 
                              type="text"
                              value={modeForm.image_model}
                              onChange={(e) => setModeForm({ ...modeForm, image_model: e.target.value })}
                              className="w-full bg-white border border-[#2D2A4A]/10 rounded-lg px-3 py-2 text-xs"
                              placeholder="e.g. gemini-3.1-flash-lite-image"
                            />
                          </div>
                        </div>

                        {/* Vision Provider & Model */}
                        <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
                          <div className="space-y-1">
                            <label className="text-slate-600">Vision Provider</label>
                            <select 
                              value={modeForm.vision_provider_id}
                              onChange={(e) => setModeForm({ ...modeForm, vision_provider_id: e.target.value })}
                              className="w-full bg-white border border-[#2D2A4A]/10 rounded-lg px-3 py-2 text-xs"
                            >
                              <option value="">None</option>
                              {aiProvidersList.filter(p => p.supports_vision).map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                              ))}
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="text-slate-600">Vision Model ID</label>
                            <input 
                              type="text"
                              value={modeForm.vision_model}
                              onChange={(e) => setModeForm({ ...modeForm, vision_model: e.target.value })}
                              className="w-full bg-white border border-[#2D2A4A]/10 rounded-lg px-3 py-2 text-xs"
                              placeholder="e.g. gemini-3.5-flash"
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-6 text-xs font-semibold pt-2">
                          <div className="flex items-center gap-1.5">
                            <input 
                              type="checkbox"
                              checked={modeForm.is_active}
                              onChange={(e) => setModeForm({ ...modeForm, is_active: e.target.checked })}
                              className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 rounded border-gray-300"
                            />
                            <label>Is Active</label>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <input 
                              type="checkbox"
                              checked={modeForm.is_default}
                              onChange={(e) => setModeForm({ ...modeForm, is_default: e.target.checked })}
                              className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 rounded border-gray-300"
                            />
                            <label>Is Default Mode</label>
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                          <button 
                            type="button" 
                            onClick={() => { setIsAddingMode(false); setEditingModeId(null); }}
                            className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-[#1A1833] text-xs font-bold transition"
                          >
                            Cancel
                          </button>
                          <button 
                            type="submit"
                            disabled={savingState}
                            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#1A1833] hover:bg-slate-800 text-white text-xs font-bold transition shadow disabled:opacity-50"
                          >
                            {savingState ? <RefreshCw className="animate-spin" size={12} /> : <Save size={12} />}
                            Save AI Mode
                          </button>
                        </div>
                      </form>
                    )}

                    {/* AI Modes Grid */}
                    <div className="space-y-4">
                      {aiModesList.map((mode) => (
                        <div key={mode.id} className="border border-[#2D2A4A]/5 p-5 rounded-xl bg-[#FDFBF7]/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="space-y-1.5 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-serif font-bold text-sm text-[#1A1833]">{mode.name}</h4>
                              <span className="text-[10px] font-mono bg-indigo-50 border border-indigo-100 text-[#4338ca] px-2 py-0.5 rounded">
                                {mode.slug}
                              </span>
                              {mode.is_default && (
                                <span className="bg-amber-100 border border-amber-300 text-amber-800 text-[9px] px-2 py-0.5 rounded font-mono font-bold animate-pulse">
                                  Default Active Mode
                                </span>
                              )}
                              {!mode.is_active && (
                                <span className="bg-rose-50 border border-rose-200 text-rose-600 text-[9px] px-2 py-0.5 rounded font-mono font-bold">
                                  Inactive
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-400">{mode.description}</p>
                            
                            {/* Mapping Detail */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-[11px] font-mono">
                              <div className="bg-white p-2 rounded border border-[#2D2A4A]/5">
                                <span className="text-[#2D2A4A]/40 block uppercase tracking-wider text-[9px]">Story Engine</span>
                                <span className="text-[#1A1833] font-bold block">{mode.story_provider?.name || 'None'}</span>
                                <span className="text-[#4338ca] text-[10px] block truncate" title={mode.story_model}>{mode.story_model || 'N/A'}</span>
                              </div>
                              <div className="bg-white p-2 rounded border border-[#2D2A4A]/5">
                                <span className="text-[#2D2A4A]/40 block uppercase tracking-wider text-[9px]">Image Engine</span>
                                <span className="text-[#1A1833] font-bold block">{mode.image_provider?.name || 'None'}</span>
                                <span className="text-pink-600 text-[10px] block truncate" title={mode.image_model}>{mode.image_model || 'N/A'}</span>
                              </div>
                              <div className="bg-white p-2 rounded border border-[#2D2A4A]/5">
                                <span className="text-[#2D2A4A]/40 block uppercase tracking-wider text-[9px]">Vision Engine</span>
                                <span className="text-[#1A1833] font-bold block">{mode.vision_provider?.name || 'None'}</span>
                                <span className="text-cyan-600 text-[10px] block truncate" title={mode.vision_model}>{mode.vision_model || 'N/A'}</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex md:flex-col gap-2 shrink-0 md:items-end justify-end pt-2 md:pt-0">
                            {!mode.is_default && mode.is_active && (
                              <button 
                                onClick={() => handleMakeModeDefault(mode.id)}
                                className="px-3 py-1 rounded bg-amber-50 hover:bg-amber-100 text-amber-800 text-[11px] font-bold transition border border-amber-200"
                              >
                                Set as Default
                              </button>
                            )}
                            <button 
                              onClick={() => {
                                setEditingModeId(mode.id);
                                setIsAddingMode(false);
                                setModeForm({
                                  name: mode.name,
                                  slug: mode.slug,
                                  description: mode.description || '',
                                  story_provider_id: mode.story_provider_id || '',
                                  image_provider_id: mode.image_provider_id || '',
                                  vision_provider_id: mode.vision_provider_id || '',
                                  story_model: mode.story_model || '',
                                  image_model: mode.image_model || '',
                                  vision_model: mode.vision_model || '',
                                  is_active: !!mode.is_active,
                                  is_default: !!mode.is_default
                                });
                              }}
                              className="px-3 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold transition border border-slate-200"
                            >
                              Edit details
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}
            </>
          )}

        </div>
      </main>
    </div>
  );
}
