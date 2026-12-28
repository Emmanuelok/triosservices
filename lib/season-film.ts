// The two masters share the same edit. Frame 308 cuts to the porch, still part of moving.
export const reel = {
  wide: '/films/avalon-hd-v2.mp4',
  tall: '/films/avalon-portrait-v2.mp4',
  light: '/films/trios-seasons-mobile-v1.mp4',
  poster: '/films/trios-seasons-poster-v1.webp',
  fps: 24,
  frames: 361,
} as const;

export const chapters = [
  { label: 'Snow clearing', frame: 0 },
  { label: 'Lawn care', frame: 59 },
  { label: 'Yard cleanup', frame: 118 },
  { label: 'Windows', frame: 183 },
  { label: 'Moving', frame: 237 },
] as const;

export function filmPosition(seconds: number) {
  const frame = Math.max(0, Math.min(reel.frames, seconds * reel.fps));
  let index = 0;
  while (index + 1 < chapters.length && frame >= chapters[index + 1].frame) index++;
  const first = chapters[index].frame;
  const last = chapters[index + 1]?.frame ?? reel.frames;
  return { index, fraction: (frame - first) / (last - first) };
}
