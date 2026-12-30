import { CalendarDays, Clipboard, Clock3, Files, Music2 } from 'lucide-react';
import type { BeamView } from '@ui/components/beam-shell/types';

export type FeatureViewId = Exclude<BeamView, 'settings'>;

export interface BentoFeatureStyle {
  icon: typeof Clock3;
  badge: string;
  well: string;
  span: string;
  large?: boolean;
}

export const BENTO_CONFIG: Record<FeatureViewId, BentoFeatureStyle> = {
  today: {
    icon: Clock3,
    badge: 'bg-feature-today-bg text-[#B45309] border-[#FDE68A]',
    well: 'well-subtle-amber',
    span: 'md:col-span-6 lg:col-span-5',
    large: true,
  },
  calendar: {
    icon: CalendarDays,
    badge: 'bg-feature-calendar-bg text-[#1D4ED8] border-blue-light',
    well: 'well-subtle-blue',
    span: 'md:col-span-6 lg:col-span-7',
    large: true,
  },
  files: {
    icon: Files,
    badge: 'bg-feature-files-bg text-[#BE123C] border-[#FECDD3]',
    well: 'well-subtle-rose',
    span: 'md:col-span-6 lg:col-span-4',
  },
  clipboard: {
    icon: Clipboard,
    badge: 'bg-[#F5F5F7] text-[#1D1D1F] border-[#E5E5EA]',
    well: 'well-subtle-graphite',
    span: 'md:col-span-6 lg:col-span-4',
  },
  music: {
    icon: Music2,
    badge: 'bg-feature-music-bg text-[#15803D] border-[#BBF7D0]',
    well: 'well-subtle-green',
    span: 'md:col-span-12 lg:col-span-4',
  },
};
