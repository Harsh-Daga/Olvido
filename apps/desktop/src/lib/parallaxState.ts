/** Latest normalized pointer position (-1…1). Updated without React re-renders. */
let px = 0;
let py = 0;

export function setParallaxState(x: number, y: number): void {
  px = x;
  py = y;
}

export function getParallaxState(): { x: number; y: number } {
  return { x: px, y: py };
}
