import { useMemo, useState } from 'react'
import { PRIVACY_RISK_OPTIONS, RISK_CONTROL_SUGGESTIONS } from '../../constants/piaOptions'

type Props = {
  risksText: string
  currentControls: string
  onAdd: (controls: string[]) => void
}

const parseLines = (text: string) =>
  text
    .split('\n')
    .map((l) => l.replace(/^[-•]\s*/, '').trim())
    .filter(Boolean)

export const ControlSuggestions = ({ risksText, currentControls, onAdd }: Props) => {
  const [selected, setSelected] = useState<string[]>([])

  const { groups, customCount } = useMemo(() => {
    const lines = parseLines(risksText)
    const groups: { risk: string; controls: string[] }[] = []
    let customCount = 0
    for (const line of lines) {
      const option = PRIVACY_RISK_OPTIONS.find((o) => o.value === line)
      const controls = option && RISK_CONTROL_SUGGESTIONS[option.label]
      if (option && controls) groups.push({ risk: option.label, controls })
      else customCount++
    }
    return { groups, customCount }
  }, [risksText])

  const added = parseLines(currentControls)
  const isAdded = (c: string) => added.includes(c)

  const toggle = (c: string) =>
    setSelected((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]))

  const handleAdd = () => {
    const toAdd = selected.filter((c) => !isAdded(c))
    if (toAdd.length) onAdd(toAdd)
    setSelected([])
  }

  if (groups.length === 0) {
    return (
      <p className="text-sm text-text-secondary">
        {customCount > 0
          ? 'No standard suggestions for your custom risks. Add your own safeguards below.'
          : 'Add risks in the previous step to get suggested controls.'}
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-3 rounded-md border border-border p-4">
      <span className="text-[0.83rem] font-medium text-text-secondary">
        Suggested controls for your identified risks
      </span>

      {groups.map(({ risk, controls }) => (
        <fieldset key={risk} className="flex flex-col gap-1">
          <legend className="text-sm font-medium">{risk}</legend>
          {controls.map((c) => (
            <label key={c} className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                checked={selected.includes(c) || isAdded(c)}
                disabled={isAdded(c)}
                onChange={() => toggle(c)}
              />
              <span>
                {c}
                {isAdded(c) ? ' (added)' : ''}
              </span>
            </label>
          ))}
        </fieldset>
      ))}

      {customCount > 0 && (
        <p className="text-xs text-text-secondary">
          {customCount} custom risk{customCount > 1 ? 's' : ''} have no suggestions. Add safeguards for
          them below.
        </p>
      )}

      <button
        type="button"
        onClick={handleAdd}
        disabled={selected.length === 0}
        className="self-start rounded-md border border-border px-4 py-2 text-sm disabled:opacity-60"
      >
        Add selected{selected.length ? ` (${selected.length})` : ''}
      </button>
    </div>
  )
}

export default ControlSuggestions