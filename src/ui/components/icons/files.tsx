import React from 'react';
import type { IconProps } from './brands';

function getExtensionBadge(fileName: string): { label: string; color: string } | null {
  const ext = fileName.split('.').pop()?.toLowerCase() ?? '';
  switch (ext) {
    case 'pdf':
      return { label: 'PDF', color: '#EA4335' };
    case 'zip':
    case 'rar':
    case '7z':
      return { label: 'ZIP', color: '#E5A915' };
    case 'exe':
    case 'msi':
      return { label: 'EXE', color: '#286EF9' };
    case 'svg':
      return { label: 'SVG', color: '#F12B93' };
    case 'png':
    case 'jpg':
    case 'jpeg':
    case 'webp':
      return { label: 'IMG', color: '#10A760' };
    default:
      return null;
  }
}

export function FileTypeMark({
  fileName,
  isDir = false,
  size = 16,
  className = '',
}: IconProps & { fileName: string; isDir?: boolean }) {
  if (isDir) {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        className={`shrink-0 ${className}`}
        aria-hidden="true"
      >
        <path
          fill="#E5A915"
          d="M2 6.2A2.2 2.2 0 0 1 4.2 4h4.7l1.8 2.2H19.8A2.2 2.2 0 0 1 22 8.4v9.4a2.2 2.2 0 0 1-2.2 2.2H4.2A2.2 2.2 0 0 1 2 17.8V6.2Z"
        />
        <path fill="#F3C950" d="M2 8.5h20v9.3a2.2 2.2 0 0 1-2.2 2.2H4.2A2.2 2.2 0 0 1 2 17.8V8.5Z" />
      </svg>
    );
  }

  const badge = getExtensionBadge(fileName);
  const accent = badge?.color ?? '#6e6e73';

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <path
        fill="#FFFFFF"
        stroke="#d2d2d7"
        strokeWidth="1.25"
        d="M5 2.5h9.2L19.5 7.8v13.7a1 1 0 0 1-1 1h-13.5a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1Z"
      />
      <path fill="#e5e5ea" d="M14.2 2.5v5.3h5.3l-5.3-5.3Z" />
      {badge ? (
        <>
          <rect x="2.5" y="12.5" width="14.5" height="7" rx="1.6" fill={accent} />
          <text
            x="9.75"
            y="17.6"
            textAnchor="middle"
            fontSize="5.1"
            fontWeight="800"
            fill="#FFFFFF"
            fontFamily="Inter, system-ui, sans-serif"
          >
            {badge.label}
          </text>
        </>
      ) : (
        <>
          <rect x="7" y="11" width="9" height="1.6" rx="0.8" fill={accent} opacity="0.5" />
          <rect x="7" y="14.5" width="6.5" height="1.6" rx="0.8" fill={accent} opacity="0.5" />
        </>
      )}
    </svg>
  );
}
