import {
  GoogleCalendarMark,
  MeetMark,
  SpotifyMark,
  TeamsMark,
  Windows11Mark,
  ZoomMark,
} from '@ui/components/icons';
import { WORKS_WITH_ITEMS } from '../../content/site';

const APP_ICON: Record<(typeof WORKS_WITH_ITEMS)[number], React.ComponentType<{ size?: number; className?: string }>> = {
  'Google Calendar': GoogleCalendarMark,
  'Google Meet': MeetMark,
  Zoom: ZoomMark,
  'Microsoft Teams': TeamsMark,
  Spotify: SpotifyMark,
  'Windows Media': Windows11Mark,
};

export function WorksWithStrip() {
  return (
    <section aria-label="Compatible apps" className="bg-site-canvas px-5 pb-14 pt-2 sm:px-8 sm:pb-18">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-4 text-center">
        <p className="text-[13px] font-medium text-site-muted">
          Works with the apps you already use
        </p>
        <ul className="flex flex-wrap items-center justify-center gap-2">
          {WORKS_WITH_ITEMS.map((item) => {
            const Icon = APP_ICON[item];
            return (
              <li
                key={item}
                className="surface-card inline-flex h-9 items-center gap-2 rounded-xl px-3.5 text-[13px] font-medium text-site-body transition-transform duration-200 hover:-translate-y-0.5 hover:text-site-ink"
              >
                <Icon size={15} />
                <span>{item}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
