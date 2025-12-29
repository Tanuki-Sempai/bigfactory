'use client';
import { useState } from 'react';

type Props = {
  categories: string[];
  onFilter: (category: string) => void;
};

export default function BlogFilters({ categories, onFilter }: Props) {
  const [selected, setSelected] = useState('all');

  const handleChange = (cat: string) => {
    setSelected(cat);
    onFilter(cat);
  };

  return (
    <div className="flex flex-wrap gap-2 mb-6">
      <button
        className={`px-4 py-2 rounded-full text-sm font-medium ${
          selected === 'all' ? 'bg-cyan-400 text-black' : 'bg-white/10 text-white'
        }`}
        onClick={() => handleChange('all')}
      >
        Toutes
      </button>
      {categories.map(cat => (
        <button
          key={cat}
          className={`px-4 py-2 rounded-full text-sm font-medium ${
            selected === cat ? 'bg-cyan-400 text-black' : 'bg-white/10 text-white'
          }`}
          onClick={() => handleChange(cat)}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
