'use client';

import { Pause, Play } from 'lucide-react';
import { Button, type ButtonSize } from './Button';

export function PlayPauseButton({
  playing,
  onClick,
  size = 'icon',
  className = '',
}: {
  playing: boolean;
  onClick: () => void;
  size?: ButtonSize;
  className?: string;
}) {
  const iconClass = size === 'xs-icon' ? 'h-3 w-3' : 'h-3.5 w-3.5';
  return (
    <Button
      variant="primary"
      tone="green"
      size={size}
      onClick={onClick}
      aria-label={playing ? 'Pause' : 'Play'}
      className={className}
    >
      {playing ? (
        <Pause className={iconClass} strokeWidth={1.75} />
      ) : (
        <Play className={iconClass} strokeWidth={1.75} />
      )}
    </Button>
  );
}
