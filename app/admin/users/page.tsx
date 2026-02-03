'use client';

import { useState, useEffect, useMemo } from 'react';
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

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [filtered, setFiltered] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [page, setPage] = useState(1);
  const perPage = 10;

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/users', { credentials: 'include' });
      if (!res.ok) {
        throw new Error('Erreur lors de la récupération des utilisateurs');
      }
      const data = await res.json();
      // S'assurer que data est un array
      const usersList = Array.isArray(data) ? data : data.data || [];
      setUsers(usersList);
    } catch (err) {
      console.error('Erreur fetch users:', err);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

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
    try {
      await fetch(`/api/admin/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('sb_token')}`,
        },
        body: JSON.stringify({ is_blocked: !user.is_blocked }),
      });
      fetchUsers();
    } catch (err) {
      console.error('Erreur:', err);
    }
  };

  return (
    <main className="relative z-10 min-h-screen text-white pt-20">
      
      {/* Hero Header */}
      <section className="container mx-auto px-6 py-16 md:py-20 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block mb-6">
            <span className="text-cyan-400 text-xs md:text-sm font-bold tracking-widest uppercase border-2 border-cyan-400/50 px-3 md:px-4 py-2 bg-white/5 rounded-full">
              Administration
            </span>
          </div>
          
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 text-white">
            Gestion des<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              utilisateurs
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-white/60 mb-8">
            {filtered.length} compte{filtered.length > 1 ? 's' : ''}
          </p>
          
          <div className="w-16 md:w-20 h-1 bg-gradient-to-r from-cyan-400 to-cyan-500 mx-auto"></div>
        </div>
      </section>

      {/* Content */}
      <section className="container mx-auto px-4 md:px-6 py-12 md:py-16">
        <div className="max-w-7xl mx-auto">
          
          {/* Back Link */}
          <Link
            href="/admin"
            className="inline-flex items-center text-cyan-400 hover:text-cyan-300 font-medium mb-8 md:mb-12 transition-colors group text-sm md:text-base"
          >
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            <span className="ml-2">Retour au dashboard</span>
          </Link>

          {/* Toolbar */}
          <div className="mb-12 pb-8 md:pb-12 border-b border-white/10">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 md:gap-6 mb-8">
              <h2 className="text-2xl md:text-3xl font-bold">Utilisateurs</h2>
              <Link
                href="/admin/users/new"
                className="bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white px-6 py-2.5 rounded-lg font-semibold transition-all text-sm md:text-base"
              >
                + Nouvel utilisateur
              </Link>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2 md:mb-3">Recherche</label>
                <input 
                  className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                  placeholder="Nom, email…"
                  value={search} 
                  onChange={e => setSearch(e.target.value)} 
                />
              </div>

              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2 md:mb-3">Rôle</label>
                <select 
                  className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                  value={roleFilter} 
                  onChange={e => setRoleFilter(e.target.value)}
                >
                  <option value="all">Tous rôles</option>
                  <option value="admin">Admins</option>
                  <option value="user">Utilisateurs</option>
                </select>
              </div>

              <div className="sm:col-span-2 lg:col-span-1">
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-2 md:mb-3">Statut</label>
                <select 
                  className="w-full bg-white/5 border border-white/10 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                  value={statusFilter} 
                  onChange={e => setStatusFilter(e.target.value)}
                >
                  <option value="all">Tous statuts</option>
                  <option value="active">Actifs</option>
                  <option value="blocked">Bloqués</option>
                </select>
              </div>
            </div>
          </div>

          {/* TABLE */}
          {loading ? (
            <div className="text-center py-16 md:py-24">
              <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-white/60 text-sm md:text-base">Chargement des utilisateurs...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white/5 border border-white/10 rounded-lg p-8 md:p-16 text-center">
              <p className="text-white/60 text-base md:text-lg">Aucun utilisateur trouvé</p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block bg-white/5 border border-white/10 rounded-lg overflow-hidden">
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
                        <td className="px-6 py-4 font-semibold text-sm">{u.first_name} {u.last_name}</td>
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
                          <div className="flex justify-end gap-3">
                            <Link 
                              href={`/admin/users/${u.id}/edit`}
                              className="text-cyan-400 hover:text-cyan-300 transition-colors text-sm font-semibold"
                            >
                              ✏️
                            </Link>
                            <button 
                              onClick={() => toggleBlock(u)} 
                              className={`text-sm font-semibold transition-colors ${
                                u.is_blocked 
                                  ? 'text-green-400 hover:text-green-300' 
                                  : 'text-red-400 hover:text-red-300'
                              }`}
                            >
                              {u.is_blocked ? '🔓' : '🔒'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-3">
                {paginated.map(u => (
                  <div key={u.id} className="bg-white/5 border border-white/10 rounded-lg p-4 hover:border-white/20 transition-colors">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">{u.first_name} {u.last_name}</p>
                        <p className="text-xs text-white/60 truncate">{u.email}</p>
                      </div>
                      <span className={`flex-shrink-0 text-xs font-bold px-2 py-1 rounded-full border ${
                        u.role === 'admin' ? 'bg-orange-600/20 border-orange-500/30 text-orange-400' : 'bg-cyan-600/20 border-cyan-500/30 text-cyan-400'
                      }`}>
                        {u.role === 'admin' ? '👑' : '👤'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mb-3 text-xs">
                      <span className={`font-bold px-2 py-1 rounded-full border ${
                        u.is_blocked 
                          ? 'bg-red-600/20 border-red-500/30 text-red-400'
                          : 'bg-green-600/20 border-green-500/30 text-green-400'
                      }`}>
                        {u.is_blocked ? '🔒 Bloqué' : '✓ Actif'}
                      </span>
                    </div>

                    <div className="flex gap-2 pt-3 border-t border-white/10">
                      <Link 
                        href={`/admin/users/${u.id}/edit`}
                        className="flex-1 bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/30 text-cyan-400 px-3 py-2 rounded-lg transition-colors text-xs font-semibold text-center"
                      >
                        ✏️ Modifier
                      </Link>
                      <button 
                        onClick={() => toggleBlock(u)} 
                        className={`flex-1 px-3 py-2 rounded-lg transition-colors text-xs font-semibold border ${
                          u.is_blocked 
                            ? 'bg-green-600/20 hover:bg-green-600/30 border-green-500/30 text-green-400'
                            : 'bg-red-600/20 hover:bg-red-600/30 border-red-500/30 text-red-400'
                        }`}
                      >
                        {u.is_blocked ? '🔓 Débloquer' : '🔒 Bloquer'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* PAGINATION */}
          {filtered.length > perPage && (
            <div className="flex justify-center items-center gap-4 mt-8">
              <button 
                disabled={page === 1} 
                onClick={() => setPage(p => p - 1)} 
                className="bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:hover:bg-white/5 border border-white/10 text-white px-4 md:px-6 py-2 md:py-3 rounded-lg font-semibold transition-colors text-sm"
              >
                ← Précédent
              </button>
              <span className="text-white/60 text-xs md:text-sm font-medium">
                Page {page} / {Math.ceil(filtered.length / perPage)}
              </span>
              <button 
                disabled={page * perPage >= filtered.length} 
                onClick={() => setPage(p => p + 1)} 
                className="bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:hover:bg-white/5 border border-white/10 text-white px-4 md:px-6 py-2 md:py-3 rounded-lg font-semibold transition-colors text-sm"
              >
                Suivant →
              </button>
            </div>
          )}

        </div>
      </section>

    </main>
  );
}