'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

type Address = {
  id: string;
  type: 'shipping' | 'billing';
  first_name: string;
  last_name: string;
  street: string;
  street_complement?: string;
  city: string;
  postal_code: string;
  country: string;
  country_code: string;
  phone?: string;
  is_default: boolean;
};

const COUNTRY_CODES = [
  { code: '+33', country: 'France' },
  { code: '+32', country: 'Belgique' },
  { code: '+41', country: 'Suisse' },
  { code: '+1', country: 'États-Unis' },
  { code: '+44', country: 'Royaume-Uni' },
];

export default function AddressesPage() {
  const router = useRouter();
  const supabase = createClient();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<{
    type: 'shipping' | 'billing';
    first_name: string;
    last_name: string;
    street: string;
    street_complement: string;
    postal_code: string;
    city: string;
    country: string;
    country_code: string;
    phone: string;
    is_default: boolean;
  }>({
    type: 'shipping',
    first_name: '',
    last_name: '',
    street: '',
    street_complement: '',
    postal_code: '',
    city: '',
    country: 'France',
    country_code: '+33',
    phone: '',
    is_default: false
  });

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUser(user);

      const { data } = await supabase
        .from('addresses')
        .select('*')
        .eq('user_id', user.id)
        .order('is_default', { ascending: false });

      setAddresses(data || []);
      setLoading(false);
    };
    fetchData();
  }, []);

  const resetForm = () => {
    setFormData({
      type: 'shipping',
      first_name: '',
      last_name: '',
      street: '',
      street_complement: '',
      postal_code: '',
      city: '',
      country: 'France',
      country_code: '+33',
      phone: '',
      is_default: false
    });
    setEditingId(null);
  };

  const handleEditClick = (address: Address) => {
    setFormData({
      type: address.type,
      first_name: address.first_name,
      last_name: address.last_name,
      street: address.street,
      street_complement: address.street_complement || '',
      postal_code: address.postal_code,
      city: address.city,
      country: address.country,
      country_code: address.country_code,
      phone: address.phone || '',
      is_default: address.is_default
    });
    setEditingId(address.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setSaving(true);

    if (editingId) {
      const { error } = await supabase
        .from('addresses')
        .update({
          type: formData.type,
          first_name: formData.first_name,
          last_name: formData.last_name,
          street: formData.street,
          street_complement: formData.street_complement || null,
          postal_code: formData.postal_code,
          city: formData.city,
          country: formData.country,
          country_code: formData.country_code,
          phone: formData.phone || null,
          is_default: formData.is_default
        })
        .eq('id', editingId)
        .eq('user_id', user.id);

      if (!error) {
        const { data } = await supabase
          .from('addresses')
          .select('*')
          .eq('user_id', user.id)
          .order('is_default', { ascending: false });
        setAddresses(data || []);
        resetForm();
        setShowForm(false);
      } else {
        alert('Erreur lors de la mise à jour: ' + error.message);
      }
    } else {
      const { error } = await supabase
        .from('addresses')
        .insert({
          user_id: user.id,
          type: formData.type,
          first_name: formData.first_name,
          last_name: formData.last_name,
          street: formData.street,
          street_complement: formData.street_complement || null,
          postal_code: formData.postal_code,
          city: formData.city,
          country: formData.country,
          country_code: formData.country_code,
          phone: formData.phone || null,
          is_default: formData.is_default
        });

      if (!error) {
        const { data } = await supabase
          .from('addresses')
          .select('*')
          .eq('user_id', user.id)
          .order('is_default', { ascending: false });
        setAddresses(data || []);
        resetForm();
        setShowForm(false);
      } else {
        alert('Erreur lors de la création: ' + error.message);
      }
    }
    setSaving(false);
  };

  const deleteAddress = async (id: string) => {
    if (!confirm('Supprimer cette adresse ?')) return;
    await supabase.from('addresses').delete().eq('id', id);
    setAddresses(addresses.filter(a => a.id !== id));
  };

  const setAsDefault = async (id: string) => {
    await supabase.from('addresses').update({ is_default: false }).eq('user_id', user.id);
    await supabase.from('addresses').update({ is_default: true }).eq('id', id);
    const { data } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', user.id);
    setAddresses(data || []);
  };

  if (loading) {
    return (
      <main className="relative z-10 min-h-screen text-white pt-20 flex items-center justify-center">
        <div className="text-white/60">Chargement de vos adresses...</div>
      </main>
    );
  }

  return (
    <main className="relative z-10 min-h-screen text-white pt-20">
      
      {/* Hero Header */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block mb-6">
            <span className="text-cyan-400 text-sm font-bold tracking-widest uppercase border-2 border-cyan-400/50 px-4 py-2 bg-white/5 rounded-full">
              Adresses
            </span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-bold mb-6 text-white">
            Gestion des<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              adresses
            </span>
          </h1>
          
          <p className="text-xl text-white/60 mb-8">
            {addresses.length} adresse{addresses.length > 1 ? 's' : ''}
          </p>
          
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto"></div>
        </div>
      </section>

      {/* Content */}
      <section className="container mx-auto px-6 py-16">
        <div className="max-w-6xl mx-auto">
          
          {/* Back Link */}
          <Link
            href="/dashboard"
            className="inline-flex items-center text-cyan-400 hover:text-cyan-300 font-medium mb-12 transition-colors group"
          >
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            <span className="ml-2">Retour au dashboard</span>
          </Link>

          {/* Add Button */}
          {!showForm && (
            <button
              onClick={() => { resetForm(); setShowForm(true); }}
              className="w-full bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white px-8 py-4 rounded-lg font-semibold transition-all transform hover:scale-105 mb-12"
            >
              + Ajouter une adresse
            </button>
          )}

          {/* Add/Edit Form */}
          {showForm && (
            <div className="bg-white/5 border border-white/10 rounded-lg p-8 mb-12">
              <h2 className="text-2xl font-bold mb-8">{editingId ? '✏️ Modifier l\'adresse' : '➕ Nouvelle adresse'}</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                
                <div>
                  <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Type d'adresse *</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value as 'shipping' | 'billing'})}
                    className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                  >
                    <option value="shipping">📦 Livraison</option>
                    <option value="billing">💳 Facturation</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Prénom *</label>
                    <input
                      type="text"
                      required
                      value={formData.first_name}
                      onChange={(e) => setFormData({...formData, first_name: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Nom *</label>
                    <input
                      type="text"
                      required
                      value={formData.last_name}
                      onChange={(e) => setFormData({...formData, last_name: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Adresse *</label>
                  <input
                    type="text"
                    required
                    value={formData.street}
                    onChange={(e) => setFormData({...formData, street: e.target.value})}
                    placeholder="Rue, numéro, apt..."
                    className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors placeholder:text-white/20"
                  />
                </div>

                <div>
                  <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Complément d'adresse</label>
                  <input
                    type="text"
                    value={formData.street_complement}
                    onChange={(e) => setFormData({...formData, street_complement: e.target.value})}
                    placeholder="Bâtiment, escalier, porte..."
                    className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors placeholder:text-white/20"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Code postal *</label>
                    <input
                      type="text"
                      required
                      value={formData.postal_code}
                      onChange={(e) => setFormData({...formData, postal_code: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Ville *</label>
                    <input
                      type="text"
                      required
                      value={formData.city}
                      onChange={(e) => setFormData({...formData, city: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Pays *</label>
                    <input
                      type="text"
                      required
                      value={formData.country}
                      onChange={(e) => setFormData({...formData, country: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Téléphone</label>
                  <div className="flex gap-3">
                    <select
                      value={formData.country_code}
                      onChange={(e) => setFormData({...formData, country_code: e.target.value})}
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

                <label className="flex items-center gap-3 bg-white/5 border border-white/10 hover:border-white/20 p-4 rounded-lg cursor-pointer transition-colors">
                  <input
                    type="checkbox"
                    checked={formData.is_default}
                    onChange={(e) => setFormData({...formData, is_default: e.target.checked})}
                    className="w-4 h-4 rounded accent-cyan-400"
                  />
                  <span className="font-medium">Adresse par défaut</span>
                </label>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 disabled:from-white/30 disabled:to-white/30 text-white px-6 py-3 rounded-lg font-semibold transition-all disabled:opacity-50"
                  >
                    {saving ? '⏳ Enregistrement...' : editingId ? '✓ Mettre à jour' : '✓ Enregistrer'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { resetForm(); setShowForm(false); }}
                    className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Addresses List */}
          {addresses.length === 0 && !showForm && (
            <div className="bg-white/5 border border-white/10 rounded-lg p-16 text-center">
              <p className="text-white/60 mb-4 text-lg">Aucune adresse enregistrée</p>
              <p className="text-white/40 mb-8">Commencez par ajouter une première adresse</p>
            </div>
          )}

          {addresses.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {addresses.map(address => (
                <div key={address.id} className={`rounded-lg p-6 transition-all border ${
                  address.is_default 
                    ? 'bg-gradient-to-br from-cyan-600/20 to-cyan-800/20 border-cyan-500/30' 
                    : 'bg-white/5 border-white/10 hover:border-white/30'
                }`}>
                  
                  {/* Address Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-bold">{address.first_name} {address.last_name}</h3>
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        <span className="text-xs bg-cyan-600/20 border border-cyan-500/30 text-cyan-400 px-3 py-1 rounded-full font-semibold">
                          {address.type === 'shipping' ? '📦 Livraison' : '💳 Facturation'}
                        </span>
                        {address.is_default && (
                          <span className="text-xs bg-green-600/20 border border-green-500/30 text-green-400 px-3 py-1 rounded-full font-semibold">
                            ⭐ Défaut
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Address Details */}
                  <div className="text-sm text-white/70 space-y-1 mb-6 pb-6 border-b border-white/10">
                    <p className="font-medium">{address.street}</p>
                    {address.street_complement && <p>{address.street_complement}</p>}
                    <p>{address.postal_code} {address.city}</p>
                    <p>{address.country}</p>
                    {address.phone && <p className="text-white/50 text-xs mt-3">{address.country_code} {address.phone}</p>}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 flex-wrap">
                    {!address.is_default && (
                      <button
                        onClick={() => setAsDefault(address.id)}
                        className="flex-1 text-yellow-400 hover:text-yellow-300 text-xs font-semibold uppercase tracking-wider transition-colors"
                      >
                        ⭐ Par défaut
                      </button>
                    )}
                    <button
                      onClick={() => handleEditClick(address)}
                      className="flex-1 text-cyan-400 hover:text-cyan-300 text-xs font-semibold uppercase tracking-wider transition-colors"
                    >
                      ✏️ Modifier
                    </button>
                    <button
                      onClick={() => deleteAddress(address.id)}
                      className="flex-1 text-red-400 hover:text-red-300 text-xs font-semibold uppercase tracking-wider transition-colors"
                    >
                      🗑️ Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

    </main>
  );
}