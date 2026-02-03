'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';
import { FaInstagram, FaFacebookF, FaYoutube, FaTiktok, FaSoundcloud } from 'react-icons/fa';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function Footer() {
  const [email, setEmail] = useState('');
  const [prenom, setPrenom] = useState('');
  const [message, setMessage] = useState('');

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    // Insert into Supabase
    const { error } = await supabase
      .from('newsletter_sub')
      .insert([{ email, prenom }]);

    if (error) {
      console.error(error);
      setMessage("Erreur lors de l'inscription.");
      return;
    }

    // Send welcome email via Resend
    try {
      await fetch('/api/send-welcome-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, prenom }),
      });
      setMessage("Merci pour votre inscription ! Un email de bienvenue vous a ete envoye.");
      setEmail('');
      setPrenom('');
    } catch (err) {
      console.error(err);
      setMessage("Inscription reussie, mais impossible d'envoyer l'email.");
    }
  };

  return (
    <footer className="bg-black text-white border-t border-white/10">
      <div className="container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          {/* About */}
          <div>
            <h3 className="font-bold text-lg mb-4">Big Factory</h3>
            <p className="text-white/60 text-sm leading-relaxed">
              Creation, evenementiel et production musicale. Donnons vie a vos projets artistiques.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold text-lg mb-4">Liens rapides</h3>
            <ul className="space-y-2">
              <li><Link href="/corp" className="text-white/60 hover:text-cyan-400 transition-colors text-sm">Big Factory Corp</Link></li>
              <li><Link href="/records" className="text-white/60 hover:text-cyan-400 transition-colors text-sm">Big Factory Records</Link></li>
              <li><Link href="/shop" className="text-white/60 hover:text-cyan-400 transition-colors text-sm">Shop</Link></li>
              <li><Link href="/blog" className="text-white/60 hover:text-cyan-400 transition-colors text-sm">Blog</Link></li>
              <li><Link href="/events" className="text-white/60 hover:text-cyan-400 transition-colors text-sm">Evenements</Link></li>
              <li><Link href="/collaborations" className="text-white/60 hover:text-cyan-400 transition-colors text-sm">Collaborations</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-bold text-lg mb-4">Legal</h3>
            <ul className="space-y-2">
              <li><Link href="/legal/privacy" className="text-white/60 hover:text-cyan-400 transition-colors text-sm">Confidentialite</Link></li>
              <li><Link href="/legal/terms" className="text-white/60 hover:text-cyan-400 transition-colors text-sm">CGV</Link></li>
              <li><Link href="/legal/mentions" className="text-white/60 hover:text-cyan-400 transition-colors text-sm">Mentions legales</Link></li>
              <li><Link href="/contact" className="text-white/60 hover:text-cyan-400 transition-colors text-sm">Contact</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="font-bold text-lg mb-4">Newsletter</h3>
            <p className="text-white/60 text-sm mb-4">Restez informe de nos actualites</p>
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col gap-2">
              <input
                type="text"
                value={prenom}
                onChange={(e) => setPrenom(e.target.value)}
                placeholder="Prenom"
                required
                className="bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-400 transition-colors"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="votre@email.com"
                required
                className="bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-400 transition-colors"
              />
              <button
                type="submit"
                className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                S'inscrire
              </button>
            </form>
            {message && <p className="mt-2 text-sm text-green-400">{message}</p>}
          </div>
        </div>

        {/* Social Media */}
        <div className="border-t border-white/10 pt-8 mb-8 flex justify-center gap-6">
          <a href="https://www.instagram.com/big_factory_records/" target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-pink-500 transition text-xl"><FaInstagram /></a>
          <a href="https://www.facebook.com/bigfactoryrecords" target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-blue-500 transition text-xl"><FaFacebookF /></a>
          <a href="https://www.youtube.com/@bigfactoryrecords" target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-red-500 transition text-xl"><FaYoutube /></a>
          <a href="https://www.tiktok.com/@bigfactorycorp" target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-black transition text-xl"><FaTiktok /></a>
        </div>

        {/* Bottom */}
        <div className="text-center text-white/40 text-sm">
          <p>&copy; {new Date().getFullYear()} Made by Tanuki Sempai | Big Factory. Tous droits reserves.</p>
        </div>
      </div>
    </footer>
  );
}