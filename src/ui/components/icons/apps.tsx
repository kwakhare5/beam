'use client';

import { useId } from 'react';
import type { IconProps } from './types';

export function Windows11Mark({
  size = 16,
  className = '',
  colored = false,
}: IconProps & { colored?: boolean }) {
  const fill = colored ? '#0078D4' : 'currentColor';
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <rect x="2" y="2" width="9.4" height="9.4" rx="1" fill={fill} />
      <rect x="12.6" y="2" width="9.4" height="9.4" rx="1" fill={fill} />
      <rect x="2" y="12.6" width="9.4" height="9.4" rx="1" fill={fill} />
      <rect x="12.6" y="12.6" width="9.4" height="9.4" rx="1" fill={fill} />
    </svg>
  );
}

export function ChromeMark({ size = 16, className = '' }: IconProps) {
  const uid = useId().replace(/:/g, '');
  const redId = `chrome-red-${uid}`;
  const yellowId = `chrome-yellow-${uid}`;
  const greenId = `chrome-green-${uid}`;
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={redId} x1="3.2173" y1="15" x2="44.7812" y2="15" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#d93025" />
          <stop offset="1" stopColor="#ea4335" />
        </linearGradient>
        <linearGradient id={yellowId} x1="20.7219" y1="47.6791" x2="41.5039" y2="11.6837" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fcc934" />
          <stop offset="1" stopColor="#fbbc04" />
        </linearGradient>
        <linearGradient id={greenId} x1="26.5981" y1="46.5015" x2="5.8161" y2="10.506" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1e8e3e" />
          <stop offset="1" stopColor="#34a853" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="23.9947" r="12" fill="#fff" />
      <path d="M24,12H44.7812a23.9939,23.9939,0,0,0-41.5639.0029L13.6079,30l.0093-.0024A11.9852,11.9852,0,0,1,24,12Z" fill={`url(#${redId})`} />
      <circle cx="24" cy="24" r="9.5" fill="#1a73e8" />
      <path d="M34.3913,30.0029,24.0007,48A23.994,23.994,0,0,0,44.78,12.0031H23.9989l-.0025.0093A11.985,11.985,0,0,1,34.3913,30.0029Z" fill={`url(#${yellowId})`} />
      <path d="M13.6086,30.0031,3.218,12.006A23.994,23.994,0,0,0,24.0025,48L34.3931,30.0029l-.0067-.0068a11.9852,11.9852,0,0,1-20.7778.007Z" fill={`url(#${greenId})`} />
    </svg>
  );
}

export function VSCodeMark({ size = 16, className = '' }: IconProps) {
  const uid = useId().replace(/:/g, '');
  const maskId = `vscode-mask-${uid}`;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <mask id={maskId} width="100" height="100" x="0" y="0" maskUnits="userSpaceOnUse" style={{ maskType: 'alpha' }}>
        <path fill="#fff" fillRule="evenodd" clipRule="evenodd" d="M70.912 99.317a6.223 6.223 0 0 0 4.96-.19l20.589-9.907A6.25 6.25 0 0 0 100 83.587V16.413a6.25 6.25 0 0 0-3.54-5.632L75.874.874a6.226 6.226 0 0 0-7.104 1.21L29.355 38.04 12.187 25.01a4.162 4.162 0 0 0-5.318.236l-5.506 5.009a4.168 4.168 0 0 0-.004 6.162L16.247 50 1.36 63.583a4.168 4.168 0 0 0 .004 6.162l5.506 5.01a4.162 4.162 0 0 0 5.318.236l17.168-13.032L68.77 97.917a6.217 6.217 0 0 0 2.143 1.4ZM75.015 27.3 45.11 50l29.906 22.701V27.3Z" />
      </mask>
      <g mask={`url(#${maskId})`}>
        <path fill="#0065A9" d="M96.461 10.796 75.857.876a6.23 6.23 0 0 0-7.107 1.207l-67.451 61.5a4.167 4.167 0 0 0 .004 6.162l5.51 5.009a4.167 4.167 0 0 0 5.32.236l81.228-61.62c2.725-2.067 6.639-.124 6.639 3.297v-.24a6.25 6.25 0 0 0-3.539-5.63Z" />
        <path fill="#007ACC" d="m96.461 89.204-20.604 9.92a6.229 6.229 0 0 1-7.107-1.207l-67.451-61.5a4.167 4.167 0 0 1 .004-6.162l5.51-5.009a4.167 4.167 0 0 1 5.32-.236l81.228 61.62c2.725 2.067 6.639.124 6.639-3.297v.24a6.25 6.25 0 0 1-3.539 5.63Z" />
        <path fill="#1F9CF0" d="M75.858 99.126a6.232 6.232 0 0 1-7.108-1.21c2.306 2.307 6.25.674 6.25-2.588V4.672c0-3.262-3.944-4.895-6.25-2.589a6.232 6.232 0 0 1 7.108-1.21l20.6 9.908A6.25 6.25 0 0 1 100 16.413v67.174a6.25 6.25 0 0 1-3.541 5.633l-20.601 9.906Z" />
      </g>
    </svg>
  );
}

export function FigmaMark({ size = 16, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <path d="M8.16667 22C10.0067 22 11.5 20.5067 11.5 18.6667V15.3333H8.16667C6.32667 15.3333 4.83333 16.8267 4.83333 18.6667C4.83333 20.5067 6.32667 22 8.16667 22Z" fill="#0ACF83" />
      <path d="M4.83333 12C4.83333 10.16 6.32667 8.66667 8.16667 8.66667H11.5V15.3333H8.16667C6.32667 15.3333 4.83333 13.84 4.83333 12Z" fill="#A259FF" />
      <path d="M4.83333 5.33333C4.83333 3.49333 6.32667 2 8.16667 2H11.5V8.66667H8.16667C6.32667 8.66667 4.83333 7.17333 4.83333 5.33333Z" fill="#F24E1E" />
      <path d="M11.5 2H14.8333C16.6733 2 18.1667 3.49333 18.1667 5.33333C18.1667 7.17333 16.6733 8.66667 14.8333 8.66667H11.5V2Z" fill="#FF7262" />
      <path d="M18.1667 12C18.1667 13.84 16.6733 15.3333 14.8333 15.3333C12.9933 15.3333 11.5 13.84 11.5 12C11.5 10.16 12.9933 8.66667 14.8333 8.66667C16.6733 8.66667 18.1667 10.16 18.1667 12Z" fill="#1ABCFE" />
    </svg>
  );
}

export function WindowsTerminalMark({ size = 16, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <rect x="1" y="2.5" width="22" height="19" rx="3" fill="#252526" />
      <path d="M1 5.5A3 3 0 0 1 4 2.5h5.5v4.2H1V5.5Z" fill="#4D4D4D" />
      <rect x="9.5" y="2.5" width="6.5" height="4.2" fill="#3A3A3C" />
      <path d="M16 2.5h4a3 3 0 0 1 3 3v1.2h-7V2.5Z" fill="#636366" />
      <path d="M5.5 10.8 9.2 14l-3.7 3.2" fill="none" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="11.2" y="15.8" width="6.5" height="2" rx="1" fill="#CCCCCC" />
    </svg>
  );
}

export function GitHubMark({ size = 16, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <path fill="#1D1D1F" d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

export function DriveMark({ size = 16, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 87.3 78" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <path fill="#0066da" d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3L27.5 53H0c0 1.55.4 3.1 1.2 4.5z" />
      <path fill="#00ac47" d="M43.65 25 29.9 1.2c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44A9.06 9.06 0 0 0 0 53h27.5z" />
      <path fill="#ea4335" d="M73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75L86.1 57.5c.8-1.4 1.2-2.95 1.2-4.5H59.798l5.852 11.5z" />
      <path fill="#00832d" d="M43.65 25 57.4 1.2C56.05.4 54.5 0 52.9 0H34.4c-1.6 0-3.15.45-4.5 1.2z" />
      <path fill="#2684fc" d="M59.8 53H27.5L13.75 76.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z" />
      <path fill="#ffba00" d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3L43.65 25 59.8 53h27.45c0-1.55-.4-3.1-1.2-4.5z" />
    </svg>
  );
}

export function DiscordMark({ size = 16, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <path fill="#5865F2" d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.927 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}
