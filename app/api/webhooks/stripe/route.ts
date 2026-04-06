import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import Stripe from 'stripe';
import { Resend } from 'resend';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-11-17.clover',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;
const resend = new Resend(process.env.RESEND_API_KEY!);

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

// ─── Envoi email produit digital ───────────────────────────────────────────
async function sendDigitalProductEmail(
  customerEmail: string,
  customerName: string,
  orderNumber: string,
  digitalItems: Array<{ name: string; fileUrl: string }>
) {
  const itemsHtml = digitalItems
    .map(
      (item) => `
      <tr>
        <td style="padding: 12px; border-bottom: 1px solid #222;">
          <strong style="color: #fff;">${item.name}</strong>
        </td>
        <td style="padding: 12px; border-bottom: 1px solid #222; text-align: right;">
          <a href="${item.fileUrl}" 
             style="background: #06b6d4; color: #000; padding: 8px 16px; border-radius: 4px; text-decoration: none; font-weight: bold;">
            Télécharger
          </a>
        </td>
      </tr>`
    )
    .join('');

  await resend.emails.send({
    from: 'Big Factory <noreply@bigfactory.com>',
    to: customerEmail,
    subject: `🎵 Tes fichiers sont prêts — Commande ${orderNumber}`,
    html: `
      <!DOCTYPE html>
      <html>
        <body style="background: #000; color: #fff; font-family: Arial, sans-serif; margin: 0; padding: 0;">
          <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
            
            <!-- Header -->
            <div style="text-align: center; margin-bottom: 40px;">
              <h1 style="font-size: 28px; margin: 0; letter-spacing: 4px;">BIG FACTORY</h1>
              <p style="color: #06b6d4; margin: 8px 0 0 0; letter-spacing: 2px; font-size: 12px;">RECORDS</p>
            </div>

            <!-- Message -->
            <div style="background: #111; border: 1px solid #222; border-radius: 8px; padding: 32px; margin-bottom: 24px;">
              <h2 style="margin: 0 0 16px 0;">Merci ${customerName} ! 🎶</h2>
              <p style="color: #aaa; line-height: 1.6; margin: 0;">
                Ton paiement a bien été reçu pour la commande <strong style="color: #fff;">${orderNumber}</strong>.<br>
                Clique sur les boutons ci-dessous pour télécharger tes fichiers.
              </p>
            </div>

            <!-- Fichiers -->
            <div style="background: #111; border: 1px solid #222; border-radius: 8px; padding: 24px; margin-bottom: 24px;">
              <h3 style="margin: 0 0 16px 0; color: #06b6d4;">📁 Tes fichiers</h3>
              <table style="width: 100%; border-collapse: collapse;">
                ${itemsHtml}
              </table>
            </div>

            <!-- Note -->
            <div style="background: #0f172a; border: 1px solid #1e293b; border-radius: 8px; padding: 16px; margin-bottom: 32px;">
              <p style="color: #64748b; font-size: 13px; margin: 0; line-height: 1.6;">
                ⚠️ Ces liens sont personnels et ne doivent pas être partagés.<br>
                En cas de problème, contacte-nous à <a href="mailto:contact@bigfactory.com" style="color: #06b6d4;">contact@bigfactory.com</a>
              </p>
            </div>

            <!-- Footer -->
            <div style="text-align: center; color: #333; font-size: 12px;">
              <p>© Big Factory Records — Paris, France</p>
            </div>

          </div>
        </body>
      </html>
    `,
  });

  console.log(`✅ Email digital envoyé à ${customerEmail}`);
}

// ─── Envoi email confirmation commande physique ─────────────────────────────
async function sendOrderConfirmationEmail(
  customerEmail: string,
  customerName: string,
  orderNumber: string,
  totalAmount: number,
  items: Array<{ name: string; quantity: number; unitPrice: number }>
) {
  const itemsHtml = items
    .map(
      (item) => `
      <tr>
        <td style="padding: 10px 12px; border-bottom: 1px solid #222; color: #fff;">${item.name}</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #222; color: #aaa; text-align: center;">x${item.quantity}</td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #222; color: #fff; text-align: right;">${(item.unitPrice * item.quantity).toFixed(2)} €</td>
      </tr>`
    )
    .join('');

  await resend.emails.send({
    from: 'Big Factory <noreply@bigfactory.com>',
    to: customerEmail,
    subject: `✅ Commande confirmée — ${orderNumber}`,
    html: `
      <!DOCTYPE html>
      <html>
        <body style="background: #000; color: #fff; font-family: Arial, sans-serif; margin: 0; padding: 0;">
          <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">

            <!-- Header -->
            <div style="text-align: center; margin-bottom: 40px;">
              <h1 style="font-size: 28px; margin: 0; letter-spacing: 4px;">BIG FACTORY</h1>
            </div>

            <!-- Message -->
            <div style="background: #111; border: 1px solid #222; border-radius: 8px; padding: 32px; margin-bottom: 24px;">
              <h2 style="margin: 0 0 16px 0;">Commande confirmée ! ✅</h2>
              <p style="color: #aaa; line-height: 1.6; margin: 0;">
                Bonjour ${customerName},<br><br>
                Nous avons bien reçu ta commande <strong style="color: #fff;">${orderNumber}</strong>. 
                Elle sera traitée dans les plus brefs délais.
              </p>
            </div>

            <!-- Récapitulatif -->
            <div style="background: #111; border: 1px solid #222; border-radius: 8px; padding: 24px; margin-bottom: 24px;">
              <h3 style="margin: 0 0 16px 0; color: #06b6d4;">🛍️ Récapitulatif</h3>
              <table style="width: 100%; border-collapse: collapse;">
                ${itemsHtml}
                <tr>
                  <td colspan="2" style="padding: 12px; font-weight: bold; color: #06b6d4;">Total</td>
                  <td style="padding: 12px; font-weight: bold; color: #06b6d4; text-align: right;">${totalAmount.toFixed(2)} €</td>
                </tr>
              </table>
            </div>

            <!-- Footer -->
            <div style="text-align: center; color: #333; font-size: 12px;">
              <p>Des questions ? <a href="mailto:contact@bigfactory.com" style="color: #06b6d4;">contact@bigfactory.com</a></p>
              <p>© Big Factory — Bruxelles / Paris</p>
            </div>

          </div>
        </body>
      </html>
    `,
  });

  console.log(`✅ Email confirmation envoyé à ${customerEmail}`);
}

// ─── Webhook Handler ────────────────────────────────────────────────────────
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

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    console.log('✅ Checkout session completed:', session.id);

    try {
      // Récupérer les line items avec les produits Stripe
      const lineItems = await stripe.checkout.sessions.listLineItems(session.id, {
        expand: ['data.price.product'],
      });

      // Préparer les items de commande
      const orderItems = lineItems.data.map((item) => {
        const product = item.price?.product as Stripe.Product;
        const productId = product.metadata.product_id ? parseInt(product.metadata.product_id) : null;
        return {
          product_id: productId,
          product_name: product.name,
          quantity: item.quantity || 1,
          unit_price: (item.price?.unit_amount || 0) / 100,
        };
      });

      // Générer un numéro de commande unique
      const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      const customerEmail = session.customer_details?.email || '';
      const customerName = session.customer_details?.name || customerEmail.split('@')[0] || 'Client';

      // Créer la commande en DB
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: session.metadata?.userId && session.metadata.userId !== 'guest' ? session.metadata.userId : null,
          order_number: orderNumber,
          customer_email: customerEmail,
          total_amount: (session.amount_total || 0) / 100,
          status: 'paid',
          stripe_session_id: session.id,
          stripe_payment_intent: (session.payment_intent as string) || null,
          shipping_name: customerName,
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

      console.log('✅ Order created:', order.id, orderNumber);

      // Créer les order_items
      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems.map((item) => ({ ...item, order_id: order.id })));

      if (itemsError) {
        console.error('❌ Error creating order items:', itemsError);
      }

      // ─── Décrémentation stock + détection produits digitaux ───────────────
      const digitalItems: Array<{ name: string; fileUrl: string }> = [];
      const physicalItems: Array<{ name: string; quantity: number; unitPrice: number }> = [];

      for (const item of orderItems) {
        if (item.product_id) {
          const { data: product } = await supabase
            .from('products')
            .select('name, stock_quantity, is_digital, digital_file_url')
            .eq('id', item.product_id)
            .single();

          if (product) {
            // Produit digital → pas de stock à décrémenter
            if (product.is_digital && product.digital_file_url) {
              console.log(`🎵 Produit digital détecté: ${product.name}`);
              digitalItems.push({
                name: product.name,
                fileUrl: product.digital_file_url,
              });
            } else {
              // Produit physique → décrémenter le stock
              physicalItems.push({
                name: item.product_name,
                quantity: item.quantity,
                unitPrice: item.unit_price,
              });

              if (product.stock_quantity !== null) {
                const newStock = Math.max(0, product.stock_quantity - item.quantity);
                await supabase
                  .from('products')
                  .update({ stock_quantity: newStock, updated_at: new Date().toISOString() })
                  .eq('id', item.product_id);
                console.log(`✅ Stock mis à jour: ${product.name} → ${newStock}`);
              }
            }
          }
        }
      }

      // ─── Envoi des emails ─────────────────────────────────────────────────
      if (digitalItems.length > 0) {
        // Email avec liens de téléchargement pour produits digitaux
        await sendDigitalProductEmail(customerEmail, customerName, orderNumber, digitalItems);
      }

      if (physicalItems.length > 0) {
        // Email de confirmation pour produits physiques
        await sendOrderConfirmationEmail(
          customerEmail,
          customerName,
          orderNumber,
          (session.amount_total || 0) / 100,
          physicalItems
        );
      }

      // Commande mixte (digital + physique) → les 2 emails sont envoyés séparément

      return NextResponse.json({ received: true, orderId: order.id, orderNumber });
    } catch (err: any) {
      console.error('❌ Error processing webhook:', err);
      return NextResponse.json({ error: err.message }, { status: 500 });
    }
  }

  if (event.type === 'payment_intent.succeeded') {
    console.log('💳 Payment intent succeeded:', event.data.object.id);
  }

  return NextResponse.json({ received: true });
}