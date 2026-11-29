import { ArrowLeft } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import type { Category } from '@/data'
import { useLang } from '@/i18n'
import { categoryLabel } from '@/lib/category'
import { folderPath, folders, projectsIn, type Folder } from '@/lib/folders'

/** A drawn folder in the brand colours: tabbed back panel with a lighter front flap. */
function FolderArt() {
  return (
    <svg
      viewBox="0 0 120 96"
      aria-hidden="true"
      className="w-full max-w-44 transition-transform duration-300 ease-out group-hover:-translate-y-1 motion-reduce:transition-none"
    >
      <path className="fill-brand" d="M4 16C4 10.5 8.5 6 14 6h26c3 0 5.800 1.300 7.700 3.600L54 17h52c5.500 0 10 4.500 10 10v53c0 5.500-4.500 10-10 10H14C8.500 90 4 85.500 4 80z" />
      <path className="fill-brand-soft" d="M4 38c0-5.500 4.500-10 10-10h92c5.500 0 10 4.500 10 10v42c0 5.500-4.500 10-10 10H14C8.500 90 4 85.500 4 80z" />
    </svg>
  )
}

const hrefFor = (category: Category, folderId?: string) =>
  `#/projects?category=${category}${folderId ? `&folder=${folderId}` : ''}`

/**
 * Folder browser under the category filter: subfolders of the current level as a divided list
 * (large title with tag pills: the folder's own subfolders, or its project count when it has none),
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
          <h2 className="text-2xl font-bold tracking-tight uppercase rtl:tracking-normal">
            {l(current.label)}
            <span className="ms-2 text-sm font-normal text-muted-foreground">{n(projectsIn(category, current).length)}</span>
          </h2>
        </div>
      )}

      {children.length > 0 && current?.childView === 'icons' && (
        <ul className="grid grid-cols-3 gap-3 py-4 sm:gap-8">
          {children.map(child => (
            <li key={child.id}>
              {go(
                child.id,
                'group flex w-full flex-col items-center gap-3 rounded-2xl p-2 text-center! outline-none focus-visible:ring-2 focus-visible:ring-brand',
                <>
                  <FolderArt />
                  <span className="text-sm font-bold uppercase transition-colors group-hover:text-brand sm:text-lg">{l(child.label)}</span>
                </>,
              )}
            </li>
          ))}
        </ul>
      )}

      {children.length > 0 && current?.childView !== 'icons' && (
        <ul className="divide-y border-b">
          {children.map(child => {
            const count = projectsIn(category, child).length
            const pills = child.children?.length
              ? child.children.map(sub => l(sub.label))
              : [`${n(count)} ${t(count === 1 ? 'projectOne' : 'projects')}`]
            return (
              <li key={child.id}>
                {go(
                  child.id,
                  'group block w-full py-7 outline-none focus-visible:ring-2 focus-visible:ring-brand sm:py-9',
                  <>
                    <span className="block text-2xl leading-tight font-bold tracking-[-0.03em] uppercase transition-colors group-hover:text-brand sm:text-4xl rtl:leading-[1.5] rtl:tracking-normal">
                      {l(child.label)}
                    </span>
                    <span className="mt-4 flex flex-wrap gap-2">
                      {pills.map(pill => (
                        <span
                          key={pill}
                          className="rounded-full border px-3.5 py-1 text-xs text-muted-foreground uppercase transition-colors group-hover:border-brand/50 sm:text-[13px]"
                        >
                          {pill}
                        </span>
                      ))}
                    </span>
                  </>,
                )}
              </li>
            )
          })}
        </ul>
      )}
    </motion.div>
  )
}
