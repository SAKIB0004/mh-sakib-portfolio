'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, Plus, Trash2 } from 'lucide-react'

const baseInput =
  'w-full rounded-[4px] border border-line bg-ink px-3 py-2 font-body text-small text-bone placeholder:text-dim/80 transition-colors duration-200 hover:border-dim/60 focus:border-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal'

export function slugify(text: string, fallback = 'item'): string {
  const s = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return s || `${fallback}-${Date.now().toString(36)}`
}

export function uniqueId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction
  if (target < 0 || target >= list.length) return list
  const next = [...list]
  const [removed] = next.splice(index, 1)
  next.splice(target, 0, removed)
  return next
}

export function Field({
  label,
  hint,
  className,
  children,
}: {
  label: string
  hint?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <label className={`block space-y-1.5 ${className ?? ''}`.trim()}>
      <span className="flex flex-wrap items-baseline justify-between gap-2 font-display text-xs font-semibold text-bone">
        <span>{label}</span>
        {hint && <span className="font-normal text-dim">{hint}</span>}
      </span>
      {children}
    </label>
  )
}

export function TextInput({
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  type?: string
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={baseInput}
    />
  )
}

export function SelectInput({
  value,
  onChange,
  children,
}: {
  value: string
  onChange: (value: string) => void
  children: React.ReactNode
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`${baseInput} cursor-pointer`}
    >
      {children}
    </select>
  )
}

export function TextArea({
  value,
  onChange,
  rows = 3,
  placeholder,
}: {
  value: string
  onChange: (value: string) => void
  rows?: number
  placeholder?: string
}) {
  return (
    <textarea
      rows={rows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`${baseInput} resize-y`}
    />
  )
}

/** Comma-separated editor for tag arrays (tech stack, skills, authors). */
export function CommaListInput({
  label,
  values,
  onChange,
  placeholder = 'Python, FastAPI, Docker',
}: {
  label: string
  values: string[]
  onChange: (values: string[]) => void
  placeholder?: string
}) {
  const [draft, setDraft] = useState(values.join(', '))
  const [focused, setFocused] = useState(false)

  const display = focused ? draft : values.join(', ')

  return (
    <Field label={label} hint="comma-separated">
      <input
        type="text"
        value={display}
        placeholder={placeholder}
        onFocus={() => {
          setDraft(values.join(', '))
          setFocused(true)
        }}
        onChange={(e) => {
          const val = e.target.value
          setDraft(val)
          onChange(
            val
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          )
        }}
        onBlur={() => setFocused(false)}
        className={baseInput}
      />
    </Field>
  )
}

/** Line-by-line list editor for bullet points or paragraphs. */
export function StringListEditor({
  label,
  items,
  onChange,
  placeholder = 'Add line…',
  multiline = false,
  addLabel = 'Add item',
}: {
  label: string
  items: string[]
  onChange: (items: string[]) => void
  placeholder?: string
  multiline?: boolean
  addLabel?: string
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="font-display text-xs font-semibold text-bone">{label}</span>
        <button
          type="button"
          onClick={() => onChange([...items, ''])}
          className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded px-2.5 py-1 font-display text-xs font-medium text-signal transition-colors duration-200 hover:bg-signal/10"
        >
          <Plus size={13} aria-hidden="true" /> {addLabel}
        </button>
      </div>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex items-start gap-2">
            {multiline ? (
              <textarea
                rows={2}
                value={item}
                placeholder={placeholder}
                onChange={(e) => {
                  const next = [...items]
                  next[i] = e.target.value
                  onChange(next)
                }}
                className={`${baseInput} flex-1 resize-y`}
              />
            ) : (
              <input
                type="text"
                value={item}
                placeholder={placeholder}
                onChange={(e) => {
                  const next = [...items]
                  next[i] = e.target.value
                  onChange(next)
                }}
                className={`${baseInput} flex-1`}
              />
            )}
            <div className="flex shrink-0 items-center gap-1 pt-0.5">
              <button
                type="button"
                aria-label="Move up"
                title="Move up"
                disabled={i === 0}
                onClick={() => onChange(moveItem(items, i, -1))}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded border border-line text-dim transition-colors duration-200 hover:border-bone/50 hover:text-bone disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ArrowUp size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Move down"
                title="Move down"
                disabled={i === items.length - 1}
                onClick={() => onChange(moveItem(items, i, 1))}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded border border-line text-dim transition-colors duration-200 hover:border-bone/50 hover:text-bone disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ArrowDown size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Remove line"
                title="Remove"
                onClick={() => onChange(items.filter((_, idx) => idx !== i))}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded border border-line text-dim transition-colors duration-200 hover:border-spidey/50 hover:text-spidey"
              >
                <Trash2 size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-xs italic text-dim">No items yet.</p>
        )}
      </div>
    </div>
  )
}

/** Collapsible card wrapper with Move Up / Move Down and two-step inline Delete confirmation. */
export function ItemCard({
  title,
  subtitle,
  badge,
  index,
  total,
  defaultOpen = false,
  onMoveUp,
  onMoveDown,
  onDelete,
  children,
}: {
  title: string
  subtitle?: string
  badge?: string
  index: number
  total: number
  defaultOpen?: boolean
  onMoveUp: () => void
  onMoveDown: () => void
  onDelete: () => void
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const handleDeleteClick = () => {
    if (!confirmDelete) {
      setConfirmDelete(true)
      clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setConfirmDelete(false), 3000)
      return
    }
    clearTimeout(timerRef.current)
    onDelete()
  }

  return (
    <div className="rounded-md border border-line bg-ink-raised transition-colors duration-200 hover:border-dim/40">
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="flex min-h-[36px] min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
        >
          {open ? (
            <ChevronDown size={16} aria-hidden="true" className="shrink-0 text-dim" />
          ) : (
            <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-dim" />
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="truncate font-display text-small font-semibold text-bone">
                {title || 'Untitled'}
              </span>
              {badge && (
                <span className="rounded border border-signal/30 bg-signal/10 px-1.5 py-0.5 font-display text-[11px] font-medium text-signal">
                  {badge}
                </span>
              )}
            </div>
            {subtitle && <p className="truncate text-xs text-dim">{subtitle}</p>}
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-label="Move up"
            title="Move up"
            disabled={index === 0}
            onClick={onMoveUp}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded border border-line text-dim transition-colors duration-200 hover:border-bone/50 hover:text-bone disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ArrowUp size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Move down"
            title="Move down"
            disabled={index === total - 1}
            onClick={onMoveDown}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded border border-line text-dim transition-colors duration-200 hover:border-bone/50 hover:text-bone disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ArrowDown size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={confirmDelete ? 'Confirm delete' : 'Delete item'}
            title={confirmDelete ? 'Click again to delete' : 'Delete'}
            onClick={handleDeleteClick}
            className={`inline-flex h-9 cursor-pointer items-center justify-center rounded border px-2 font-display text-xs font-semibold transition-colors duration-200 ${
              confirmDelete
                ? 'border-spidey bg-spidey text-white'
                : 'w-9 border-line text-dim hover:border-spidey/50 hover:text-spidey'
            }`}
          >
            {confirmDelete ? 'Delete?' : <Trash2 size={14} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="space-y-4 border-t border-line px-4 py-4">
          {children}
        </div>
      )}
    </div>
  )
}

export function SectionHeader({
  title,
  description,
  onAdd,
  addLabel,
}: {
  title: string
  description: string
  onAdd?: () => void
  addLabel?: string
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
      <div>
        <h2 className="font-display text-heading font-semibold stretch-condensed text-bone">
          {title}
        </h2>
        <p className="mt-1 text-small text-dim">{description}</p>
      </div>
      {onAdd && (
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-[4px] border border-signal bg-signal/10 px-3.5 py-2 font-display text-xs font-semibold text-signal transition-colors duration-200 hover:bg-signal hover:text-white"
        >
          <Plus size={15} aria-hidden="true" /> {addLabel ?? 'Add item'}
        </button>
      )}
    </div>
  )
}
