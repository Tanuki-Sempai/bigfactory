export type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: { type: string; content: string }[]; // Array de blocs !
  category: string | null;
  cover_image: string | null;
  status: 'draft' | 'published';
  created_at: string;
  updated_at?: string;
};