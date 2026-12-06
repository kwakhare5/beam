import { expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { PlayPauseButton } from '../src/ui/components/ui/PlayPauseButton';

it('renders shared PlayPauseButton with matching aria-label', () => {
  const onClick = vi.fn();
  const pausedHtml = renderToStaticMarkup(createElement(PlayPauseButton, { playing: false, onClick }));
  expect(pausedHtml).toContain('aria-label="Play"');
  expect(pausedHtml).toContain('btn-green');

  const playingHtml = renderToStaticMarkup(createElement(PlayPauseButton, { playing: true, onClick }));
  expect(playingHtml).toContain('aria-label="Pause"');
  expect(playingHtml).toContain('btn-green');
});
