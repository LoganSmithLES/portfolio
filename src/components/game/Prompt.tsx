/** Floating "[E] do the thing" label above an object, readable at any distance. */
import { Html } from "@react-three/drei";

export default function Prompt({ position, text }: { position: [number, number, number]; text: string }) {
  return (
    <Html center position={position} distanceFactor={10} zIndexRange={[20, 0]}>
      <div className="label whitespace-nowrap border border-ink/70 bg-[#0e0f11]/90 px-3 py-1.5 text-[11px] text-[#ebe8e1]">
        {text}
      </div>
    </Html>
  );
}
