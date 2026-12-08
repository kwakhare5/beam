import { DEMO_PATH, type FeatureId } from '../content/site';
import { ShowcaseFrame } from './showcase-frame';

export function FeaturePreview({ id }: { id: FeatureId }) {
  return <ShowcaseFrame mode={id} title={`Beam ${id} interactive preview`} interactive />;
}

export function SearchShowcase() {
  return (
    <ShowcaseFrame
      mode="search"
      title="Beam Alt + Space search preview"
      interactive
      maxScale={1}
      initialScale={1}
      className="flex w-full justify-start lg:justify-end"
    />
  );
}

export function QuietExtraPreview() {
  return (
    <div aria-hidden="true" className="flex items-center justify-center sm:justify-end">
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
