'use client';

import type { IconProps } from './types';

export function GoogleCalendarMark({ size = 16, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 512 512" width={size} height={size} fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <path d="M390.736 121.264H121.264V390.736H390.736V121.264Z" fill="#FFFFFF" />
      <path d="M390.736 512L512 390.736L451.368 380.392L390.736 390.736L379.67 446.196L390.736 512Z" fill="#EA4335" />
      <path d="M0 390.736V471.578C0 493.912 18.088 512 40.42 512H121.264L133.714 451.368L121.264 390.736L55.198 380.392L0 390.736Z" fill="#188038" />
      <path d="M512 121.264V40.42C512 18.088 493.912 0 471.58 0H390.736C383.36 30.072 379.671 52.2027 379.67 66.392C379.67 80.58 383.359 98.8707 390.736 121.264C417.556 128.944 437.767 132.784 451.368 132.784C464.969 132.784 485.18 128.945 512 121.264Z" fill="#1967D2" />
      <path d="M512 121.264H390.736V390.736H512V121.264Z" fill="#FBBC04" />
      <path d="M390.736 390.736H121.264V512H390.736V390.736Z" fill="#34A853" />
      <path d="M390.736 0H40.422C18.088 0 0 18.088 0 40.42V390.736H121.264V121.264H390.736V0Z" fill="#4285F4" />
      <path d="M182 204 C194 185 242 185 244 218 C246 238 228 252 206 254 C230 256 248 272 248 296 C248 328 194 332 180 310" stroke="#1967D2" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M280 214 L310 190 L310 322" stroke="#1967D2" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MeetMark({ size = 16, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 256 211" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <path fill="#00832D" d="m144.822 105.322 24.957 28.527 33.562 21.445 5.838-49.792-5.838-48.669-34.205 18.839z" />
      <path fill="#0066DA" d="M0 150.66v42.43c0 9.688 7.864 17.554 17.554 17.554h42.43l8.786-32.059-8.786-27.925-29.11-8.786z" />
      <path fill="#E94235" d="M59.984 0 0 59.984l30.876 8.765 29.108-8.765 8.626-27.545z" />
      <path fill="#2684FC" d="M.001 150.679h59.983V59.983H.001z" />
      <path fill="#00AC47" d="M241.659 25.398 203.34 56.834v98.46l38.477 31.558c5.76 4.512 14.186.4 14.186-6.922V32.18c0-7.403-8.627-11.495-14.345-6.781" />
      <path fill="#00AC47" d="M144.822 105.322v45.338H59.984v59.984h125.804c9.69 0 17.553-7.866 17.553-17.554v-37.796z" />
      <path fill="#FFBA00" d="M185.788 0H59.984v59.984h84.838v45.338l58.52-48.49V17.555c0-9.69-7.864-17.554-17.554-17.554" />
    </svg>
  );
}

export function ZoomMark({ size = 16, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <rect x="0.5" y="0.5" width="23" height="23" rx="6" fill="#0B5CFF" />
      <path fill="#FFFFFF" d="M4.5 9.2A1.7 1.7 0 0 1 6.2 7.5h6.6a2.7 2.7 0 0 1 2.7 2.7v4.6a1.7 1.7 0 0 1-1.7 1.7H7.2a2.7 2.7 0 0 1-2.7-2.7V9.2Zm12.1 1.4 3.1-2.2a.7.7 0 0 1 1.1.57v6.06a.7.7 0 0 1-1.1.57l-3.1-2.2v-2.8Z" />
    </svg>
  );
}

export function TeamsMark({ size = 16, className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <circle cx="19" cy="6.5" r="2.4" fill="#4B53BC" />
      <path fill="#4B53BC" d="M16.5 10.2h4.7a1.5 1.5 0 0 1 1.5 1.5v4.3a2.8 2.8 0 0 1-2.8 2.8h-3.4v-8.6Z" />
      <circle cx="12.7" cy="4.9" r="2.8" fill="#7B83EB" />
      <rect x="1.5" y="7.4" width="13.8" height="13" rx="2.6" fill="#5059C9" />
      <path d="M5.6 11.2h5.6M8.4 11.2v6" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}
