import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

/** Shared navigation and page heading styles for consistent page structure. */
export function BackLink({ to, children, className = '', ...props }) {
  return (
    <Link
      to={to}
      className={`mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 ${className}`}
      {...props}
    >
      <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </Link>
  );
}

export function PageHeader({ eyebrow, title, description, actions, className = '' }) {
  return (
    <header className={`app-page-header ${className}`}>
      <div className="min-w-0">
        {eyebrow && <p className="app-page-eyebrow">{eyebrow}</p>}
        <h1 className="app-page-title">{title}</h1>
        {description && <p className="app-page-description">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function SectionHeading({ title, detail, actions, className = '' }) {
  return (
    <div className={`app-section-heading ${className}`}>
      <h2>{title}</h2>
      {detail && <span className="text-xs text-slate-500">{detail}</span>}
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
