'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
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
  user_id: string | null;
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

export default function OrderDetailPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = typeof params?.id === 'string' ? params.id : (params?.id as any)?.[0];
  
  const { isAdmin, loading: adminLoading } = useAdmin();
  const supabase = createClient();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!adminLoading && !isAdmin) {
      router.push('/dashboard');
      return;
    }

    if (!orderId) {
      router.push('/admin/orders');
      return;
    }

    fetchOrder();
  }, [isAdmin, adminLoading, orderId, router]);

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('id', orderId)
        .single();

      if (error || !data) {
        router.push('/admin/orders');
        return;
      }

      setOrder(data as Order);
    } catch (err) {
      console.error('Erreur:', err);
      router.push('/admin/orders');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (newStatus: string) => {
    if (!order) return;
    
    setUpdating(true);
    try {
      const { error } = await supabase
        .from('orders')
        .update({
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', order.id);

      if (!error) {
        setOrder({ ...order, status: newStatus as Order['status'] });
      }
    } catch (err) {
      console.error('Erreur:', err);
    } finally {
      setUpdating(false);
    }
  };

  if (adminLoading || loading) {
    return (
      <main className="relative z-10 min-h-screen text-white pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/60 text-sm">Chargement...</p>
        </div>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="relative z-10 min-h-screen text-white pt-20">
        <section className="container mx-auto px-6 py-20 text-center">
          <p className="text-white/60 mb-4">Commande non trouvée</p>
          <Link href="/admin/orders" className="text-cyan-400 hover:text-cyan-300">
            ← Retour aux commandes
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="relative z-10 min-h-screen text-white pt-20">
      
      {/* Header */}
      <section className="container mx-auto px-4 md:px-6 py-8 md:py-12 border-b border-white/10">
        <div className="max-w-5xl mx-auto">
          <Link
            href="/admin/orders"
            className="inline-flex items-center text-cyan-400 hover:text-cyan-300 font-medium mb-6 transition-colors group"
          >
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            <span className="ml-2">Retour aux commandes</span>
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-2">Commande</p>
              <h1 className="text-3xl md:text-4xl font-bold">#{order.order_number}</h1>
            </div>
            <span className={`inline-block text-sm font-bold px-4 py-2 rounded-full border w-fit ${STATUS_COLORS[order.status]}`}>
              {STATUS_LABELS[order.status]}
            </span>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="container mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6 md:space-y-8">
            
            {/* Articles */}
            {order.order_items && order.order_items.length > 0 && (
              <div className="bg-white/5 border border-white/10 rounded-lg p-4 md:p-6">
                <h2 className="text-lg font-bold mb-4">Articles ({order.order_items.length})</h2>
                <div className="space-y-3 md:space-y-4">
                  {order.order_items.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-3 md:p-4 bg-white/5 rounded-lg border border-white/10">
                      <div className="flex-1">
                        <p className="font-medium text-sm md:text-base">{item.product_name}</p>
                        <p className="text-xs md:text-sm text-white/50 mt-1">Quantité: {item.quantity}</p>
                      </div>
                      <div className="text-right ml-4 flex-shrink-0">
                        <p className="text-xs text-white/50 mb-1">{Number(item.unit_price).toFixed(2)}€ x {item.quantity}</p>
                        <p className="font-bold text-cyan-400">{(Number(item.unit_price) * item.quantity).toFixed(2)}€</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Client Info */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-4 md:p-6">
              <h2 className="text-lg font-bold mb-4">📧 Contact</h2>
              <p className="text-white/80 break-all">{order.customer_email}</p>
            </div>

            {/* Shipping Address */}
            {order.shipping_address && (
              <div className="bg-white/5 border border-white/10 rounded-lg p-4 md:p-6">
                <h2 className="text-lg font-bold mb-4">📦 Adresse de livraison</h2>
                <div className="text-white/80 space-y-1 text-sm">
                  {order.shipping_name && <p className="font-medium">{order.shipping_name}</p>}
                  {typeof order.shipping_address === 'object' && (
                    <>
                      <p>{order.shipping_address.line1}</p>
                      {order.shipping_address.line2 && <p>{order.shipping_address.line2}</p>}
                      <p>{order.shipping_address.postal_code} {order.shipping_address.city}</p>
                      <p>{order.shipping_address.country}</p>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Billing Address */}
            {order.billing_address && (
              <div className="bg-white/5 border border-white/10 rounded-lg p-4 md:p-6">
                <h2 className="text-lg font-bold mb-4">💳 Adresse de facturation</h2>
                <div className="text-white/80 space-y-1 text-sm">
                  {typeof order.billing_address === 'object' && (
                    <>
                      <p className="font-medium">{order.billing_address.firstName} {order.billing_address.lastName}</p>
                      <p>{order.billing_address.street}</p>
                      <p>{order.billing_address.postal_code} {order.billing_address.city}</p>
                      <p>{order.billing_address.country}</p>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Tracking */}
            {order.tracking_number && (
              <div className="bg-white/5 border border-white/10 rounded-lg p-4 md:p-6">
                <h2 className="text-lg font-bold mb-4">Numéro de suivi</h2>
                <p className="font-mono text-cyan-400">{order.tracking_number}</p>
              </div>
            )}

          </div>

          {/* Sidebar */}
          <div className="space-y-6 md:space-y-8">
            
            {/* Montant Total */}
            <div className="bg-gradient-to-br from-cyan-600/20 to-blue-600/20 border border-cyan-500/30 rounded-lg p-4 md:p-6">
              <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-3">Montant total</p>
              <p className="text-3xl md:text-4xl font-bold text-cyan-400">{order.total_amount.toFixed(2)}€</p>
            </div>

            {/* Status Update */}
            {order.status !== 'cancelled' && order.status !== 'delivered' && (
              <div className="bg-white/5 border border-white/10 rounded-lg p-4 md:p-6">
                <h3 className="text-sm font-bold uppercase tracking-wider mb-4">Mettre à jour le statut</h3>
                <div className="space-y-2">
                  {(['processing', 'shipped', 'delivered'] as const).map(status => (
                    <button
                      key={status}
                      onClick={() => updateStatus(status)}
                      disabled={updating}
                      className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
                    >
                      {STATUS_LABELS[status]}
                    </button>
                  ))}
                  <button
                    onClick={() => updateStatus('cancelled')}
                    disabled={updating}
                    className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            )}

            {/* Dates */}
            <div className="bg-white/5 border border-white/10 rounded-lg p-4 md:p-6 space-y-4">
              <div>
                <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-2">Commandée</p>
                <p className="text-sm text-white/80">{new Date(order.created_at).toLocaleDateString('fr-FR')}</p>
              </div>
              <div>
                <p className="text-xs text-white/50 uppercase tracking-wider font-bold mb-2">Mise à jour</p>
                <p className="text-sm text-white/80">{new Date(order.updated_at).toLocaleDateString('fr-FR')}</p>
              </div>
            </div>

          </div>

        </div>
      </section>

    </main>
  );
}