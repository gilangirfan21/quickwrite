import CategoryBadge from './CategoryBadge'
import { formatDate } from '../lib/formatDate'
import { checklistProgress, parseContent } from '../lib/checklist'

export default function NoteCard({
  note,
  onEdit,
  onToggleArchive,
  onDelete,
  onToggleCheck,
  onTogglePin,
  handleProps,
  dragging = false,
}) {
  const archived = Boolean(note.archived_at)
  const pinned = Boolean(note.pinned_at)
  const lines = parseContent(note.content)
  const progress = checklistProgress(note.content)

  return (
    <article
      className={`rounded-lg border bg-white p-4 transition-shadow dark:bg-neutral-900 ${
        dragging
          ? 'border-indigo-300 shadow-xl ring-1 ring-indigo-500/20 dark:border-indigo-500/50'
          : 'border-neutral-200 dark:border-neutral-800'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {handleProps && (
              <button
                type="button"
                {...handleProps}
                className="-ml-1.5 shrink-0 rounded p-0.5 text-neutral-300 transition hover:bg-neutral-100 hover:text-neutral-600 dark:text-neutral-600 dark:hover:bg-neutral-800 dark:hover:text-neutral-300"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <circle cx="9" cy="6" r="1.6" />
                  <circle cx="15" cy="6" r="1.6" />
                  <circle cx="9" cy="12" r="1.6" />
                  <circle cx="15" cy="12" r="1.6" />
                  <circle cx="9" cy="18" r="1.6" />
                  <circle cx="15" cy="18" r="1.6" />
                </svg>
              </button>
            )}
            <CategoryBadge category={note.category} />
            {note.title && <h3 className="truncate font-medium text-neutral-900 dark:text-white">{note.title}</h3>}
          </div>
          <div className="mt-2 text-sm text-neutral-700 dark:text-neutral-300">
            {lines.map((line, i) =>
              line.type === 'check' ? (
                <label key={i} className="group flex cursor-pointer items-start gap-2 py-0.5">
                  <input
                    type="checkbox"
                    checked={line.checked}
                    onChange={() => onToggleCheck?.(i)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`mt-[3px] flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-500/40 ${
                      line.checked
                        ? 'border-indigo-500 bg-indigo-500 text-white'
                        : 'border-neutral-300 group-hover:border-indigo-400 dark:border-neutral-600'
                    }`}
                  >
                    {line.checked && (
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12.5 10 17 19 7" />
                      </svg>
                    )}
                  </span>
                  <span
                    className={`min-w-0 break-words transition ${
                      line.checked ? 'text-neutral-400 line-through dark:text-neutral-500' : ''
                    }`}
                  >
                    {line.text || '\u00a0'}
                  </span>
                </label>
              ) : (
                <p key={i} className="whitespace-pre-wrap break-words">
                  {line.text || '\u00a0'}
                </p>
              ),
            )}
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs text-neutral-400">
            <span>{formatDate(note.created_at)}</span>
            {progress.total > 0 && (
              <span className={progress.done === progress.total ? 'text-emerald-500' : ''}>
                · {progress.done}/{progress.total} done
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {!archived && onTogglePin && (
            <button
              type="button"
              onClick={onTogglePin}
              aria-label={pinned ? 'Unpin' : 'Pin'}
              title={pinned ? 'Unpin' : 'Pin'}
              className={`transition ${pinned ? 'text-indigo-500 hover:text-indigo-400' : 'text-neutral-400 hover:text-indigo-500'}`}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill={pinned ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 17v5" />
                <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
              </svg>
            </button>
          )}
          <button
            type="button"
            onClick={onEdit}
            aria-label="Edit"
            className="text-neutral-400 transition hover:text-neutral-900 dark:hover:text-neutral-100"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={onToggleArchive}
            aria-label={archived ? 'Unarchive' : 'Archive'}
            title={archived ? 'Unarchive' : 'Archive'}
            className="text-neutral-400 transition hover:text-indigo-500"
          >
            {archived ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 14 4 9l5-5" />
                <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="3" width="20" height="5" rx="1" />
                <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
                <path d="M10 12h4" />
              </svg>
            )}
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label="Delete"
            className="text-neutral-400 transition hover:text-red-500"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  )
}
