import { useId, useState } from 'react'
import type React from 'react'

interface CollapsibleCardProps {
  title: string
  subtitle?: string
  collapsedSummary?: string
  defaultCollapsed?: boolean
  className?: string
  headerActions?: React.ReactNode
  children: React.ReactNode
}

export const CollapsibleCard: React.FC<CollapsibleCardProps> = ({
  title,
  subtitle,
  collapsedSummary,
  defaultCollapsed = false,
  className,
  headerActions,
  children,
}) => {
  const [collapsed, setCollapsed] = useState(defaultCollapsed)
  const panelId = useId()

  return (
    <section className={`card collapsible-card${className ? ` ${className}` : ''}`}>
      <div className="card-header collapsible-card-header">
        <div>
          <h3 className="card-title">{title}</h3>
          <p className="card-subtitle">
            {collapsed && collapsedSummary ? collapsedSummary : subtitle}
          </p>
        </div>
        <div className="collapsible-card-actions">
          {headerActions}
          <button
            type="button"
            className="btn small ghost collapsible-card-toggle"
            aria-expanded={!collapsed}
            aria-controls={panelId}
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? 'Show' : 'Hide'}
          </button>
        </div>
      </div>
      {!collapsed ? (
        <div id={panelId} className="card-body">
          {children}
        </div>
      ) : null}
    </section>
  )
}
