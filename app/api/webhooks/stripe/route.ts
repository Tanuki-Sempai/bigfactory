import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-11-17.clover',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

// Utiliser le service role pour bypass RLS
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get('stripe-signature')!;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err: any) {
    console.error('❌ Webhook signature verification failed:', err.message);
    return NextResponse.json({ error: 'Webhook signature verification failed' }, { status: 400 });
  }

  // Gérer l'événement checkout.session.completed
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;

    console.log('✅ Checkout session completed:', session.id);

    try {
      // Récupérer les line items de la session
      const lineItems = await stripe.checkout.sessions.listLineItems(session.id, {
        expand: ['data.price.product'],
      });

      // Préparer les items de la commande
      const orderItems = lineItems.data.map((item) => {
        const product = item.price?.product as Stripe.Product;
        const productId = product.metadata.product_id ? parseInt(product.metadata.product_id) : null;
        
        console.log('📦 Product:', product.name, 'ID:', productId);
        
        return {
          product_id: productId,
          product_name: product.name,
          quantity: item.quantity || 1,
          unit_price: (item.price?.unit_amount || 0) / 100, // Convertir centimes en euros
        };
      });

      // Générer un numéro de commande unique
      const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

      console.log('👤 User ID from metadata:', session.metadata?.userId);
      console.log('📧 Email:', session.customer_details?.email);
      console.log('📦 Shipping:', session.shipping_cost);
      console.log('📍 Customer details:', session.customer_details);

      // Créer la commande dans la BDD
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: session.metadata?.userId && session.metadata.userId !== 'guest' ? session.metadata.userId : null,
          order_number: orderNumber,
          customer_email: session.customer_details?.email,
          total_amount: (session.amount_total || 0) / 100,
          status: 'paid',
          stripe_session_id: session.id,
          stripe_payment_intent: session.payment_intent as string || null,
          shipping_name: session.customer_details?.name || session.customer_details?.email?.split('@')[0] || null,
          shipping_address: session.customer_details?.address
            ? {
                line1: session.customer_details.address.line1,
                line2: session.customer_details.address.line2,
                city: session.customer_details.address.city,
                postal_code: session.customer_details.address.postal_code,
                state: session.customer_details.address.state,
                country: session.customer_details.address.country,
              }
            : null,
        })
        .select()
        .single();

      if (orderError) {
        console.error('❌ Error creating order:', orderError);
        return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
      }

      console.log('✅ Order created:', order.id, 'Order number:', orderNumber);

      // Créer les order_items
      const orderItemsWithOrderId = orderItems.map((item) => ({
        ...item,
        order_id: order.id,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItemsWithOrderId);

      if (itemsError) {
        console.error('❌ Error creating order items:', itemsError);
      } else {
        console.log('✅ Order items created');
      }

      // DÉCRÉMENTATION DU STOCK
      for (const item of orderItems) {
        if (item.product_id) {
          console.log(`🔄 Updating stock for product ID: ${item.product_id}`);
          
          const { data: product, error: fetchError } = await supabase
            .from('products')
            .select('stock_quantity, name')
            .eq('id', item.product_id)
            .single();

          if (fetchError) {
            console.error(`❌ Error fetching product ${item.product_id}:`, fetchError);
            continue;
          }

          if (product && product.stock_quantity !== null) {
            const newStock = Math.max(0, product.stock_quantity - item.quantity);
            
            const { error: updateError } = await supabase
              .from('products')
              .update({ 
                stock_quantity: newStock,
                updated_at: new Date().toISOString()
              })
              .eq('id', item.product_id);

            if (updateError) {
              console.error(`❌ Error updating stock for product ${item.product_id}:`, updateError);
            } else {
              console.log(`✅ Stock updated for "${product.name}" (ID: ${item.product_id}): ${product.stock_quantity} → ${newStock}`);
            }
          } else {
            console.warn(`⚠️ Product ${item.product_id} not found or has no stock_quantity`);
          }
        } else {
          console.warn(`⚠️ Order item has no product_id:`, item);
        }
      }

      return NextResponse.json({ received: true, orderId: order.id, orderNumber });
    } catch (err: any) {
      console.error('❌ Error processing webhook:', err);
      return NextResponse.json({ error: err.message }, { status: 500 });
    }
  }

  // Autres événements Stripe
  if (event.type === 'payment_intent.succeeded') {
    console.log('💳 Payment intent succeeded:', event.data.object.id);
  }

  return NextResponse.json({ received: true });
}