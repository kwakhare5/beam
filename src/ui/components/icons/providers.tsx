import React from 'react';
import { Globe, Video } from 'lucide-react';
import {
  AppleMusicMark,
  ChromeMark,
  DiscordMark,
  DriveMark,
  FigmaMark,
  GitHubMark,
  MeetMark,
  SpotifyMark,
  TeamsMark,
  VSCodeMark,
  WindowsTerminalMark,
  YouTubeMark,
  ZoomMark,
} from './brands';

export function ProviderMark({ provider, size = 16 }: { provider: string; size?: number }) {
  if (provider === 'Google Meet') return <MeetMark size={size} />;
  if (provider === 'Zoom') return <ZoomMark size={size} />;
  if (provider === 'Microsoft Teams') return <TeamsMark size={size} />;
  return (
    <Video
      style={{ width: size, height: size }}
      className="shrink-0 text-cobalt"
      strokeWidth={1.75}
    />
  );
}

export function SourceAppMark({ app, size = 16 }: { app: string; size?: number }) {
  const lower = app.toLowerCase();
  if (lower.includes('chrome')) return <ChromeMark size={size} />;
  if (lower.includes('code')) return <VSCodeMark size={size} />;
  if (lower.includes('figma')) return <FigmaMark size={size} />;
  if (lower.includes('spotify')) return <SpotifyMark size={size} />;
  if (lower.includes('apple music')) return <AppleMusicMark size={size} />;
  if (lower.includes('youtube')) return <YouTubeMark size={size} />;
  if (lower.includes('terminal')) return <WindowsTerminalMark size={size} />;
  if (lower.includes('discord')) return <DiscordMark size={size} />;
  return <WindowsTerminalMark size={size} />;
}

export function DomainMark({ domain, size = 16 }: { domain: string; size?: number }) {
  const lower = domain.toLowerCase();
  if (lower.includes('github')) return <GitHubMark size={size} />;
  if (lower.includes('drive.google')) return <DriveMark size={size} />;
  if (lower.includes('discord')) return <DiscordMark size={size} />;
  if (lower.includes('figma')) return <FigmaMark size={size} />;
  if (lower.includes('youtube')) return <YouTubeMark size={size} />;
  if (lower.includes('meet.google')) return <MeetMark size={size} />;
  if (lower.includes('zoom')) return <ZoomMark size={size} />;
  if (lower.includes('teams.microsoft')) return <TeamsMark size={size} />;
  return (
    <Globe
      style={{ width: size, height: size }}
      className="shrink-0 text-muted"
      strokeWidth={1.75}
    />
  );
}
