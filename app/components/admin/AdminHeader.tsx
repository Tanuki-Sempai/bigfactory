'use client';

import { useState } from 'react';
import { useSupabase } from '@/app/providers/supabase-provider';
import { createClient } from '@/lib/supabase/client';

export default function AdminHeader() {
  const { user } = useSupabase();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-white/10 bg-black/95 backdrop-blur">
      
      {/* Left */}
      <div className="flex items-center gap-3">
        <span className="text-sm text-yellow-400 font-bold tracking-wide">
          👑 ADMIN PANEL
        </span>
      </div>

      {/* Right */}
      <div className="relative">
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-full text-sm transition"
        >
          <span className="truncate max-w-[140px]">{user?.email}</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {open && (
          <div className="absolute right-0 mt-2 w-48 bg-black border border-white/10 rounded-xl shadow-xl overflow-hidden z-50">
            <button
              onClick={handleLogout}
              className="w-full text-left px-4 py-3 text-red-400 hover:bg-red-500/10 transition"
            >
              Déconnexion
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
