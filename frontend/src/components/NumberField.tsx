// Permite solo lo que puede convertirse en un número: signo, dígitos y un punto.
const PARTIAL_NUMBER = /^-?\d*\.?\d*$/

interface NumberFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
}

export function NumberField({ id, label, value, onChange }: NumberFieldProps) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {/* type="text" + inputMode="decimal": muestra el teclado numérico en el celular
          sin que el navegador redondee ni transforme el valor como hace type="number". */}
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder="0.00"
        value={value}
        onChange={(event) => {
          const next = event.target.value
          if (PARTIAL_NUMBER.test(next)) onChange(next)
        }}
      />
    </div>
  )
}
