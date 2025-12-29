'use client';

import { useState, useEffect } from 'react';

type User = {
  id?: number;
  email: string;
  role: string;
  password?: string;
};

type Props = {
  user: User | null;
  onClose: () => void;
};

export default function UserModal({ user, onClose }: Props) {
  const [email, setEmail] = useState(user?.email || '');
  const [role, setRole] = useState(user?.role || 'user');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setEmail(user?.email || '');
    setRole(user?.role || 'user');
    setPassword('');
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
  
    try {
      const token =
        typeof window !== 'undefined'
          ? localStorage.getItem('sb_token')
          : null;
  
      if (!token) {
        setError('Utilisateur non authentifié');
        setLoading(false);
        return;
      }
  
      const url = user?.id ? `/api/admin/users/${user.id}` : '/api/admin/users';
      const method = user?.id ? 'PUT' : 'POST';
  
      const body: any = { email, role };
      if (!user?.id) body.password = password;
  
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
  
      const data = await res.json();
  
      if (!res.ok) {
        setError(data.error || 'Une erreur est survenue');
      } else {
        onClose();
      }
    } catch (err) {
      console.error(err);
      setError('Erreur réseau');
    } finally {
      setLoading(false);
    }
  };
  

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
      <div className="bg-gray-900 p-6 rounded-lg w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">
          {user ? 'Modifier utilisateur' : 'Ajouter utilisateur'}
        </h2>

        {error && <p className="text-red-400 mb-2">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full p-2 rounded bg-gray-800 border border-gray-700"
            />
          </div>

          {!user && (
            <div>
              <label className="block mb-1">Mot de passe</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full p-2 rounded bg-gray-800 border border-gray-700"
              />
            </div>
          )}

          <div>
            <label className="block mb-1">Rôle</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full p-2 rounded bg-gray-800 border border-gray-700"
            >
              <option value="user">Utilisateur</option>
              <option value="admin">Admin</option>
              <option value="manager">Gestionnaire shop</option>
            </select>
          </div>

          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-700 rounded hover:bg-gray-600"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-500"
            >
              {loading ? 'Chargement...' : user ? 'Modifier' : 'Ajouter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
