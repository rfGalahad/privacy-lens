import { useId, useRef, useState } from 'react'
import { Plus, X } from 'lucide-react'

import { useFieldContext } from '@/lib/formContext'

//-----------------------------------------------------------
// TYPES
//-----------------------------------------------------------

type ListInputProps = {
  label: string
  placeholder?: string
  hint?: string
  addLabel?: string
  required?: boolean
  maxItems?: number
  maxLength?: number
}

//-----------------------------------------------------------
// COMPONENT
//-----------------------------------------------------------

export const ListInput = ({
  label,
  placeholder,
  hint,
  addLabel = 'Add',
  required,
  maxItems = 50,
  maxLength = 200,
}: ListInputProps) => {
  const field = useFieldContext<string[]>()
  const items = field.state.value ?? []
  const errors = field.state.meta.errors

  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [draft, setDraft] = useState('')
  const [localError, setLocalError] = useState<string | null>(null)

  const atLimit = items.length >= maxItems

  const add = () => {
    const text = draft.trim().replace(/\s+/g, ' ')
    if (!text || atLimit) return

    if (items.some((item) => item.toLowerCase() === text.toLowerCase())) {
      setLocalError(`"${text}" is already in the list`)
      return
    }

    field.handleChange([...items, text])
    setDraft('')
    setLocalError(null)
    inputRef.current?.focus()
  }

  const remove = (index: number) =>
    field.handleChange(items.filter((_, i) => i !== index))

  const error = localError ?? errors?.[0]?.message ?? errors?.[0]

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-sm font-medium text-text-primary">
        {label}
        {required && <span className="text-danger ml-1">*</span>}
      </label>
      {hint && <span className="text-xs text-text-secondary">{hint}</span>}

      <div className="flex gap-2">
        <input
          id={inputId}
          ref={inputRef}
          type="text"
          value={draft}
          maxLength={maxLength}
          placeholder={placeholder}
          disabled={atLimit}
          onChange={(e) => {
            setDraft(e.target.value)
            setLocalError(null)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault() // don't submit the surrounding form
              add()
            }
          }}
          className="min-w-0 flex-1 rounded-md border border-border bg-surface px-3 py-2 text-sm"
        />
        <button
          type="button"
          onClick={add}
          disabled={!draft.trim() || atLimit}
          className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-2 text-sm disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          {addLabel}
        </button>
      </div>

      {draft.trim() && (
        <span className="text-xs text-text-secondary">
          Press {addLabel} (or Enter) to include this item.
        </span>
      )}
      {atLimit && (
        <span className="text-xs text-text-secondary">Maximum of {maxItems} items reached.</span>
      )}

      {items.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {items.map((item, index) => (
            <li
              key={item}
              className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1 text-sm"
            >
              {item}
              <button type="button" aria-label={`Remove ${item}`} onClick={() => remove(index)}>
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && <span className="text-sm text-danger">{error}</span>}
    </div>
  )
}