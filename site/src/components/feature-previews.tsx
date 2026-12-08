import { DEMO_PATH, type FeatureId } from '../content/site';
import { ShowcaseFrame } from './showcase-frame';

export function FeaturePreview({ id }: { id: FeatureId }) {
  return <ShowcaseFrame mode={id} title={`Beam ${id} panel`} />;
}

export function SearchExtraPreview() {
  return (
    <ShowcaseFrame
      mode="search"
      title="Beam Alt + Space search"
      minWidth={200}
      padPx={0}
      maxScale={0.68}
      initialScale={0.5}
      className="relative w-full overflow-hidden rounded-xl bg-hover/65 py-1"
    />
  );
}

export function QuietExtraPreview() {
  return (
    <div
      aria-hidden="true"
      className="flex h-[76px] w-full items-center justify-center overflow-hidden rounded-xl border border-hairline bg-hover/65"
    >
      <iframe
        src={`${DEMO_PATH}?showcase=quiet`}
        title="Beam quiet mode"
        width={220}
        height={56}
        tabIndex={-1}
        className="pointer-events-none border-0 bg-transparent"
        style={{ colorScheme: 'dark' }}
      />
    </div>
  );
}
