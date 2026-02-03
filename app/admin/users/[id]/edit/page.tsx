'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

type User = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: 'user' | 'admin';
  is_blocked: boolean;
  created_at: string;
};

export default function EditUserPage() {
  const router = useRouter();
  const params = useParams();
  const userId = typeof params?.id === 'string' ? params.id : (params?.id as any)?.[0];

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    role: 'user' as 'user' | 'admin',
  });

  useEffect(() => {
    fetchUser();
  }, [userId]);

  const fetchUser = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { 
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ error: 'Erreur serveur' }));
        throw new Error(errorData.error || `Erreur ${res.status}`);
      }
      
      const data = await res.json();
      if (!data || !data.id) {
        throw new Error('Données utilisateur invalides');
      }
      
      setUser(data);
      setFormData({
        first_name: data.first_name || '',
        last_name: data.last_name || '',
        email: data.email || '',
        role: data.role || 'user',
      });
    } catch (err: any) {
      console.error('Erreur fetch user:', err);
      setError(err.message || 'Utilisateur non trouvé');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('sb_token')}`,
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Erreur lors de la modification');
      }

      router.push('/admin/users');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="relative z-10 min-h-screen text-white pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/60 text-sm">Chargement...</p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="relative z-10 min-h-screen text-white pt-20 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error || 'Utilisateur non trouvé'}</p>
          <Link href="/admin/users" className="text-cyan-400 hover:text-cyan-300">
            ← Retour aux utilisateurs
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="relative z-10 min-h-screen text-white pt-20">
      
      {/* Header */}
      <section className="container mx-auto px-4 md:px-6 py-8 md:py-12 border-b border-white/10">
        <div className="max-w-4xl mx-auto">
          <Link
            href="/admin/users"
            className="inline-flex items-center text-cyan-400 hover:text-cyan-300 font-medium mb-6 transition-colors group text-sm md:text-base"
          >
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            <span className="ml-2">Retour aux utilisateurs</span>
          </Link>

          <h1 className="text-3xl md:text-4xl font-bold">
            Modifier <span className="text-cyan-400">{formData.first_name} {formData.last_name}</span>
          </h1>
        </div>
      </section>

      {/* Form */}
      <section className="container mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="max-w-2xl mx-auto">
          
          {error && (
            <div className="mb-6 bg-red-600/20 border border-red-500/30 text-red-400 p-4 rounded-lg text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Prénoms et Noms */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2 md:mb-3">Prénom *</label>
                <input 
                  type="text"
                  placeholder="Jean"
                  value={formData.first_name}
                  onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                  required
                  className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2 md:mb-3">Nom *</label>
                <input 
                  type="text"
                  placeholder="Dupont"
                  value={formData.last_name}
                  onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                  required
                  className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2 md:mb-3">Email *</label>
              <input 
                type="email"
                placeholder="jean@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
              />
            </div>

            {/* Rôle */}
            <div>
              <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2 md:mb-3">Rôle *</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value as 'user' | 'admin' })}
                className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
              >
                <option value="user">👤 Utilisateur</option>
                <option value="admin">👑 Admin</option>
              </select>
            </div>

            {/* Bloc Status */}
            {user && (
              <div className="bg-white/5 border border-white/10 rounded-lg p-4 md:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold">Statut du compte</p>
                    <p className="text-xs text-white/60 mt-1">
                      Ce compte est actuellement <span className={user.is_blocked ? 'text-red-400 font-semibold' : 'text-green-400 font-semibold'}>
                        {user.is_blocked ? 'bloqué' : 'actif'}
                      </span>
                    </p>
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                    user.is_blocked 
                      ? 'bg-red-600/20 border-red-500/30 text-red-400'
                      : 'bg-green-600/20 border-green-500/30 text-green-400'
                  }`}>
                    {user.is_blocked ? '🔒 Bloqué' : '✓ Actif'}
                  </span>
                </div>
              </div>
            )}

            {/* Submit */}
            <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-white/10">
              <Link
                href="/admin/users"
                className="flex-1 text-center bg-white/5 hover:bg-white/10 border border-white/10 text-white px-4 md:px-6 py-2 md:py-3 rounded-lg font-semibold transition-colors text-sm"
              >
                Annuler
              </Link>
              <button 
                type="submit" 
                disabled={saving}
                className="flex-1 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 disabled:from-white/30 disabled:to-white/30 text-white px-4 md:px-6 py-2 md:py-3 rounded-lg font-semibold transition-all disabled:opacity-50 text-sm"
              >
                {saving ? '⏳ Modification…' : '✓ Modifier'}
              </button>
            </div>
          </form>
        </div>
      </section>

    </main>
  );
}