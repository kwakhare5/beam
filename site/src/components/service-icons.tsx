import React from 'react';
import { Globe, Terminal, Video } from 'lucide-react';

interface IconProps {
  size?: number;
  className?: string;
}

export function Windows11Mark({ size = 15, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <rect x="2" y="2" width="9.3" height="9.3" rx="1.2" fill="currentColor" />
      <rect x="12.7" y="2" width="9.3" height="9.3" rx="1.2" fill="currentColor" />
      <rect x="2" y="12.7" width="9.3" height="9.3" rx="1.2" fill="currentColor" />
      <rect x="12.7" y="12.7" width="9.3" height="9.3" rx="1.2" fill="currentColor" />
    </svg>
  );
}

export function SpotifyMark({ size = 16, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" fill="#10A760" />
      <path
        d="M16.9 10.6c-3.1-1.8-8.2-2-11.1-1.1a.9.9 0 1 1-.5-1.7c3.4-1 9.1-.8 12.6 1.3a.9.9 0 0 1-.9 1.5Zm-.1 2.9c-.2.4-.7.5-1.1.3-2.6-1.6-6.5-2-9.5-1.1-.4.1-.9-.1-1-.5-.1-.4.1-.9.5-1 3.5-1.1 7.8-.6 10.8 1.2.4.2.5.7.3 1.1Zm-1.2 2.8c-.2.3-.6.4-.9.2-2.2-1.4-5-1.7-8.3-.9-.3.1-.7-.1-.8-.5-.1-.3.1-.7.5-.8 3.6-.8 6.7-.5 9.2 1.1.3.2.4.6.3.9Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function GoogleCalendarMark({ size = 16, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <path d="M18 4H6a2 2 0 0 0-2 2v12h2V6h12V4Z" fill="#4285F4" />
      <path d="M18 4v14H6v2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Z" fill="#1967D2" />
      <rect x="6" y="6" width="12" height="12" fill="#FFFFFF" />
      <path d="M18 18v2h-2l4-4v2a2 2 0 0 1-2 2Z" fill="#EA4335" />
      <path d="M20 6v10h-2V6h2Z" fill="#FBBC04" />
      <path d="M6 18h10v2H6v-2Z" fill="#34A853" />
      <text
        x="12"
        y="15"
        textAnchor="middle"
        fontSize="8.2"
        fontWeight="700"
        fill="#1967D2"
        fontFamily="Inter, system-ui, sans-serif"
      >
        31
      </text>
    </svg>
  );
}

export function MeetMark({ size = 15, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <path d="M14 12v4.5a1.5 1.5 0 0 1-1.5 1.5H5.8L4 14.5h10V12Z" fill="#0066DA" />
      <path d="M14 7.5V12H4V7.5A1.5 1.5 0 0 1 5.5 6h7A1.5 1.5 0 0 1 14 7.5Z" fill="#00AC47" />
      <path d="M14 9.5 19.5 5.2A1 1 0 0 1 21 6v12a1 1 0 0 1-1.5.8L14 14.5v-5Z" fill="#00832D" />
      <path d="M4 14.5 7.5 18H4v-3.5Z" fill="#EA4335" />
      <path d="M14 6h1.5L14 7.5V6Z" fill="#FFBA00" />
    </svg>
  );
}

export function ZoomMark({ size = 15, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="4.5" fill="#2D8CFF" />
      <path
        d="M5.5 9.2A1.2 1.2 0 0 1 6.7 8h6.1A2.2 2.2 0 0 1 15 10.2v4.6a1.2 1.2 0 0 1-1.2 1.2H7.7A2.2 2.2 0 0 1 5.5 13.8V9.2Z"
        fill="#FFFFFF"
      />
      <path d="m16 10.4 3-2.1v7.4l-3-2.1v-3.2Z" fill="#FFFFFF" />
    </svg>
  );
}

export function TeamsMark({ size = 15, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <circle cx="17.8" cy="7.2" r="2.1" fill="#4B53BC" />
      <path d="M16 10.5h4.2a1.3 1.3 0 0 1 1.3 1.3v3.7a2.5 2.5 0 0 1-2.5 2.5H16v-7.5Z" fill="#4B53BC" />
      <circle cx="12.5" cy="5.8" r="2.3" fill="#6264A7" />
      <rect x="3" y="8" width="12.5" height="11.5" rx="2.5" fill="#5059C9" />
      <path d="M6.8 11.4h4.9M9.25 11.4v5.2" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

export function ChromeMark({ size = 14, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="#FFFFFF" />
      <path d="M12 2.5a9.5 9.5 0 0 1 8.4 5H12Z" fill="#EA4335" />
      <path d="M3.6 7.5A9.5 9.5 0 0 0 12 21.5l4.2-7.2L12 12Z" fill="#34A853" />
      <path d="M20.4 7.5H12l4.2 6.8L12 21.5a9.5 9.5 0 0 0 8.4-14Z" fill="#FBBC04" />
      <circle cx="12" cy="12" r="4.3" fill="#FFFFFF" />
      <circle cx="12" cy="12" r="3.1" fill="#4285F4" />
    </svg>
  );
}

export function VSCodeMark({ size = 14, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <path d="M17.2 2.8 21 4.6v14.8l-3.8 1.8-9.8-9.2 9.8-9.2Z" fill="#007ACC" />
      <path d="M3.2 8.2 5.4 6.8 17.2 17.5V21.2L8.4 13.3 4.8 16.5 3.2 15.3l3.1-3.3-3.1-3.8Z" fill="#1F9CF0" />
      <path d="M17.2 2.8 5.4 17.2 3.2 15.8 17.2 6.4V2.8Z" fill="#0065A9" />
    </svg>
  );
}

export function FigmaMark({ size = 14, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <path d="M9.2 3.5h2.8v5.6H9.2a2.8 2.8 0 0 1 0-5.6Z" fill="#F24E1E" />
      <path d="M12 3.5h2.8a2.8 2.8 0 0 1 0 5.6H12V3.5Z" fill="#FF7262" />
      <path d="M9.2 9.1h2.8v5.6H9.2a2.8 2.8 0 0 1 0-5.6Z" fill="#A259FF" />
      <circle cx="14.8" cy="11.9" r="2.8" fill="#1ABCFE" />
      <path d="M9.2 14.7h2.8v2.8a2.8 2.8 0 1 1-2.8-2.8Z" fill="#0ACF83" />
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
      <path d="M9.5 4.5h5l6.5 11.2-2.5 4.3h-5L7 8.8l2.5-4.3Z" fill="#FBBC04" />
      <path d="M9.5 4.5 3 15.7l2.5 4.3 6.5-11.2-2.5-4.3Z" fill="#0F9D58" />
      <path d="M5.5 20h13l2.5-4.3H8L5.5 20Z" fill="#4285F4" />
    </svg>
  );
}

export function DiscordMark({ size = 14, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      <path
        fill="#5865F2"
        d="M19.5 6.4A15.4 15.4 0 0 0 15.7 5c-.2.3-.4.7-.5 1a14 14 0 0 0-4.4 0c-.1-.3-.3-.7-.5-1a15.4 15.4 0 0 0-3.8 1.4C4.1 10 3.5 13.5 3.8 17a15.6 15.6 0 0 0 4.7 2.4c.4-.5.7-1.1 1-1.7-.5-.2-1-.5-1.5-.8.1-.1.3-.2.4-.3 2.9 1.3 6.1 1.3 9 0 .1.1.3.2.4.3-.5.3-1 .6-1.5.8.3.6.6 1.2 1 1.7a15.6 15.6 0 0 0 4.7-2.4c.4-4-.6-7.5-2.5-10.6ZM9.6 14.8c-.9 0-1.6-.8-1.6-1.8s.7-1.8 1.6-1.8 1.6.8 1.6 1.8c0 1-.7 1.8-1.6 1.8Zm4.8 0c-.9 0-1.6-.8-1.6-1.8s.7-1.8 1.6-1.8 1.6.8 1.6 1.8c0 1-.7 1.8-1.6 1.8Z"
      />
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
