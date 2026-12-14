/**
 * Loads a texture from /public without Suspense.
 *
 * drei's useTexture suspends and *throws* if an image fails, which would take
 * down the whole scene. This returns null until the image arrives (so the
 * scene renders immediately with plain materials) and stays null if loading
 * fails — the moon just looks a little flatter instead of crashing.
 */
import { useEffect, useState } from "react";
import * as THREE from "three";

type Options = {
  repeat?: number;
  color?: boolean; // colour maps are sRGB; normal maps are linear data
  anisotropy?: number;
};

export function useSafeTexture(path: string, { repeat, color = true, anisotropy = 4 }: Options = {}) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let cancelled = false;
    let loaded: THREE.Texture | null = null;
    new THREE.TextureLoader().load(
      `${import.meta.env.BASE_URL}${path}`,
      (tex) => {
        if (cancelled) return tex.dispose();
        if (color) tex.colorSpace = THREE.SRGBColorSpace;
        if (repeat) {
          tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
          tex.repeat.set(repeat, repeat);
        }
        tex.anisotropy = anisotropy;
        loaded = tex;
        setTexture(tex);
      },
      undefined,
      () => {
        if (!cancelled) setTexture(null);
      }
    );
    return () => {
      cancelled = true;
      loaded?.dispose();
    };
  }, [path, repeat, color, anisotropy]);

  return texture;
}
