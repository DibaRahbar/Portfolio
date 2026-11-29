import { projects, type Category, type Project } from '@/data'
import type { Localized } from '@/i18n'

/** A folder inside a category. A project is filed in any folder, at any level, via `Project.folder`. */
export type Folder = { id: string; label: Localized; children?: Folder[] }

/** Folder tree per category. Categories not listed here (currently all of them) have no folders. Folder ids are unique across the whole tree. */
export const folders: Partial<Record<Category, Folder[]>> = {}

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
