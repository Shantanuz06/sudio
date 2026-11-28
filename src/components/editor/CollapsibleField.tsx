import type React from 'react'
import { useState } from 'react'

interface CollapsibleFieldProps {
  children: React.ReactNode
  label: string
  hint?: string
  defaultCollapsed?: boolean
}

export const CollapsibleField: React.FC<CollapsibleFieldProps> = ({
  children,
  label,
  hint,
  defaultCollapsed = false,
}) => {
  const [collapsed, setCollapsed] = useState(defaultCollapsed)

  return (
    <div className="collapsible-field">
      <div className="collapsible-header">
        <span className="field-label">{label}</span>
        {hint && <span className="field-hint">{hint}</span>}
        <button
          type="button"
          className="btn small ghost collapsible-toggle"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          {collapsed ? '▼' : '▲'}
        </button>
      </div>
      {!collapsed && <div className="collapsible-content">{children}</div>}
    </div>
  )
}