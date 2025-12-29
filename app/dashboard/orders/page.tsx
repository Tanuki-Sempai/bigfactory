'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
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
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  total_amount: number;
  shipping_address?: any;
  shipping_name?: string;
  customer_email: string;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
};

const STATUS_COLORS = {
  pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  processing: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  shipped: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  delivered: 'bg-green-500/20 text-green-400 border-green-500/30',
  cancelled: 'bg-red-500/20 text-red-400 border-red-500/30'
};

const STATUS_LABELS = {
  pending: 'En attente',
  processing: 'En cours de traitement',
  shipped: 'Expédiée',
  delivered: 'Livrée',
  cancelled: 'Annulée'
};

const STATUS_STEPS = {
  pending: 1,
  processing: 2,
  shipped: 3,
  delivered: 4,
  cancelled: 0
};

export default function OrdersPage() {
  const router = useRouter();
  const supabase = createClient();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setOrders(data as Order[]);
      }

      setLoading(false);
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <main className="relative z-10 min-h-screen text-white pt-20 flex items-center justify-center">
        <div className="text-white/60">Chargement de vos commandes...</div>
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
              Mes achats
            </span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-bold mb-6 text-white">
            Historique de<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-500">
              commandes
            </span>
          </h1>
          
          <p className="text-xl text-white/60 mb-8">
            {orders.length} commande{orders.length > 1 ? 's' : ''}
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

          {/* Orders List */}
          {orders.length === 0 ? (
            <div className="bg-white/5 border border-white/10 rounded-lg p-16 text-center">
              <p className="text-white/60 mb-4 text-lg">Vous n'avez pas encore de commandes</p>
              <Link
                href="/shop"
                className="inline-block bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 text-white px-8 py-3 rounded-lg font-medium transition-all transform hover:scale-105"
              >
                Commencer vos achats →
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map(order => (
                <div key={order.id} className="bg-white/5 border border-white/10 hover:border-white/30 rounded-lg overflow-hidden transition-all duration-300 hover:bg-white/[0.08]">
                  
                  {/* Order Header - Compact */}
                  <div className="p-6">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-4">
                      <div>
                        <h2 className="text-lg md:text-xl font-bold">Commande #{order.order_number}</h2>
                        <p className="text-sm text-white/50 mt-1">
                          {new Date(order.created_at).toLocaleDateString('fr-FR', { 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`text-sm font-bold px-3 py-1.5 rounded-full border ${STATUS_COLORS[order.status]}`}>
                          {STATUS_LABELS[order.status]}
                        </span>
                        <p className="text-2xl font-bold text-cyan-400">{order.total_amount}€</p>
                      </div>
                    </div>

                    {/* Progress Bar Compact */}
                    {order.status !== 'cancelled' && (
                      <div className="mb-4">
                        <div className="flex items-center justify-between relative mb-3">
                          <div className="absolute top-2 left-0 right-0 h-0.5 bg-white/10 z-0"></div>
                          <div
                            className="absolute top-2 left-0 h-0.5 bg-cyan-500 z-0 transition-all duration-500"
                            style={{ width: `${STATUS_STEPS[order.status] * 25}%` }}
                          ></div>
                          
                          {[
                            { step: 1, label: 'Cmd' },
                            { step: 2, label: 'Trait' },
                            { step: 3, label: 'Exp' },
                            { step: 4, label: 'Liv' }
                          ].map(({ step, label }) => (
                            <div key={step} className="relative z-10 flex flex-col items-center">
                              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                                STATUS_STEPS[order.status] >= step 
                                  ? 'bg-cyan-500 text-white' 
                                  : 'bg-white/20 text-white/40'
                              }`}>
                                {STATUS_STEPS[order.status] >= step ? '✓' : ''}
                              </div>
                              <p className="text-xs text-white/50 mt-1">{label}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Quick Info + Action */}
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pt-4 border-t border-white/10">
                      <div className="text-sm text-white/60">
                        <p>📧 {order.customer_email}</p>
                        {order.shipping_name && <p className="mt-1">📍 {order.shipping_name}</p>}
                      </div>
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-2 rounded-lg text-sm font-medium transition-all transform hover:scale-105 whitespace-nowrap"
                      >
                        Voir détails →
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Details Sidebar */}
      {selectedOrder && (
        <>
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity"
            onClick={() => setSelectedOrder(null)}
          />
          <div className="fixed inset-y-0 right-0 w-full md:w-[500px] bg-black border-l border-white/10 z-50 overflow-y-auto pt-20">
            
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
                  <p className="text-2xl font-bold text-cyan-400">{selectedOrder.total_amount}€</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-2">Statut</p>
                  <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full border ${STATUS_COLORS[selectedOrder.status]}`}>
                    {STATUS_LABELS[selectedOrder.status]}
                  </span>
                </div>
              </div>

              {/* Timeline */}
              {selectedOrder.status !== 'cancelled' && (
                <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-4">État</p>
                  <div className="flex items-center justify-between relative">
                    <div className="absolute top-5 left-0 right-0 h-0.5 bg-white/10 z-0"></div>
                    <div
                      className="absolute top-5 left-0 h-0.5 bg-cyan-500 z-0 transition-all duration-500"
                      style={{ width: `${STATUS_STEPS[selectedOrder.status] * 25}%` }}
                    ></div>
                    
                    {[
                      { step: 1, label: 'Commandée' },
                      { step: 2, label: 'Traitée' },
                      { step: 3, label: 'Expédiée' },
                      { step: 4, label: 'Livrée' }
                    ].map(({ step, label }) => (
                      <div key={step} className="relative z-10 flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                          STATUS_STEPS[selectedOrder.status] >= step 
                            ? 'bg-cyan-500 text-white' 
                            : 'bg-white/20 text-white/40'
                        }`}>
                          {STATUS_STEPS[selectedOrder.status] >= step ? '✓' : ''}
                        </div>
                        <p className="text-xs text-white/60 mt-2 text-center whitespace-nowrap">{label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Items */}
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

              {/* Contact Info */}
              <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-3">Contact</p>
                <p className="text-sm text-white/80">{selectedOrder.customer_email}</p>
              </div>

              {/* Shipping Address */}
              {selectedOrder.shipping_address && (
                <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-3">📍 Adresse de livraison</p>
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