import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { SearchCategoryGroup } from '../src/ui/components/beam-shell/search/SearchCategoryGroup';

it('shows distinct bounded clipboard previews and names both actions', () => {
  const html = renderToStaticMarkup(React.createElement(SearchCategoryGroup, {
    category: 'clipboard', items: [
      { hit: { category: 'clipboard', id: 'clip-1', payloadId: '1', title: 'Sample grocery list ' + 'x'.repeat(100), subtitle: 'Sample app' }, flatIndex: 0 },
      { hit: { category: 'clipboard', id: 'clip-2', payloadId: '2', title: 'Sample meeting notes', subtitle: 'Sample app' }, flatIndex: 1 },
    ], selectedRowIndex: 0,
    eventMap: new Map(), clipMap: new Map(), shelfMap: new Map(), shelfPathSet: new Set<string>(), downloadMap: new Map(), trackMap: new Map(), isPlaying: false, onExecuteHit: () => {},
  }));
  expect(html).toContain('Sample grocery list');
  expect(html).toContain('Sample meeting notes');
  expect(html).not.toContain('x'.repeat(100));
  expect(html).toContain('Copy');
  expect(html).toContain('Paste');
});
