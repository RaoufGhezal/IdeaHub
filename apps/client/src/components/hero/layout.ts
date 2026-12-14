/** Percentages of the hero: `from` is the collage and `to` is the grid. */
export interface Slot {
  from: { x: number; y: number; r: number };
  to: { x: number; y: number };
  tone: "light" | "dark" | "blue";
}

export const HERO_SLOTS: Slot[] = [
  { from: { x: 3, y: 13, r: -4 }, to: { x: 18.8, y: 27 }, tone: "light" },
  { from: { x: 8, y: 42, r: 3 }, to: { x: 40, y: 27 }, tone: "dark" },
  { from: { x: 4, y: 71, r: -2 }, to: { x: 18.8, y: 53 }, tone: "blue" },
  { from: { x: 76, y: 13, r: 4 }, to: { x: 61.2, y: 27 }, tone: "dark" },
  { from: { x: 72, y: 42, r: -3 }, to: { x: 40, y: 53 }, tone: "light" },
  { from: { x: 77, y: 71, r: 2 }, to: { x: 61.2, y: 53 }, tone: "dark" },
];
