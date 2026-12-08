import type { WordPressCategory } from './wordpress';

export function categoryUrl(slug: string, page = 1): string {
  return `/categoria/${slug}/${page === 1 ? '' : `${page}/`}`;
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
    return Array.from({ length: pageCount }, (_, index) => ({
      category, posts: matching.slice(index * 10, (index + 1) * 10),
      total: matching.length, currentPage: index + 1, pageCount,
    }));
  });
}
