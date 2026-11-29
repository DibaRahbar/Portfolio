import { projects, type Category, type Project } from '@/data'
import type { Localized } from '@/i18n'

/** A folder inside a category. A project is filed in any folder, at any level, via `Project.folder`. */
export type Folder = {
  id: string
  label: Localized
  children?: Folder[]
  /** Slug of a project this folder opens directly, skipping the folder page. */
  opens?: string
  /** How this folder's children are shown: cards the same size as the project grid, instead of folder tiles. */
  childView?: 'cards'
}

const folder = (id: string, en: string, fa: string, children?: Folder[]): Folder => ({ id, label: { en, fa }, children })

/** Folder tree per category. Categories not listed here have no folders. Folder ids are unique across the whole tree. */
export const folders: Partial<Record<Category, Folder[]>> = {
  social: [
    folder('social-media', 'Social Media', 'شبکه‌های اجتماعی', [
      folder('post-carousel', 'Post & Carousel Design', 'طراحی پست و کاروسل'),
      folder('story-highlight', 'Story & Highlight Design', 'طراحی استوری و هایلایت'),
      folder('instagram-feed', 'Instagram Feed Design', 'طراحی فید اینستاگرام'),
      folder('content-strategy', 'Content Strategy & Planning', 'استراتژی و برنامه‌ریزی محتوا'),
      folder('content-creation', 'Content Creation', 'تولید محتوا'),
    ]),
    folder('creative-campaigns', 'Creative Campaigns', 'کمپین‌های خلاق', [
      folder('beauty-skincare', 'Beauty & Skincare', 'زیبایی و مراقبت پوست'),
      {
        ...folder('jewelry-luxury', 'Jewelry & Luxury', 'جواهر و لوکس', [
          { ...folder('jewelry-1', 'EMERALD & GOLD', 'زمرد و طلا'), opens: 'emerald-gold-campaign' },
          folder('jewelry-2', 'Folder 2', 'پوشه ۲'),
          folder('jewelry-3', 'Folder 3', 'پوشه ۳'),
        ]),
        childView: 'cards',
      },
      folder('fashion-apparel', 'Fashion & Apparel', 'مد و پوشاک'),
      folder('fragrance', 'Fragrance', 'عطر'),
      folder('food-beverage', 'Food & Beverage', 'غذا و نوشیدنی'),
      folder('home-lifestyle', 'Home & Lifestyle', 'خانه و سبک زندگی'),
      folder('product-advertising', 'Product Advertising', 'تبلیغات محصول'),
    ]),
  ],
}

/** Folders from the category's top level down to `id` (inclusive), or null when the id is not in that category. */
export function folderPath(category: Category, id: string): Folder[] | null {
  const walk = (nodes: Folder[], trail: Folder[]): Folder[] | null => {
    for (const node of nodes) {
      const next = [...trail, node]
      if (node.id === id) return next
      const found = node.children ? walk(node.children, next) : null
      if (found) return found
    }
    return null
  }
  return walk(folders[category] ?? [], [])
}

/** The folder's own id plus every folder below it. */
const idsIn = (node: Folder): string[] => [node.id, ...(node.children ?? []).flatMap(idsIn)]

/** Projects in a category, narrowed to a folder (and everything below it) when one is given. */
export function projectsIn(category: Category | null, node?: Folder | null): Project[] {
  const inCategory = category ? projects.filter(p => p.category === category) : projects
  if (!node) return inCategory
  const ids = idsIn(node)
  return inCategory.filter(p => p.folder !== undefined && ids.includes(p.folder))
}

/**
 * Project cards to list under the folder browser. A level that still has subfolders lists only the
 * projects filed directly in it, so a card is not repeated above the folder it lives in.
 * `showGrid` is false when such a level has none, leaving just the folders.
 */
export function listedProjects(category: Category | null, node?: Folder | null): { items: Project[]; showGrid: boolean } {
  const subfolders = node ? node.children : category ? folders[category] : undefined
  if (!subfolders?.length) return { items: projectsIn(category, node), showGrid: true }
  const items = projectsIn(category, node).filter(p => p.folder === node?.id)
  return { items, showGrid: items.length > 0 }
}
