const STEPS = [
  {
    step: '1',
    title: 'Rests above your taskbar',
    detail: 'Small pill stays out of the way and hides during fullscreen apps.',
    cue: 'beam',
  },
  {
    step: '2',
    title: 'Open from anywhere',
    detail: 'Click the pill or press Alt+Space to check meetings, clips, files, or music.',
    cue: 'Alt+Space',
  },
  {
    step: '3',
    title: 'Right back to work',
    detail: 'Paste a clip, join a call, or start a timer — then press Esc to tuck it away.',
    cue: 'Esc',
  },
];

export function HowItWorksStrip() {
  return (
    <section aria-label="How Beam works" className="bg-paper px-5 pb-6 pt-4 sm:px-8 sm:pb-10">
      <div className="mx-auto max-w-[1160px]">
        <h2 className="mb-5 text-[22px] font-semibold tracking-[-0.025em] text-ink sm:text-[26px]">
          Out of sight until you need it.
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
        {STEPS.map((item) => (
          <div key={item.step} className="card-elevated flex flex-col justify-between gap-4 bg-surface p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-paper text-[12px] font-semibold tabular-nums text-ink ring-1 ring-black/[0.06]">
                {item.step}
              </span>
              {item.cue === 'beam' ? (
                <span className="pill-rest inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-semibold text-white">
                  beam
                </span>
              ) : (
                <kbd className="kbd-cap">{item.cue}</kbd>
              )}
            </div>
            <div>
              <h3 className="text-[15.5px] font-semibold tracking-[-0.015em] text-ink">{item.title}</h3>
              <p className="mt-1 text-[14px] leading-relaxed text-primary">{item.detail}</p>
            </div>
          </div>
        ))}
        </div>
      </div>
    </section>
  );
}
