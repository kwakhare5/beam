const STATS = [
  { value: 'Alt+Space', label: 'Opens right away from any app' },
  { value: 'On your PC', label: 'Your history stays private with you' },
  { value: 'Free', label: 'No account or subscription needed' },
];

export function TrustStrip() {
  return (
    <section aria-label="At a glance" className="bg-paper px-5 py-6 sm:px-8">
      <div className="mx-auto grid max-w-[1160px] gap-4 sm:grid-cols-3">
        {STATS.map((item) => (
          <div key={item.value} className="card-elevated bg-surface px-6 py-5 text-center sm:text-left">
            <div className="text-[22px] font-semibold tracking-[-0.03em] text-ink">{item.value}</div>
            <p className="mt-1 text-[13.5px] text-muted">{item.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
