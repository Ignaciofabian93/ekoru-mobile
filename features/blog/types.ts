export interface BlogCatalogCategory {
  id: number;
  name: string;
  description: string;
  slug: string;
}

/** A published post in the requested language. */
export interface BlogPost {
  id: number;
  coverImage: string | null;
  likes: number;
  publishedAt: string | null;
  translation: BlogPostTranslation | null;
}

interface BlogPostTranslation {
  title: string;
  slug: string;
  excerpt: string | null;
  /** Only the post's own page asks for it. */
  content?: string;
}
