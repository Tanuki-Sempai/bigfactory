'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';

/* ================= TYPES ================= */
type User = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: 'user' | 'admin';
  is_blocked: boolean;
  created_at: string;
};

/* ================= MODAL ================= */
function UserModal({
  user,
  onClose,
  onSuccess,
}: {
  user: User | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [email, setEmail] = useState(user?.email ?? '');
  const [firstName, setFirstName] = useState(user?.first_name ?? '');
  const [lastName, setLastName] = useState(user?.last_name ?? '');
  const [role, setRole] = useState<User['role']>(user?.role ?? 'user');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    await fetch(user ? `/api/admin/users/${user.id}` : '/api/admin/users', {
      method: user ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('sb_token')}`,
      },
      body: JSON.stringify({
        email,
        first_name: firstName,
        last_name: lastName,
        role,
        ...(user ? {} : { password }),
      }),
    });

    setLoading(false);
    onSuccess();
    onClose();
  };

  return (
    <>
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity"
        onClick={onClose}
      />
      <div className="fixed inset-y-0 right-0 w-full md:w-[500px] bg-black border-l border-white/10 z-50 overflow-y-auto pt-20">
        
        {/* Header */}
        <div className="sticky top-20 bg-black border-b border-white/10 px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-lg font-bold">{user ? '✏️ Modifier' : '➕ Ajouter'} un utilisateur</h2>
          <button 
            onClick={onClose} 
            className="text-white/60 hover:text-white text-2xl transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <form onSubmit={submit} className="p-6 space-y-6">
          
          <div>
            <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Prénom *</label>
            <input 
              className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
              placeholder="Jean"
              value={firstName} 
              onChange={e => setFirstName(e.target.value)} 
              required 
            />
          </div>

          <div>
            <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Nom *</label>
            <input 
              className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
              placeholder="Dupont"
              value={lastName} 
              onChange={e => setLastName(e.target.value)} 
              required 
            />
          </div>

          <div>
            <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Email *</label>
            <input 
              className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
              placeholder="jean@example.com"
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required 
            />
          </div>

          {!user && (
            <div>
              <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Mot de passe *</label>
              <input 
                className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                type="password" 
                placeholder="••••••••"
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                required 
              />
            </div>
          )}

          <div>
            <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Rôle *</label>
            <select
              className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
              value={role}
              onChange={e => setRole(e.target.value as User['role'])}
            >
              <option value="user">Utilisateur</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="flex gap-3 pt-4 border-t border-white/10">
            <button 
              type="button" 
              onClick={onClose} 
              className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              Annuler
            </button>
            <button 
              type="submit" 
              disabled={loading} 
              className="flex-1 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 disabled:from-white/30 disabled:to-white/30 text-white px-6 py-3 rounded-lg font-semibold transition-all disabled:opacity-50"
            >
              {loading ? '⏳ Envoi…' : '✓ Enregistrer'}
            </button>
          </div>

        </form>
      </div>
    </>
  );
}

/* ================= PAGE ================= */
export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [filtered, setFiltered] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [page, setPage] = useState(1);
  const perPage = 10;

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    const res = await fetch('/api/admin/users', { credentials: 'include' });
    const data = await res.json();
    setUsers(data ?? []);
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, []);

  useEffect(() => {
    let data = [...users];

    if (search) {
      data = data.filter(u =>
        `${u.first_name} ${u.last_name} ${u.email}`
          .toLowerCase()
          .includes(search.toLowerCase())
      );
    }

    if (roleFilter !== 'all') {
      data = data.filter(u => u.role === roleFilter);
    }

    if (statusFilter !== 'all') {
      data = data.filter(u =>
        statusFilter === 'blocked' ? u.is_blocked : !u.is_blocked
      );
    }

    setFiltered(data);
    setPage(1);
  }, [users, search, roleFilter, statusFilter]);

  const paginated = useMemo(() => {
    const start = (page - 1) * perPage;
    return filtered.slice(start, start + perPage);
  }, [filtered, page]);

  const toggleBlock = async (user: User) => {
    await fetch(`/api/admin/users/${user.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('sb_token')}`,
      },
      body: JSON.stringify({ is_blocked: !user.is_blocked }),
    });
    fetchUsers();
  };

  return (
    <main className="relative z-10 min-h-screen text-white pt-20">
      
      {/* Hero Header */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block mb-6">
            <span className="text-cyan-400 text-sm font-bold tracking-widest uppercase border-2 border-cyan-400/50 px-4 py-2 bg-white/5 rounded-full">
              Administration
            </span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-bold mb-6 text-white">
            Gestion des<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              utilisateurs
            </span>
          </h1>
          
          <p className="text-xl text-white/60 mb-8">
            {filtered.length} compte{filtered.length > 1 ? 's' : ''}
          </p>
          
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto"></div>
        </div>
      </section>

      {/* Content */}
      <section className="container mx-auto px-6 py-16">
        <div className="max-w-7xl mx-auto">
          
          {/* Back Link */}
          <Link
            href="/admin"
            className="inline-flex items-center text-cyan-400 hover:text-cyan-300 font-medium mb-12 transition-colors group"
          >
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            <span className="ml-2">Retour au dashboard</span>
          </Link>

          {/* Filters Section */}
          <div className="mb-12 pb-12 border-b border-white/10">
            <p className="text-white/40 text-sm font-bold mb-6 uppercase tracking-wider">Filtres et actions</p>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Recherche</label>
                <input 
                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors"
                  placeholder="Nom, email…"
                  value={search} 
                  onChange={e => setSearch(e.target.value)} 
                />
              </div>

              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Rôle</label>
                <select 
                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                  value={roleFilter} 
                  onChange={e => setRoleFilter(e.target.value)}
                >
                  <option value="all">Tous rôles</option>
                  <option value="admin">Admins</option>
                  <option value="user">Utilisateurs</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Statut</label>
                <select 
                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                  value={statusFilter} 
                  onChange={e => setStatusFilter(e.target.value)}
                >
                  <option value="all">Tous statuts</option>
                  <option value="active">Actifs</option>
                  <option value="blocked">Bloqués</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">&nbsp;</label>
                <button 
                  onClick={() => { setSelectedUser(null); setModalOpen(true); }} 
                  className="w-full bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white px-6 py-3 rounded-lg font-semibold transition-all transform hover:scale-105"
                >
                  + Ajouter
                </button>
              </div>

            </div>
          </div>

          {/* TABLE */}
          {loading ? (
            <div className="text-center py-24 text-white/60">Chargement des utilisateurs...</div>
          ) : filtered.length === 0 ? (
            <div className="bg-white/5 border border-white/10 rounded-lg p-16 text-center">
              <p className="text-white/60 text-lg">Aucun utilisateur trouvé</p>
            </div>
          ) : (
            <div className="bg-white/5 border border-white/10 rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-white/5 border-b border-white/10">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Nom</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Rôle</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Statut</th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-white/60 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {paginated.map(u => (
                    <tr key={u.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="px-6 py-4 font-semibold">{u.first_name} {u.last_name}</td>
                      <td className="px-6 py-4 text-white/70 text-sm">{u.email}</td>
                      <td className="px-6 py-4">
                        <span className={`text-sm font-bold ${u.role === 'admin' ? 'text-orange-400' : 'text-cyan-400'}`}>
                          {u.role === 'admin' ? '👑 Admin' : '👤 User'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full border ${
                          u.is_blocked 
                            ? 'bg-red-600/20 border-red-500/30 text-red-400'
                            : 'bg-green-600/20 border-green-500/30 text-green-400'
                        }`}>
                          {u.is_blocked ? '🔒 Bloqué' : '✓ Actif'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => { setSelectedUser(u); setModalOpen(true); }} 
                            className="text-cyan-400 hover:text-cyan-300 transition-colors text-sm font-semibold"
                          >
                            ✏️ Modifier
                          </button>
                          <button 
                            onClick={() => toggleBlock(u)} 
                            className={`text-sm font-semibold transition-colors ${
                              u.is_blocked 
                                ? 'text-green-400 hover:text-green-300' 
                                : 'text-red-400 hover:text-red-300'
                            }`}
                          >
                            {u.is_blocked ? '🔓 Débloquer' : '🔒 Bloquer'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* PAGINATION */}
          {filtered.length > perPage && (
            <div className="flex justify-center items-center gap-4 mt-8">
              <button 
                disabled={page === 1} 
                onClick={() => setPage(p => p - 1)} 
                className="bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:hover:bg-white/5 border border-white/10 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                ← Précédent
              </button>
              <span className="text-white/60 text-sm font-medium">
                Page {page} / {Math.ceil(filtered.length / perPage)}
              </span>
              <button 
                disabled={page * perPage >= filtered.length} 
                onClick={() => setPage(p => p + 1)} 
                className="bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:hover:bg-white/5 border border-white/10 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                Suivant →
              </button>
            </div>
          )}

        </div>
      </section>

      {/* Modal */}
      {modalOpen && (
        <UserModal
          user={selectedUser}
          onClose={() => setModalOpen(false)}
          onSuccess={fetchUsers}
        />
      )}

    </main>
  );
}