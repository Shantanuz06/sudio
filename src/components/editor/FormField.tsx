import type { ReactNode } from 'react'

export const FormField: React.FC<{
  label: string
  hint?: string
  className?: string
  children: ReactNode
}> = ({ label, hint, className, children }) => {
  return (
    <label className={`field${className ? ` ${className}` : ''}`}>
      <span className="field-label">{label}</span>
      {children}
      {hint ? <span className="field-hint">{hint}</span> : null}
    </label>
  )
}
