'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

const COUNTRY_CODES = [
  { code: '+33', country: 'France' },
  { code: '+32', country: 'Belgique' },
  { code: '+41', country: 'Suisse' },
  { code: '+1', country: 'États-Unis' },
  { code: '+44', country: 'Royaume-Uni' },
  { code: '+49', country: 'Allemagne' },
  { code: '+34', country: 'Espagne' },
  { code: '+39', country: 'Italie' },
  { code: '+31', country: 'Pays-Bas' },
  { code: '+43', country: 'Autriche' },
];

export default function ProfilePage() {
  const router = useRouter();
  const supabase = createClient();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    countryCode: '+33',
    phone: ''
  });

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUser(user);
      setFormData({
        firstName: user?.user_metadata?.firstName || '',
        lastName: user?.user_metadata?.lastName || '',
        countryCode: user?.user_metadata?.countryCode || '+33',
        phone: user?.user_metadata?.phone || ''
      });
      setLoading(false);
    };
    fetchUser();
  }, []);

  const handleUpdate = async () => {
    setSaving(true);
    const { error } = await supabase.auth.updateUser({
      data: {
        firstName: formData.firstName,
        lastName: formData.lastName,
        countryCode: formData.countryCode,
        phone: formData.phone
      }
    });
    if (!error) {
      setEditing(false);
      setUser({ ...user, user_metadata: formData });
    }
    setSaving(false);
  };

  const handlePasswordReset = async () => {
    if (!user?.email) return;
    
    const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    
    if (!error) {
      alert('✅ Un email de réinitialisation a été envoyé à votre adresse email. Vérifiez votre boîte de réception.');
    } else {
      alert('❌ Erreur lors de l\'envoi de l\'email. Veuillez réessayer.');
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20 flex items-center justify-center">
        <div className="text-white/60">Chargement de votre profil...</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white pt-20">
      
      {/* Hero Header */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block mb-6">
            <span className="text-cyan-400 text-sm font-bold tracking-widest uppercase border-2 border-cyan-400/50 px-4 py-2 bg-white/5 rounded-full">
              Compte
            </span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-bold mb-6 text-white">
            Mon<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              profil
            </span>
          </h1>
          
          <p className="text-xl text-white/60 mb-8">
            {user?.email}
          </p>
          
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto"></div>
        </div>
      </section>

      {/* Content */}
      <section className="container mx-auto px-6 py-16">
        <div className="max-w-4xl mx-auto">
          
          {/* Back Link */}
          <Link
            href="/dashboard"
            className="inline-flex items-center text-cyan-400 hover:text-cyan-300 font-medium mb-12 transition-colors group"
          >
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            <span className="ml-2">Retour au dashboard</span>
          </Link>

          <div className="space-y-8">
            
            {/* Email Section */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-8">
              <div className="flex items-center gap-3 mb-6">
                <span className="text-2xl">📧</span>
                <h2 className="text-2xl font-bold">Adresse email</h2>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-lg p-6">
                <p className="text-white font-medium mb-2">{user?.email}</p>
                <p className="text-white/40 text-sm">Vous ne pouvez pas modifier votre email directement. Contactez-nous pour toute modification.</p>
              </div>
            </div>

            {/* Personal Info Section */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-8">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">👤</span>
                  <h2 className="text-2xl font-bold">Informations personnelles</h2>
                </div>
                {!editing && (
                  <button
                    onClick={() => setEditing(true)}
                    className="text-cyan-400 hover:text-cyan-300 text-sm font-semibold uppercase tracking-wider transition-colors"
                  >
                    ✏️ Modifier
                  </button>
                )}
              </div>
              
              {!editing ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                      <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-2">Prénom</p>
                      <p className="text-lg font-medium">{formData.firstName || '—'}</p>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                      <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-2">Nom</p>
                      <p className="text-lg font-medium">{formData.lastName || '—'}</p>
                    </div>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                    <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-2">Téléphone</p>
                    <p className="text-lg font-medium">{formData.countryCode} {formData.phone || '—'}</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Prénom</label>
                      <input
                        type="text"
                        value={formData.firstName}
                        onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Nom</label>
                      <input
                        type="text"
                        value={formData.lastName}
                        onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Téléphone</label>
                    <div className="flex gap-3">
                      <select
                        value={formData.countryCode}
                        onChange={(e) => setFormData({...formData, countryCode: e.target.value})}
                        className="w-32 bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                      >
                        {COUNTRY_CODES.map(c => (
                          <option key={c.code} value={c.code}>{c.code} {c.country}</option>
                        ))}
                      </select>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        placeholder="6 12 34 56 78"
                        className="flex-1 bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors placeholder:text-white/20"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={handleUpdate}
                      disabled={saving}
                      className="flex-1 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 disabled:from-white/30 disabled:to-white/30 text-white px-6 py-3 rounded-lg font-semibold transition-all disabled:opacity-50"
                    >
                      {saving ? '⏳ Enregistrement...' : '💾 Enregistrer'}
                    </button>
                    <button
                      onClick={() => setEditing(false)}
                      className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Security Section */}
            <div className="bg-gradient-to-br from-orange-600/20 to-orange-800/20 border border-orange-500/30 rounded-lg p-8">
              <div className="flex items-center gap-3 mb-6">
                <span className="text-2xl">🔒</span>
                <h2 className="text-2xl font-bold">Sécurité</h2>
              </div>
              
              <div className="space-y-4">
                <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-2">Dernier accès</p>
                  <p className="text-lg font-medium">
                    {new Date(user?.last_sign_in_at).toLocaleDateString('fr-FR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })} à {new Date(user?.last_sign_in_at).toLocaleTimeString('fr-FR', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>

                <button
                  onClick={handlePasswordReset}
                  className="w-full bg-white/5 border border-white/10 hover:border-orange-500/50 hover:bg-white/10 text-white px-6 py-3 rounded-lg font-semibold transition-all"
                >
                  🔐 Changer le mot de passe
                </button>
                <p className="text-xs text-white/40 text-center">
                  Un email de réinitialisation sera envoyé à votre adresse
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

    </main>
  );
}