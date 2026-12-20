import { useState } from 'react'
import { PRIVACY_RISK_OPTIONS } from '../../constants/piaOptions'

type RiskPickerProps = {
  currentValue: string
  onAdd: (risk: string) => void
}

export const RiskPicker = ({ currentValue, onAdd }: RiskPickerProps) => {
  const [selected, setSelected] = useState('')

  const alreadyAdded = (risk: string) =>
    currentValue.split('\n').some((line) => line.replace(/^[-•]\s*/, '').trim() === risk)

  const handleAdd = () => {
    if (!selected || alreadyAdded(selected)) return
    onAdd(selected)
    setSelected('')
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="standard-risk" className="text-[0.83rem] font-medium text-text-secondary">
        Add a standard risk
      </label>
      <div className="flex gap-2">
        <select
          id="standard-risk"
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="min-w-0 flex-1 rounded-sm border border-border bg-surface px-3 py-2 text-sm"
        >
          <option value="">Select a risk…</option>
          {PRIVACY_RISK_OPTIONS.map((o) => (
            <option key={o.value} value={o.value} disabled={alreadyAdded(o.value)}>
              {o.label}
              {alreadyAdded(o.value) ? ' (added)' : ''}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={handleAdd}
          disabled={!selected}
          className="rounded-md border border-border px-4 py-2 text-sm disabled:opacity-60"
        >
          Add
        </button>
      </div>
    </div>
  )
}

export default RiskPicker