'use client';

import React from 'react';

/**
 * Tier-2 grouped grey tray container inside #FFFFFF panel/cards.
 */
export function SurfaceTray({
  children,
  className = '',
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-xl border border-hairline bg-paper p-2 shadow-[inset_0_1px_1px_rgba(28,29,34,0.03)] ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

/**
 * Tier-3 #FFFFFF interactive row inside a SurfaceTray (or crisp bordered row on panel).
 * Primary actions are always visible; row click can fire primary action directly.
 */
export function RowItem({
  selected = false,
  muted = false,
  onClick,
  title,
  leading,
  primary,
  secondary,
  actions,
  className = '',
}: {
  selected?: boolean;
  muted?: boolean;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  title?: string;
  leading?: React.ReactNode;
  primary: React.ReactNode;
  secondary?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      title={title}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                if ((e.target as HTMLElement)?.closest('button, a')) return;
                e.preventDefault();
                onClick(e as unknown as React.MouseEvent<HTMLDivElement>);
              }
            }
          : undefined
      }
      className={`flex items-center justify-between gap-2 rounded-lg border px-2 py-1.5 transition-colors ${
        onClick ? 'cursor-pointer' : ''
      } ${
        selected
          ? 'border-bevel bg-hover shadow-[inset_2px_0_0_var(--color-ink)]'
          : 'border-hairline bg-surface shadow-[0_1px_1px_rgba(29,29,31,0.03)] hover:border-bevel hover:bg-hover/65'
      } ${muted ? 'opacity-65' : ''} ${className}`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {leading && <div className="shrink-0">{leading}</div>}
        <div className="min-w-0 flex-1">
          <div className="truncate text-[12px] font-medium text-ink">{primary}</div>
          {secondary && (
            <div className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] tabular-nums text-muted">
              {secondary}
            </div>
          )}
        </div>
      </div>

      {actions && (
        <div
          className="flex shrink-0 items-center gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          {actions}
        </div>
      )}
    </div>
  );
}
