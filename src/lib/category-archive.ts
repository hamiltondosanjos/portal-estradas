import type { WordPressCategory } from './wordpress.ts';

function trimSlashes(value: string): string {
  return value.replace(/^\/+|\/+$/g, '');
}

export function postUrl(slug: string): string {
  return `/${trimSlashes(decodeURI(slug))}/`;
}

export function categoryPath(category: Pick<WordPressCategory, 'id' | 'slug' | 'parent'>, categories: WordPressCategory[]): string {
  const byId = new Map(categories.map(item => [item.id, item]));
  const segments: string[] = [];
  const visited = new Set<number>();
  let current: Pick<WordPressCategory, 'id' | 'slug' | 'parent'> | undefined = category;
  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    segments.unshift(trimSlashes(decodeURI(current.slug)));
    current = current.parent ? byId.get(current.parent) : undefined;
  }
  return segments.join('/');
}

export function categoryUrl(pathOrSlug: string, page = 1): string {
  const clean = trimSlashes(decodeURI(pathOrSlug));
  return page <= 1 ? `/${clean}/` : `/${clean}/page/${page}/`;
}

export function createCategoryPages<T extends { categories?: number[] }>(categories: WordPressCategory[], posts: T[]) {
  return categories.flatMap(category => {
    // Uma categoria mãe inclui notícias das filhas, uma vez cada.
    const ids = new Set([category.id]);
    let size: number;
    do {
      size = ids.size;
      categories.forEach(child => { if (ids.has(child.parent)) ids.add(child.id); });
    } while (ids.size !== size);
    const matching = posts.filter(post => post.categories?.some(id => ids.has(id)));
    const pageCount = Math.max(1, Math.ceil(matching.length / 10));
    const path = categoryPath(category, categories);
    return Array.from({ length: pageCount }, (_, index) => ({
      category, categoryPath: path, posts: matching.slice(index * 10, (index + 1) * 10),
      total: matching.length, currentPage: index + 1, pageCount,
    }));
  });
}
