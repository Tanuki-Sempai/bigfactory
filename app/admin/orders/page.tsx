'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAdmin } from '@/lib/hooks/useAdmin';
import Link from 'next/link';

type OrderItem = {
  id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
};

type Order = {
  id: string;
  order_number: string;
  user_id: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  total_amount: number;
  customer_email: string;
  shipping_name?: string;
  shipping_address?: any;
  billing_address?: any;
  tracking_number?: string;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
};

const STATUS_COLORS = {
  pending: 'bg-yellow-600/20 border-yellow-500/30 text-yellow-400',
  processing: 'bg-blue-600/20 border-blue-500/30 text-blue-400',
  shipped: 'bg-purple-600/20 border-purple-500/30 text-purple-400',
  delivered: 'bg-green-600/20 border-green-500/30 text-green-400',
  cancelled: 'bg-red-600/20 border-red-500/30 text-red-400'
};

const STATUS_LABELS = {
  pending: 'En attente',
  processing: 'En cours de traitement',
  shipped: 'Expédiée',
  delivered: 'Livrée',
  cancelled: 'Annulée'
};

export default function AdminOrdersPage() {
  const router = useRouter();
  const { isAdmin, loading: adminLoading } = useAdmin();
  const supabase = createClient();

  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!adminLoading && !isAdmin) {
      router.push('/dashboard');
      return;
    }

    if (isAdmin) {
      fetchOrders();
    }
  }, [isAdmin, adminLoading]);

  useEffect(() => {
    applyFilters();
  }, [orders, statusFilter, searchTerm]);

  const fetchOrders = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setOrders(data as Order[]);
    }
    setLoading(false);
  };

  const applyFilters = () => {
    let filtered = [...orders];

    if (statusFilter !== 'all') {
      filtered = filtered.filter(o => o.status === statusFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(o =>
        o.order_number.includes(searchTerm) ||
        o.customer_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.shipping_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredOrders(filtered);
  };

  const updateStatus = async (orderId: string, newStatus: string) => {
    const { error } = await supabase
      .from('orders')
      .update({
        status: newStatus,
        updated_at: new Date().toISOString()
      })
      .eq('id', orderId);

    if (!error) {
      fetchOrders();
      if (selectedOrder?.id === orderId) {
        const updated = orders.find(o => o.id === orderId);
        if (updated) setSelectedOrder(updated);
      }
    }
  };

  if (adminLoading || !isAdmin) {
    return (
      <main className="relative z-10 min-h-screen text-white pt-20 flex items-center justify-center">
        <div className="text-white/60">Vérification des permissions...</div>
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
              Administration
            </span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-bold mb-6 text-white">
            Gestion des<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              commandes
            </span>
          </h1>
          
          <p className="text-xl text-white/60 mb-8">
            {filteredOrders.length} commande{filteredOrders.length > 1 ? 's' : ''}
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
            <p className="text-white/40 text-sm font-bold mb-6 uppercase tracking-wider">Filtres</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Recherche</label>
                <input
                  type="text"
                  placeholder="Commande #, email, nom..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider font-bold mb-3">Statut</label>
                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-cyan-500/50 transition-colors"
                >
                  <option value="all">Tous les statuts</option>
                  <option value="pending">En attente</option>
                  <option value="processing">En cours de traitement</option>
                  <option value="shipped">Expédiée</option>
                  <option value="delivered">Livrée</option>
                  <option value="cancelled">Annulée</option>
                </select>
              </div>
            </div>
          </div>

          {/* Orders Table */}
          {loading ? (
            <div className="text-center py-24 text-white/60">Chargement des commandes...</div>
          ) : filteredOrders.length === 0 ? (
            <div className="bg-white/5 border border-white/10 rounded-lg p-16 text-center">
              <p className="text-white/60 text-lg">Aucune commande trouvée</p>
            </div>
          ) : (
            <div className="bg-white/5 border border-white/10 rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-white/5 border-b border-white/10">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Commande</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Client</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Montant</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Statut</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-white/60 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-white/60 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredOrders.map(order => (
                    <tr key={order.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="px-6 py-4 font-mono text-cyan-400 font-semibold">#{order.order_number}</td>
                      <td className="px-6 py-4">
                        <div className="font-semibold">{order.shipping_name || 'N/A'}</div>
                        <div className="text-sm text-white/60">{order.customer_email}</div>
                      </td>
                      <td className="px-6 py-4 font-bold text-cyan-400">{order.total_amount.toFixed(2)}€</td>
                      <td className="px-6 py-4">
                        <span className={`inline-block text-xs font-bold px-3 py-1.5 rounded-full border ${STATUS_COLORS[order.status]}`}>
                          {STATUS_LABELS[order.status]}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-white/60">
                        {new Date(order.created_at).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="text-cyan-400 hover:text-cyan-300 transition-colors text-sm font-semibold"
                        >
                          Voir détails →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Order Details Sidebar */}
      {selectedOrder && (
        <>
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity"
            onClick={() => setSelectedOrder(null)}
          />
          <div className="fixed inset-y-0 right-0 w-full md:w-[600px] bg-black border-l border-white/10 z-50 overflow-y-auto pt-20">
            
            {/* Sidebar Header */}
            <div className="sticky top-20 bg-black border-b border-white/10 px-6 py-4 flex items-center justify-between z-10">
              <h2 className="text-lg font-bold">Commande #{selectedOrder.order_number}</h2>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-white/60 hover:text-white text-2xl transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Sidebar Content */}
            <div className="p-6 space-y-6">
              
              {/* Status & Amount */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-2">Montant</p>
                  <p className="text-2xl font-bold text-cyan-400">{selectedOrder.total_amount.toFixed(2)}€</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-2">Statut</p>
                  <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full border ${STATUS_COLORS[selectedOrder.status]}`}>
                    {STATUS_LABELS[selectedOrder.status]}
                  </span>
                </div>
              </div>

              {/* Articles */}
              {selectedOrder.order_items && selectedOrder.order_items.length > 0 && (
                <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-4">Articles</p>
                  <div className="space-y-3">
                    {selectedOrder.order_items.map(item => (
                      <div key={item.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10">
                        <div className="flex-1">
                          <p className="font-medium text-sm">{item.product_name}</p>
                          <p className="text-xs text-white/50">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-bold text-sm text-cyan-400">{(Number(item.unit_price) * item.quantity).toFixed(2)}€</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Client Info */}
              <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-3">Contact</p>
                <p className="text-sm text-white/80">{selectedOrder.customer_email}</p>
              </div>

              {/* Shipping Address */}
              {selectedOrder.shipping_address && (
                <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-3">📦 Adresse de livraison</p>
                  <div className="text-sm text-white/80 space-y-1">
                    {selectedOrder.shipping_name && <p className="font-medium">{selectedOrder.shipping_name}</p>}
                    {typeof selectedOrder.shipping_address === 'object' && (
                      <>
                        <p>{selectedOrder.shipping_address.line1}</p>
                        {selectedOrder.shipping_address.line2 && <p>{selectedOrder.shipping_address.line2}</p>}
                        <p>{selectedOrder.shipping_address.postal_code} {selectedOrder.shipping_address.city}</p>
                        <p>{selectedOrder.shipping_address.country}</p>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Billing Address */}
              {selectedOrder.billing_address && (
                <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-3">💳 Adresse de facturation</p>
                  <div className="text-sm text-white/80 space-y-1">
                    {typeof selectedOrder.billing_address === 'object' && (
                      <>
                        <p className="font-medium">{selectedOrder.billing_address.firstName} {selectedOrder.billing_address.lastName}</p>
                        <p>{selectedOrder.billing_address.street}</p>
                        <p>{selectedOrder.billing_address.postal_code} {selectedOrder.billing_address.city}</p>
                        <p>{selectedOrder.billing_address.country}</p>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Tracking */}
              {selectedOrder.tracking_number && (
                <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-2">Numéro de suivi</p>
                  <p className="font-mono text-sm text-cyan-400">{selectedOrder.tracking_number}</p>
                </div>
              )}

              {/* Status Update */}
              {selectedOrder.status !== 'cancelled' && selectedOrder.status !== 'delivered' && (
                <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-3">Mettre à jour le statut</p>
                  <div className="grid grid-cols-2 gap-2">
                    {(['processing', 'shipped', 'delivered'] as const).map(status => (
                      <button
                        key={status}
                        onClick={() => updateStatus(selectedOrder.id, status)}
                        className="bg-cyan-600 hover:bg-cyan-700 text-white px-3 py-2 rounded-lg text-xs font-semibold transition-colors"
                      >
                        {STATUS_LABELS[status]}
                      </button>
                    ))}
                    <button
                      onClick={() => updateStatus(selectedOrder.id, 'cancelled')}
                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-xs font-semibold transition-colors col-span-2"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              )}

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4 text-xs text-white/50 pb-12">
                <div>
                  <p className="font-bold uppercase tracking-wider mb-1">Commandée</p>
                  <p>{new Date(selectedOrder.created_at).toLocaleDateString('fr-FR')}</p>
                </div>
                <div>
                  <p className="font-bold uppercase tracking-wider mb-1">Mise à jour</p>
                  <p>{new Date(selectedOrder.updated_at).toLocaleDateString('fr-FR')}</p>
                </div>
              </div>

            </div>
          </div>
        </>
      )}

    </main>
  );
}