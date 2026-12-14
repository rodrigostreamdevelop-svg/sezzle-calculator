import { Divide, Minus, Plus, X, type LucideIcon } from 'lucide-react'
import type { Operation } from '../api/client'

const OPERATIONS: { value: Operation; label: string; Icon: LucideIcon }[] = [
  { value: 'add', label: 'Add', Icon: Plus },
  { value: 'subtract', label: 'Subtract', Icon: Minus },
  { value: 'multiply', label: 'Multiply', Icon: X },
  { value: 'divide', label: 'Divide', Icon: Divide },
]

interface OperationPickerProps {
  value: Operation
  onChange: (operation: Operation) => void
}

export function OperationPicker({ value, onChange }: OperationPickerProps) {
  return (
    <div className="operations" role="radiogroup" aria-label="Operation">
      {OPERATIONS.map(({ value: op, label, Icon }) => (
        <button
          key={op}
          type="button"
          role="radio"
          aria-checked={value === op}
          aria-label={label}
          title={label}
          className="operation"
          onClick={() => onChange(op)}
        >
          <Icon size={20} aria-hidden="true" />
        </button>
      ))}
    </div>
  )
}
