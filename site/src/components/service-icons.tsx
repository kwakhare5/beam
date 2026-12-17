import React from 'react';
import { Globe, Terminal, Video } from 'lucide-react';

interface IconProps {
  size?: number;
  className?: string;
}

export function SpotifyMark({ size = 16, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" fill="#10A760" />
      <path
        d="M7.2 9.4c3.2-.9 6.8-.7 9.7.8M7.9 12.6c2.6-.7 5.5-.5 7.9.7M8.7 15.6c2-.5 4.2-.3 6 .6"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GoogleCalendarMark({ size = 16, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <rect x="3" y="4" width="18" height="17" rx="3" fill="#FFFFFF" stroke="#286EF9" strokeWidth="1.8" />
      <path d="M3 8.5h18" stroke="#286EF9" strokeWidth="1.8" />
      <rect x="7" y="2.5" width="2" height="3" rx="1" fill="#286EF9" />
      <rect x="15" y="2.5" width="2" height="3" rx="1" fill="#286EF9" />
      <text
        x="12"
        y="17"
        textAnchor="middle"
        fontSize="7.5"
        fontWeight="700"
        fill="#1C1D22"
        fontFamily="Inter, system-ui, sans-serif"
      >
        17
      </text>
    </svg>
  );
}

export function MeetMark({ size = 15, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <rect x="3" y="6" width="12.5" height="12" rx="2.5" fill="#10A760" />
      <path d="M15.5 10l5.5-3.5v11L15.5 14v-4Z" fill="#286EF9" />
      <rect x="5.5" y="8.5" width="7.5" height="7" rx="1" fill="#FFFFFF" />
    </svg>
  );
}

export function ZoomMark({ size = 15, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="4.5" fill="#286EF9" />
      <rect x="5.5" y="8.5" width="8.5" height="7" rx="1.5" fill="#FFFFFF" />
      <path d="M15 10.5l4-2.5v8l-4-2.5v-3Z" fill="#FFFFFF" />
    </svg>
  );
}

export function TeamsMark({ size = 15, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <rect x="3" y="6" width="13" height="13" rx="2.5" fill="#894EF0" />
      <path d="M7.5 10h4M9.5 10v5.5" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
      <circle cx="17.5" cy="8.5" r="2.2" fill="#894EF0" />
      <path d="M16 12h4a1 1 0 0 1 1 1v3.2a2.8 2.8 0 0 1-2.8 2.8H16" fill="#894EF0" opacity="0.8" />
    </svg>
  );
}

export function ChromeMark({ size = 14, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="#FFFFFF" stroke="#E2E2DA" strokeWidth="1" />
      <path d="M12 2.5a9.5 9.5 0 0 1 8.4 5H12Z" fill="#FB7C01" />
      <path d="M3.6 7.5A9.5 9.5 0 0 0 12 21.5l4.2-7.2L12 12Z" fill="#10A760" />
      <path d="M20.4 7.5H12l4.2 6.8L12 21.5a9.5 9.5 0 0 0 8.4-14Z" fill="#E5A915" />
      <circle cx="12" cy="12" r="4.2" fill="#FFFFFF" />
      <circle cx="12" cy="12" r="2.9" fill="#286EF9" />
    </svg>
  );
}

export function VSCodeMark({ size = 14, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <path
        d="M17.5 3.2 21 5v14l-3.5 1.8L8.2 12 17.5 3.2ZM3.5 8.5 6 7l3.5 5L6 17l-2.5-1.5 2.7-3.5-2.7-3.5Z"
        fill="#286EF9"
      />
    </svg>
  );
}

export function FigmaMark({ size = 14, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <circle cx="9.5" cy="6.5" r="2.8" fill="#FB7C01" />
      <circle cx="14.5" cy="6.5" r="2.8" fill="#F12B93" />
      <circle cx="9.5" cy="12" r="2.8" fill="#894EF0" />
      <circle cx="14.5" cy="12" r="2.8" fill="#286EF9" />
      <circle cx="9.5" cy="17.5" r="2.8" fill="#10A760" />
    </svg>
  );
}

export function GitHubMark({ size = 14, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <path
        fill="#1C1D22"
        d="M12 2.5a9.5 9.5 0 0 0-3 18.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.5-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.2-.4-1.3.1-2.6 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.3.2 2.4.1 2.6.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A9.5 9.5 0 0 0 12 2.5Z"
      />
    </svg>
  );
}

export function DriveMark({ size = 14, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <path d="M9.5 4.5h5l6.5 11.2-2.5 4.3h-5L7 8.8l2.5-4.3Z" fill="#E5A915" />
      <path d="M9.5 4.5 3 15.7l2.5 4.3 6.5-11.2-2.5-4.3Z" fill="#10A760" />
      <path d="M5.5 20h13l2.5-4.3H8L5.5 20Z" fill="#286EF9" />
    </svg>
  );
}

export function DiscordMark({ size = 14, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="5" fill="#894EF0" />
      <circle cx="9.2" cy="12" r="1.7" fill="#FFFFFF" />
      <circle cx="14.8" cy="12" r="1.7" fill="#FFFFFF" />
    </svg>
  );
}

export function ProviderMark({ provider, size = 14 }: { provider: string; size?: number }) {
  if (provider === 'Google Meet') return <MeetMark size={size} />;
  if (provider === 'Zoom') return <ZoomMark size={size} />;
  if (provider === 'Microsoft Teams') return <TeamsMark size={size} />;
  return <Video className="h-3.5 w-3.5 text-cobalt" strokeWidth={1.75} />;
}

export function SourceAppMark({ app, size = 14 }: { app: string; size?: number }) {
  const lower = app.toLowerCase();
  if (lower.includes('chrome')) return <ChromeMark size={size} />;
  if (lower.includes('code')) return <VSCodeMark size={size} />;
  if (lower.includes('figma')) return <FigmaMark size={size} />;
  if (lower.includes('spotify')) return <SpotifyMark size={size} />;
  return <Terminal className="h-3.5 w-3.5 text-ink" strokeWidth={1.75} />;
}

export function DomainMark({ domain, size = 14 }: { domain: string; size?: number }) {
  const lower = domain.toLowerCase();
  if (lower.includes('github')) return <GitHubMark size={size} />;
  if (lower.includes('drive.google')) return <DriveMark size={size} />;
  if (lower.includes('discord')) return <DiscordMark size={size} />;
  if (lower.includes('figma')) return <FigmaMark size={size} />;
  return <Globe className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} />;
}
