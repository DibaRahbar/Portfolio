import { ArrowLeft, Folder as FolderIcon } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import { ProjectCard } from '@/components/site/ProjectCard'
import { projects, type Category, type Project } from '@/data'
import { useLang } from '@/i18n'
import { categoryLabel } from '@/lib/category'
import { folderPath, folders, projectsIn, type Folder } from '@/lib/folders'

/** Stand-in card for a folder that has no project yet. */
const emptyCard = (category: Category, folder: Folder): Project => ({
  slug: folder.id,
  category,
  title: folder.label,
  description: { en: 'A new campaign is on its way.', fa: 'کمپین تازه‌ای در راه است.' },
  coverLabel: { en: 'Coming soon', fa: 'به‌زودی' },
  tags: [{ en: 'Campaign', fa: 'کمپین' }],
  role: { en: '', fa: '' },
})

const hrefFor = (category: Category, folderId?: string) =>
  `#/projects?category=${category}${folderId ? `&folder=${folderId}` : ''}`

/**
 * Folder browser under the category filter: subfolders of the current level as tiles,
 * plus a Back button and the current folder's name once you are inside one.
 *
 * Without `onSelect` the tiles are links to `?category=&folder=` (Projects page), so the browser
 * Back button works. With `onSelect` they are in-page buttons that report the chosen folder id
 * (null = back to the category), so the host page keeps the state itself (Home page).
 */
export function FolderNav({
  category,
  folderId,
  onSelect,
}: {
  category: Category
  folderId: string | null
  onSelect?: (folderId: string | null) => void
}) {
  const { t, l, n } = useLang()
  const reduce = useReducedMotion()
  const path = folderId ? (folderPath(category, folderId) ?? []) : []
  const current = path.at(-1) ?? null
  const parent = path.at(-2) ?? null
  const children: Folder[] = current ? (current.children ?? []) : (folders[category] ?? [])

  if (!current && !children.length) return null

  const go = (target: string | undefined, className: string, content: ReactNode) =>
    onSelect ? (
      <button type="button" onClick={() => onSelect(target ?? null)} className={`${className} text-start`}>
        {content}
      </button>
    ) : (
      <a href={hrefFor(category, target)} className={className}>
        {content}
      </a>
    )

  /** A tile either goes straight to its project or steps into the folder. */
  const open = (target: Folder, className: string, content: ReactNode) =>
    target.opens ? (
      <a href={`#/projects/${target.opens}`} className={className}>
        {content}
      </a>
    ) : (
      go(target.id, className, content)
    )

  return (
    <motion.div
      key={`${category}/${folderId ?? ''}`}
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="mt-6 space-y-5"
    >
      {current && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          {go(
            parent?.id,
            'inline-flex items-center gap-2 rounded-full border bg-background px-5 py-2.5 text-[13px] font-medium transition-colors hover:border-brand hover:text-brand',
            <>
              <ArrowLeft className="size-4 rtl:-scale-x-100" />
              {t('backTo')} {parent ? l(parent.label) : t(categoryLabel[category])}
            </>,
          )}
          <h2 className="text-2xl font-semibold tracking-tight">
            {l(current.label)}
            <span className="ms-2 text-sm font-normal text-muted-foreground">{n(projectsIn(category, current).length)}</span>
          </h2>
        </div>
      )}

      {children.length > 0 && current?.childView === 'cards' && (
        <ul className="grid grid-cols-1 gap-6 pt-5 md:grid-cols-2">
          {children.map(child => {
            const project = projects.find(p => p.slug === child.opens)
            return (
              <li key={child.id}>
                {project ? (
                  <ProjectCard project={project} />
                ) : (
                  <ProjectCard project={emptyCard(category, child)} href={hrefFor(category, child.id)} />
                )}
              </li>
            )
          })}
        </ul>
      )}

      {children.length > 0 && current?.childView !== 'cards' && (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {children.map(child => (
            <li key={child.id}>
              {open(
                child,
                'group flex h-full w-full items-center gap-3 rounded-2xl border bg-background/80 p-4 backdrop-blur outline-none transition-colors hover:border-brand focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand',
                <>
                  <span className="grid size-10 shrink-0 place-items-center rounded-full border text-brand transition-colors group-hover:border-brand group-hover:bg-primary group-hover:text-primary-foreground">
                    <FolderIcon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 text-sm leading-snug font-medium transition-colors group-hover:text-brand">
                    {l(child.label)}
                  </span>
                  <span className="text-xs text-muted-foreground tabular-nums">{n(projectsIn(category, child).length)}</span>
                </>,
              )}
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  )
}
