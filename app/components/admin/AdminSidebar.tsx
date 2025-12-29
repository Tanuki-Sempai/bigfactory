'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const nav = [
  { label: 'Dashboard', href: '/admin', icon: '📊' },
  { label: 'Commandes', href: '/admin/orders', icon: '🧾' },
  { label: 'Produits', href: '/admin/products', icon: '📦' },
  { label: 'Utilisateurs', href: '/admin/users', icon: '👥' },
  { label: 'Événements', href: '/admin/events', icon: '🎤' },
  { label: 'Blog', href: '/admin/blog', icon: '📝' },
  { label: 'Réglages', href: '/admin/settings', icon: '⚙️' },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 h-screen bg-black border-r border-white/10 flex flex-col">

      {/* Header sticky */}
      <div className="h-16 flex items-center px-6 border-b border-white/10
                      sticky top-0 bg-black z-10">
        <span className="text-lg font-bold text-white">
          BIG FACTORY
        </span>
      </div>

      {/* Nav scrollable */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {nav.map((item) => {
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition
                ${
                  active
                    ? 'bg-cyan-600 text-black font-semibold'
                    : 'text-white/70 hover:text-white hover:bg-white/10'
                }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer sticky */}
      <div className="px-6 py-4 text-xs text-white/40 border-t border-white/10
                      sticky bottom-0 bg-black">
        Admin • Big Factory
      </div>

    </aside>
  );
}
