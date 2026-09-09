import { expect, it, vi } from 'vitest';
import { TodayBriefGrid } from '../src/ui/components/beam-shell/views/today/TodayBriefGrid';

it('does not activate a Today action on Shift-click', () => {
  const action = vi.fn();
  const grid = TodayBriefGrid({ tiles: [{ id: 'clipboard', icon: null, label: 'Paste', status: '', onExecute: action }], selectedRowIndex: 0 });
  const button = grid.props.children[1][0];
  button.props.onClick({ shiftKey: true });
  expect(action).not.toHaveBeenCalled();
  button.props.onClick({ shiftKey: false });
  expect(action).toHaveBeenCalledOnce();
});
