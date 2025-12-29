'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { FaInstagram, FaFacebookF, FaYoutube, FaTiktok } from 'react-icons/fa';

type Section = 'corp' | 'records' | 'shop' | null;

export default function Home() {
  const [hoveredSection, setHoveredSection] = useState<Section>(null);
  const [iconsHover, setIconsHover] = useState<Section | null>(null);

  const SOCIALS: Record<Section, { icon: any; link: string; color: string }[]> = {
    corp: [
      { icon: FaInstagram, link: 'https://www.instagram.com/big.factory.corp/', color: 'text-pink-500' },
      { icon: FaFacebookF, link: 'https://www.facebook.com/BigFactoryCorp', color: 'text-blue-600' },
      { icon: FaTiktok, link: 'https://www.tiktok.com/@bigfactorycorp', color: 'text-black' },
    ],
    records: [
      { icon: FaInstagram, link: 'https://www.instagram.com/big_factory_records/', color: 'text-pink-500' },
      { icon: FaFacebookF, link: 'https://www.facebook.com/BigFactoryRecords', color: 'text-blue-600' },
      { icon: FaYoutube, link: 'https://www.youtube.com/@BigFactoryRecords', color: 'text-red-500' },
    ],
    shop: [
      { icon: FaInstagram, link: 'https://www.instagram.com/bigfactorycustom/', color: 'text-pink-500' },
      { icon: FaFacebookF, link: 'https://www.facebook.com/bigfactorycustom/', color: 'text-blue-600' },
    ],
  };

  const BACKGROUNDS: Record<Section, string> = {
    corp: '/images/corp-background.png',
    records: '/images/records-background.png',
    shop: '/images/DSC_4002.jpg',
  };

  const LOGOS: Record<Section, string> = {
    corp: '/images/corp-logo.png',
    records: '/images/records-logo.png',
    shop: '/images/bfc-shop.png',
  };

  const NAMES: Record<Section, { title: string; subtitle: string }> = {
    corp: { title: 'BIG FACTORY CORP', subtitle: 'Développement • Events • Accompagnement' },
    records: { title: 'BIG FACTORY RECORDS', subtitle: 'Production • Artistes • Placement' },
    shop: { title: 'BIG FACTORY CUSTOM', subtitle: 'Merch • Drops • Exclusifs' },
  };

  const isHovered = (section: Section) =>
    hoveredSection === section || iconsHover === section;

  return (
    <main className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center overflow-hidden relative">

      {/* Background dynamique */}
      {hoveredSection && (
        <div className="absolute inset-0 animate-fadeIn">
          <Image
            src={BACKGROUNDS[hoveredSection]}
            alt={NAMES[hoveredSection].title}
            fill
            className="object-cover opacity-60"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-cyan-900/30 to-black/80" />
        </div>
      )}

      {/* 🔧 padding vertical mobile augmenté */}
      <div className="relative z-10 flex flex-col md:flex-row gap-16 md:gap-24 items-center justify-center px-8 py-28 md:py-0">

        {(Object.keys(NAMES) as Section[]).map((section, idx) => (
          <div key={section} className="group relative flex flex-col items-center">

            {/* LOGO */}
            <Link
              href={`/${section}`}
              onMouseEnter={() => setHoveredSection(section)}
              onMouseLeave={() => setHoveredSection(null)}
              className="relative"
            >
              <div
                className={`transition-transform duration-500 ease-out
                  ${isHovered(section) ? 'scale-130' : 'scale-100'}
                  ${hoveredSection && hoveredSection !== section ? 'opacity-50 scale-90' : 'opacity-100'}`}
              >
                <div className="relative w-64 h-64 md:w-80 md:h-80">
                  <Image
                    src={LOGOS[section]}
                    alt={NAMES[section].title}
                    fill
                    className="object-contain drop-shadow-2xl"
                    priority
                  />
                </div>
              </div>
            </Link>

            {/* RÉSEAUX SOCIAUX */}
            <div
              onMouseEnter={() => setIconsHover(section)}
              onMouseLeave={() => setIconsHover(null)}
              className={`flex gap-4 justify-center mt-6 transition-all duration-300
                ${isHovered(section) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}
            >
              {SOCIALS[section].map((s, i) => {
                const Icon = s.icon;
                return (
                  <a key={i} href={s.link} target="_blank" rel="noopener noreferrer">
                    <Icon className={`text-white/80 hover:${s.color} transition text-2xl`} />
                  </a>
                );
              })}
            </div>

            {/* 🔧 TITRE + DESCRIPTION cliquables + plus bas */}
            <Link
              href={`/${section}`}
              onMouseEnter={() => setHoveredSection(section)}
              onMouseLeave={() => setHoveredSection(null)}
              className={`mt-10 text-center transition-all duration-300
                ${isHovered(section) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
            >
              <p className="text-amber-100 text-xl md:text-2xl font-bold tracking-wider">
                {NAMES[section].title}
              </p>
              <p className="text-cyan-400 text-sm mt-2 font-medium">
                {NAMES[section].subtitle}
              </p>
            </Link>

            {/* Ligne desktop */}
            {idx < Object.keys(NAMES).length - 1 && (
              <div className="hidden md:block w-px h-64 bg-gradient-to-b from-transparent via-gray-700 to-transparent absolute right-[-120%] top-0" />
            )}
          </div>
        ))}
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-gray-600 text-sm">
        Choose your way...
      </div>

      <style jsx global>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-in;
        }
      `}</style>
    </main>
  );
}
