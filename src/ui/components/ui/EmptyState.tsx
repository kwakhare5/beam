'use client';

import React from 'react';

export function EmptyState({
  icon,
  title,
  description,
  action,
  className = '',
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-2 rounded-2xl bg-surface p-5 text-center ring-1 ring-black/[0.04] ${className}`}
    >
      {icon && (
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-paper text-muted ring-1 ring-black/[0.05]">
          {icon}
        </div>
      )}
      <div className="space-y-0.5">
        <div className="text-[12px] font-semibold text-ink">{title}</div>
        {description && <div className="text-[11px] text-muted">{description}</div>}
      </div>
      {action && <div className="pt-0.5">{action}</div>}
    </div>
  );
}
