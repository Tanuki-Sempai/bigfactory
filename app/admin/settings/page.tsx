'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAdmin } from '@/lib/hooks/useAdmin';
import Link from 'next/link';

type Setting = {
  key: string;
  value: string;
  category: string;
};

export default function AdminSettingsPage() {
  const router = useRouter();
  const { isAdmin, loading: adminLoading } = useAdmin();
  const supabase = createClient();

  const [settings, setSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [edited, setEdited] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!adminLoading && !isAdmin) {
      router.push('/dashboard');
      return;
    }

    if (isAdmin) fetchSettings();
  }, [isAdmin, adminLoading]);

  const fetchSettings = async () => {
    const { data } = await supabase.from('settings').select('*');
    setSettings(data || []);
    setLoading(false);
  };

  const handleSave = async () => {
    for (const [key, value] of Object.entries(edited)) {
      await supabase
        .from('settings')
        .update({ value })
        .eq('key', key);
    }
    setEdited({});
    fetchSettings();
  };

  if (adminLoading || !isAdmin) {
    return <div className="min-h-screen bg-black text-white pt-20 flex items-center justify-center">Vérification...</div>;
  }

  const grouped = settings.reduce((acc, s) => {
    if (!acc[s.category]) acc[s.category] = [];
    acc[s.category].push(s);
    return acc;
  }, {} as Record<string, Setting[]>);

  return (
    <main className="min-h-screen bg-black text-white pt-20">
      <div className="container mx-auto px-6 py-12 max-w-3xl">
        
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold">⚙️ Paramètres</h1>
          <Link href="/admin" className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-colors">
            ← Retour
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12 text-white/60">Chargement...</div>
        ) : (
          <div className="space-y-8">
            {Object.entries(grouped).map(([category, items]) => (
              <div key={category} className="bg-white/5 border border-white/10 rounded-lg p-6">
                <h2 className="text-xl font-bold mb-4 capitalize">{category}</h2>
                <div className="space-y-4">
                  {items.map(setting => (
                    <div key={setting.key}>
                      <label className="block text-sm text-white/60 mb-2 capitalize">{setting.key.replace(/_/g, ' ')}</label>
                      <input
                        type="text"
                        defaultValue={setting.value}
                        onChange={(e) => setEdited({...edited, [setting.key]: e.target.value})}
                        className="w-full bg-white/10 border border-white/20 px-4 py-2 rounded-lg focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <button
              onClick={handleSave}
              className="w-full bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              💾 Enregistrer les modifications
            </button>
          </div>
        )}
      </div>
    </main>
  );
}