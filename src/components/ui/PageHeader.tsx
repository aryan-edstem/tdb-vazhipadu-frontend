import type { ReactNode } from 'react'

interface PageHeaderProps {
  id: string
  title: string
  description?: ReactNode
  actions?: ReactNode
}

export function PageHeader({ id, title, description, actions }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 id={id} className="text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">
          {title}
        </h1>
        {description && <p className="mt-1 max-w-2xl text-stone-600">{description}</p>}
      </div>
      {actions}
    </div>
  )
}
