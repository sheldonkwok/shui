import { PixelIcon } from "./PixelIcon.tsx";
import { vialAt } from "./vial-sprite.ts";

interface ThirstGaugeProps {
  ratio: number;
}

export function ThirstGauge({ ratio }: ThirstGaugeProps) {
  return <PixelIcon sprite={vialAt(ratio)} />;
}
