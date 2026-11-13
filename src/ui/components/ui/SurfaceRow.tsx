'use client';

import React from 'react';

const SurfaceListContext = React.createContext(false);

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
      className={`rounded-2xl bg-paper p-1.5 ring-1 ring-inset ring-black/[0.04] ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

/**
 * Single bordered white list container whose RowItem children render as flat hairline-divided rows.
 */
export function SurfaceList({
  children,
  className = '',
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <SurfaceListContext.Provider value={true}>
      <div
        className={`overflow-hidden rounded-2xl bg-surface divide-y divide-hairline ring-1 ring-black/[0.05] shadow-[0_1px_2px_rgb(6_10_18_/_3%)] ${className}`}
        {...rest}
      >
        {children}
      </div>
    </SurfaceListContext.Provider>
  );
}

/**
 * Tier-3 #FFFFFF interactive row inside a SurfaceTray/SurfaceList (or crisp bordered row on panel).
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
  const inList = React.useContext(SurfaceListContext);

  const layoutClass = inList ? 'px-3 py-2' : 'rounded-xl px-3 py-2';
  const surfaceClass = inList
    ? selected
      ? 'bg-hover shadow-[inset_2px_0_0_var(--color-ink)]'
      : 'bg-surface hover:bg-hover/65'
    : selected
      ? 'bg-hover ring-1 ring-black/[0.07] shadow-[inset_2px_0_0_var(--color-ink)]'
      : 'bg-surface ring-1 ring-black/[0.05] shadow-[0_1px_2px_rgb(6_10_18_/_3%)] hover:bg-hover/65';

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
      className={`flex items-center justify-between gap-2 transition-colors ${layoutClass} ${
        onClick ? 'cursor-pointer' : ''
      } ${surfaceClass} ${muted ? 'opacity-65' : ''} ${className}`}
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
