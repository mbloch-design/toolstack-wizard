import type { ReactNode } from "react";
import { SMALL_MARKS, useToolLogoSource, type LogoTool } from "@/lib/useToolLogoSource";
import styles from "./Logo.module.css";

export type LogoProps = {
  tool: LogoTool;
  /** Side of the tile, in pixels. */
  size?: 24 | 32 | 40 | 56;
  /** Our own files only (Storybook, visual tests). */
  localOnly?: boolean;
  /** A page that never shows letters: a pictogram stands in while no file answers (and while it loads, an empty tile). */
  fallback?: ReactNode;
};

/** Two letters that still say which tool it is: the first two words (Microsoft Dynamics: MD), the capitals of one word (CallTrackingMetrics: CT), or its first two letters (Vercel: Ve). */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length > 1) return (words[0][0] + words[1][0]).toUpperCase();
  const capitals = (words[0] ?? "").match(/[A-Z]/g) ?? [];
  if (capitals.length > 1) return capitals.slice(0, 2).join("");
  const word = words[0] ?? "?";
  return word.charAt(0).toUpperCase() + word.slice(1, 2);
}

/**
 * A tool's logo on its tile. When no file answers, the tile shows two letters of its name; while a file is still on
 * its way, those letters hold the tile, so it is never an empty square (17/11/2026).
 */
export default function Logo({ tool, size = 40, localOnly = false, fallback }: LogoProps) {
  const { src, shown, imgRef, loaded, loading, onLoad, onError } = useToolLogoSource(tool, size, !localOnly);
  return (
    // While a file loads, its letters are drawn by CSS (data-initial): decoration, never part of the tile's text.
    <span className={styles.tile} data-size={size} data-small={SMALL_MARKS.has(tool.slug || "") ? "" : undefined} data-initial={src && !loaded && !fallback ? initials(tool.name ?? "?") : undefined}>
      {src ? (
        <>
          {fallback && !loaded && <span className={styles.initial} aria-hidden="true">{fallback}</span>}
          <img ref={imgRef} key={src} src={shown} alt="" width={size} height={size} loading={loading} data-loading={loaded ? undefined : ""} className={styles.image} onLoad={onLoad} onError={onError} />
        </>
      ) : (
        <span className={styles.initial} aria-hidden="true">{fallback ?? initials(tool.name ?? "?")}</span>
      )}
    </span>
  );
}
