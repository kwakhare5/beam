import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { SearchCategoryGroup } from '../src/ui/components/beam-shell/search/SearchCategoryGroup';

it('hides clipboard content while naming both actions', () => {
  const html = renderToStaticMarkup(React.createElement(SearchCategoryGroup, {
    category: 'clipboard', items: [{ hit: { category: 'clipboard', id: 'clip-1', payloadId: '1', title: 'sample private content', subtitle: 'Sample app' }, flatIndex: 0 }], selectedRowIndex: 0,
    eventMap: new Map(), clipMap: new Map(), shelfMap: new Map(), shelfPathSet: new Set<string>(), downloadMap: new Map(), trackMap: new Map(), isPlaying: false, onExecuteHit: () => {},
  }));
  expect(html).not.toContain('sample private content');
  expect(html).toContain('Clipboard item');
  expect(html).toContain('Copy');
  expect(html).toContain('Paste');
});
