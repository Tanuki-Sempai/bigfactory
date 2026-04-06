'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { FaInstagram, FaFacebookF, FaYoutube, FaTiktok } from 'react-icons/fa';

type Section = 'corp' | 'records' | 'shop' | null;

export default function Home() {
  const [hoveredSection, setHoveredSection] = useState<Section>(null);
  const [iconsHover, setIconsHover] = useState<Section | null>(null);

  const SOCIALS: Record<string, { icon: any; link: string; color: string }[]> = {
    corp: [
      { icon: FaInstagram, link: 'https://www.instagram.com/big.factory.corp/', color: 'hover:text-pink-500' },
      { icon: FaFacebookF, link: 'https://www.facebook.com/BigFactoryCorp', color: 'hover:text-blue-600' },
      { icon: FaTiktok, link: 'https://www.tiktok.com/@bigfactorycorp', color: 'hover:text-black' },
    ],
    records: [
      { icon: FaInstagram, link: 'https://www.instagram.com/big_factory_records/', color: 'hover:text-pink-500' },
      { icon: FaFacebookF, link: 'https://www.facebook.com/BigFactoryRecords', color: 'hover:text-blue-600' },
      { icon: FaYoutube, link: 'https://www.youtube.com/@BigFactoryRecords', color: 'hover:text-red-500' },
    ],
    shop: [
      { icon: FaInstagram, link: 'https://www.instagram.com/bigfactorycustom/', color: 'hover:text-pink-500' },
      { icon: FaFacebookF, link: 'https://www.facebook.com/bigfactorycustom/', color: 'hover:text-blue-600' },
    ],
  };

  const BACKGROUNDS: Record<string, string> = {
    corp: 'https://res.cloudinary.com/ddwuwyrmw/image/upload/q_auto/f_auto/v1775491487/corp-background_ritzup.png',
    records: 'https://res.cloudinary.com/ddwuwyrmw/image/upload/q_auto/f_auto/v1775491486/records-background_edtidk.png',
    shop: '/images/DSC_4002.jpg',
  };

  const LOGOS: Record<string, string> = {
    corp: 'https://res.cloudinary.com/ddwuwyrmw/image/upload/q_auto/f_auto/v1775491486/corp-logo_mc5ud7.png',
    records: 'https://res.cloudinary.com/ddwuwyrmw/image/upload/q_auto/f_auto/v1775491486/records-logo_q7akdo.png',
    shop: 'https://res.cloudinary.com/ddwuwyrmw/image/upload/q_auto/f_auto/v1775491486/bfc-shop_igmjhy.png',
  };

  const NAMES: Record<string, { title: string; subtitle: string }> = {
    corp: { title: 'BIG FACTORY CORP', subtitle: 'Developpement • Events • Accompagnement' },
    records: { title: 'BIG FACTORY RECORDS', subtitle: 'Production • Artistes • Placement' },
    shop: { title: 'BIG FACTORY CUSTOM', subtitle: 'Merch • Drops • Exclusifs' },
  };

  const isHovered = (section: Section) =>
    hoveredSection === section || iconsHover === section;

  const getHoverClasses = (section: Section) => {
    const base = 'mt-10 text-center transition-all duration-300';
    if (isHovered(section)) {
      return `${base} opacity-100 translate-y-0`;
    }
    return `${base} opacity-0 translate-y-4`;
  };

  const getTitleClasses = (section: Section) => {
    const base = 'text-amber-100 text-xl md:text-2xl font-bold tracking-wider transition-all duration-300';
    if (isHovered(section)) {
      return `${base} scale-105 text-cyan-400 drop-shadow-[0_0_15px_rgba(34,211,238,0.6)]`;
    }
    return `${base} scale-100`;
  };

  const getSubtitleClasses = (section: Section) => {
    const base = 'text-cyan-400 text-sm mt-2 font-medium transition-all duration-300';
    if (isHovered(section)) {
      return `${base} scale-105 drop-shadow-[0_0_10px_rgba(34,211,238,0.4)]`;
    }
    return `${base} scale-100`;
  };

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

      <div className="relative z-10 flex flex-col md:flex-row gap-16 md:gap-24 items-center justify-center px-8 py-12 md:py-0 min-h-[80vh] md:min-h-screen">

        {(['corp', 'records', 'shop'] as const).map((section, idx) => (
          <div key={section} className="group relative flex flex-col items-center">

            {/* LOGO */}
            <Link
              href={`/${section}`}
              onMouseEnter={() => setHoveredSection(section)}
              onMouseLeave={() => setHoveredSection(null)}
              className="relative"
            >
              <div
                className={`transition-transform duration-500 ease-out ${
                  isHovered(section) ? 'scale-130' : 'scale-100'
                } ${
                  hoveredSection && hoveredSection !== section ? 'opacity-50 scale-90' : 'opacity-100'
                }`}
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

            {/* RESEAUX SOCIAUX */}
            <div
              onMouseEnter={() => setIconsHover(section)}
              onMouseLeave={() => setIconsHover(null)}
              className={`flex gap-4 justify-center mt-6 transition-all duration-300 ${
                isHovered(section) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
              }`}
            >
              {SOCIALS[section].map((s, i) => {
                const Icon = s.icon;
                return (
                  <a key={i} href={s.link} target="_blank" rel="noopener noreferrer" className={`text-white/80 transition duration-300 text-2xl ${s.color}`}>
                    <Icon />
                  </a>
                );
              })}
            </div>

            {/* TITRE + DESCRIPTION */}
            <Link
              href={`/${section}`}
              onMouseEnter={() => setHoveredSection(section)}
              onMouseLeave={() => setHoveredSection(null)}
              className={getHoverClasses(section as Section)}
            >
              <p className={getTitleClasses(section as Section)}>
                {NAMES[section].title}
              </p>
              <p className={getSubtitleClasses(section as Section)}>
                {NAMES[section].subtitle}
              </p>
            </Link>

            {/* Ligne desktop */}
            {idx < 2 && (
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