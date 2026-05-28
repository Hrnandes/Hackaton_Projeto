'use client';

import { useState } from 'react';
import { Button } from '@op/ui';

export function HeatmapToggle({ onChange }: { onChange?: (enabled: boolean) => void }) {
  const [enabled, setEnabled] = useState(true);
  return (
    <Button
      variant={enabled ? 'secondary' : 'ghost'}
      onClick={() => {
        const next = !enabled;
        setEnabled(next);
        onChange?.(next);
      }}
    >
      {enabled ? 'Ocultar heatmap' : 'Mostrar heatmap'}
    </Button>
  );
}
