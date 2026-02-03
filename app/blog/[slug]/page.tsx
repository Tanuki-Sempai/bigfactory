import { createClient } from '@/lib/supabase/client';
import Image from 'next/image';
import type { Metadata } from 'next';
import Link from 'next/link';

type ContentBlock = {
  id: string;
  type: 'text' | 'image' | 'link' | 'heading' | 'gallery';
  content: string;
  linkUrl?: string;
  galleryImages?: string[];
};

type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_image: string | null;
  category: string | null;
  status: 'draft' | 'published';
  content: ContentBlock[] | string;
  published_at: string;
};

interface Props { 
  params: Promise<{ slug: string }> 
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createClient();
  const { data } = await supabase
    .from<BlogPost>('blog_posts')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .single();
  
  if(!data) return { title:'Article inconnu', description:'' };
  return { 
    title: data.title, 
    description: data.excerpt || 'Article Big Factory' 
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const supabase = createClient();
  
  const { data } = await supabase
    .from<BlogPost>('blog_posts')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .single();

  if(!data) {
    const { data: allData } = await supabase
      .from<BlogPost>('blog_posts')
      .select('slug, status')
      .eq('slug', slug);
    
    console.log('Article recherché:', slug);
    console.log('Articles trouvés:', allData);
    
    return (
      <main className="relative z-10 min-h-screen bg-black text-white pt-20">
        <div className="container mx-auto px-6 py-20 text-center max-w-3xl">
          <h1 className="text-4xl font-bold mb-6">Article introuvable</h1>
          <p className="text-white/50 mb-12 text-lg">L'article que vous recherchez n'existe pas ou a été supprimé.</p>
          <Link 
            href="/blog"
            className="inline-flex items-center bg-cyan-600 hover:bg-cyan-700 text-white px-8 py-3 rounded-lg font-medium transition-colors"
          >
            ← Retour au blog
          </Link>
        </div>
      </main>
    );
  }

  const content = typeof data.content === 'string' 
    ? JSON.parse(data.content) 
    : data.content;

  return (
    <main className="relative z-10 min-h-screen bg-black text-white">
      <article className="container mx-auto px-6 py-20 max-w-3xl">
        
        {/* BACK LINK */}
        <Link 
          href="/blog"
          className="inline-flex items-center text-cyan-400 hover:text-cyan-300 font-medium mb-12 transition-colors group"
        >
          <span className="group-hover:-translate-x-1 transition-transform">←</span>
          <span className="ml-2">Retour au blog</span>
        </Link>

        {/* HEADER */}
        <header className="mb-16">
          
          {/* CATEGORY & DATE */}
          <div className="flex flex-wrap items-center gap-4 mb-6">
            {data.category && (
              <span className="inline-block bg-cyan-600/15 border border-cyan-500/30 text-cyan-400 text-xs font-semibold px-4 py-1.5 rounded-full">
                {data.category}
              </span>
            )}
            <span className="text-white/40 text-sm font-light">
              {new Date(data.published_at).toLocaleDateString('fr-FR', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </span>
            <span className="text-white/30 text-sm">•</span>
            <span className="text-white/40 text-sm font-light">
              ~{Math.ceil(JSON.stringify(content).length / 500)} min de lecture
            </span>
          </div>

          {/* TITLE */}
          <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-8 tracking-tight">
            {data.title}
          </h1>

          {/* EXCERPT */}
          {data.excerpt && (
            <p className="text-xl text-white/70 font-light leading-relaxed border-l-4 border-cyan-500/50 pl-6">
              {data.excerpt}
            </p>
          )}
        </header>

        {/* COVER IMAGE */}
        {data.cover_image && (
          <div className="w-full h-96 md:h-[500px] relative rounded-xl overflow-hidden border border-white/10 mb-16">
            <Image
              src={data.cover_image}
              alt={data.title}
              fill
              className="object-cover"
              priority
            />
          </div>
        )}

        {/* CONTENT */}
        <div className="prose prose-invert max-w-none space-y-8 text-white/80">
          {content.map((block: ContentBlock, i: number) => {
            if (block.type === 'heading') {
              return (
                <h2 key={i} className="text-3xl font-bold mt-12 mb-6 text-white pt-4">
                  {block.content}
                </h2>
              );
            } else if (block.type === 'text') {
              return (
                <p key={i} className="text-lg leading-relaxed text-white/70 whitespace-pre-wrap">
                  {block.content}
                </p>
              );
            } else if (block.type === 'image') {
              return (
                <figure key={i} className="my-12">
                  <div className="relative w-full h-96 rounded-xl overflow-hidden border border-white/10">
                    <Image 
                      src={block.content} 
                      alt={`illustration`} 
                      fill 
                      className="object-cover"
                    />
                  </div>
                </figure>
              );
            } else if (block.type === 'link') {
              return (
                <div key={i} className="my-8 pt-4">
                  <a
                    href={block.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 bg-cyan-600/10 border border-cyan-500/30 hover:border-cyan-500/60 hover:bg-cyan-600/20 text-cyan-400 px-6 py-3 rounded-lg font-medium transition-all group"
                  >
                    {block.content}
                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                  </a>
                </div>
              );
            } else if (block.type === 'gallery' && block.galleryImages && block.galleryImages.length > 0) {
              return (
                <GalleryBlock key={i} block={block} />
              );
            }
          })}
        </div>

        {/* FOOTER */}
        <footer className="mt-20 pt-12 border-t border-white/10">
          <Link 
            href="/blog"
            className="inline-flex items-center text-cyan-400 hover:text-cyan-300 font-medium transition-colors group"
          >
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            <span className="ml-2">Lire d'autres articles</span>
          </Link>
        </footer>
      </article>
    </main>
  );
}

// Gallery Block - Client Component pour interactivité
function GalleryBlock({ block }: { block: ContentBlock }) {
  'use client';
  
  const [currentIndex, setCurrentIndex] = require('react').useState(0);
  const images = block.galleryImages || [];

  if (images.length === 0) return null;

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleThumbnailClick = (index: number) => {
    setCurrentIndex(index);
  };

  return (
    <div className="my-12">
      <div className="relative rounded-xl overflow-hidden border border-white/10 bg-black">
        {/* Image principale */}
        <div className="relative w-full aspect-video">
          <Image
            src={images[currentIndex]}
            alt={`Galerie image ${currentIndex + 1}`}
            fill
            className="object-cover"
          />
        </div>

        {/* Navigation */}
        {images.length > 1 && (
          <>
            {/* Flèches */}
            <button
              onClick={handlePrev}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-3 rounded-full transition-all z-10 group"
              aria-label="Image précédente"
            >
              <span className="text-xl group-hover:-translate-x-0.5 transition-transform">←</span>
            </button>
            <button
              onClick={handleNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-3 rounded-full transition-all z-10 group"
              aria-label="Image suivante"
            >
              <span className="text-xl group-hover:translate-x-0.5 transition-transform">→</span>
            </button>

            {/* Compteur */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/70 text-white/90 px-4 py-2 rounded-full text-sm font-medium">
              {currentIndex + 1} / {images.length}
            </div>

            {/* Miniatures */}
            <div className="flex gap-2 p-3 bg-black/40 overflow-x-auto border-t border-white/10">
              {images.map((img: string, idx: number) => (
                <button
                  key={idx}
                  onClick={() => handleThumbnailClick(idx)}
                  className={`relative w-14 h-14 rounded flex-shrink-0 border-2 transition-all overflow-hidden ${
                    currentIndex === idx
                      ? 'border-cyan-400 ring-2 ring-cyan-400/50'
                      : 'border-white/20 hover:border-white/40'
                  }`}
                  aria-label={`Voir image ${idx + 1}`}
                >
                  <Image
                    src={img}
                    alt={`Thumbnail ${idx + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <p className="text-white/50 text-sm mt-3">
        {images.length} image{images.length > 1 ? 's' : ''}
      </p>
    </div>
  );
}