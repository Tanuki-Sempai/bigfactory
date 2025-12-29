'use client';
import Link from 'next/link';
import Image from 'next/image';

type BlogPost = {
  published_at: string | number | Date;
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_image: string | null;
  created_at: string;
  category: string;
};

export default function BlogCard({ post }: { post: BlogPost }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group bg-white/5 rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition"
    >
      {post.cover_image && (
        <div className="relative w-full h-48">
          <Image
            src={post.cover_image}
            alt={post.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform"
          />
        </div>
      )}
      <div className="p-6">
        <h2 className="text-2xl font-bold text-cyan-400 mb-2">{post.title}</h2>
        <p className="text-white/60 text-sm mb-2">{post.excerpt || '...'}</p>
        <p className="text-xs text-white/40">{post.category} • {new Date(post.published_at).toLocaleDateString()}</p>
      </div>
    </Link>
  );
}
