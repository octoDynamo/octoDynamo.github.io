/** Pixel art made of rectangles: [x, y, width, height, colour key]. */
type Rect = [number, number, number, number, "o" | "m" | "l" | "d" | "s" | "w"];

export const INK = "#1b1433";

export const shapes = {
  can: {
    icon: [5, 7],
    rects: [
      [3, 0, 10, 1, "o"], [2, 1, 12, 18, "o"], [3, 19, 10, 1, "o"],
      [3, 1, 10, 2, "s"], [3, 3, 10, 14, "m"], [3, 3, 2, 14, "l"], [11, 3, 2, 14, "d"],
      [3, 17, 10, 2, "s"], [4, 6, 8, 8, "w"],
    ],
  },
  bag: {
    icon: [5, 7],
    rects: [
      [2, 0, 12, 20, "o"], [1, 3, 14, 14, "o"], [3, 1, 10, 18, "m"], [2, 4, 12, 12, "m"],
      [2, 4, 2, 12, "l"], [12, 4, 2, 12, "d"], [3, 1, 10, 1, "s"], [3, 18, 10, 1, "s"],
      [4, 6, 8, 8, "w"],
    ],
  },
  box: {
    icon: [4, 8],
    rects: [
      [1, 1, 14, 19, "o"], [2, 2, 12, 17, "m"], [2, 2, 12, 2, "l"], [12, 4, 2, 15, "d"],
      [3, 7, 8, 8, "w"], [3, 16, 6, 1, "l"],
    ],
  },
  bottle: {
    icon: [5, 10],
    rects: [
      [5, 0, 6, 3, "o"], [6, 1, 4, 1, "s"], [5, 3, 6, 3, "o"], [6, 3, 4, 3, "m"],
      [3, 5, 10, 15, "o"], [4, 6, 8, 13, "m"], [4, 6, 2, 13, "l"], [10, 6, 2, 13, "d"],
      [4, 9, 8, 8, "w"],
    ],
  },
  carton: {
    icon: [4, 10],
    rects: [
      [4, 0, 8, 3, "o"], [5, 1, 6, 1, "s"], [3, 2, 10, 4, "o"], [4, 3, 8, 2, "l"],
      [2, 5, 12, 15, "o"], [3, 6, 10, 13, "m"], [11, 6, 2, 13, "d"], [3, 9, 8, 8, "w"],
    ],
  },
} satisfies Record<string, { icon: number[]; rects: Rect[] }>;

export const icons = {
  eye: [".XXXX.", "X....X", "X.XX.X", "X.XX.X", "X....X", ".XXXX."],
  flag: ["XXXXX.", "XXXXXX", "XXXXX.", "X.....", "X.....", "X....."],
  tick: [".....X", "....XX", "X..XX.", "XXXX..", ".XX...", "......"],
  people: ["XX..XX", "XX..XX", "......", "XXXXXX", "XXXXXX", "XX..XX"],
  bulb: [".XXXX.", "XX..XX", "XX..XX", ".XXXX.", "..XX..", "..XX.."],
  bolt: ["...XX.", "..XX..", ".XXXX.", "...XX.", "..XX..", ".XX..."],
  mountain: ["......", "..X...", ".XXX..", ".XXXX.", "XXXXXX", "XXXXXX"],
  A: ["..XX..", ".X..X.", "XX..XX", "XXXXXX", "XX..XX", "XX..XX"],
  F: ["XXXXX.", "XX....", "XXXX..", "XX....", "XX....", "XX...."],
  E: ["XXXXX.", "XX....", "XXXX..", "XX....", "XX....", "XXXXX."],
  ball: [".XXXX.", "XX..XX", "X.XX.X", "X.XX.X", "XX..XX", ".XXXX."],
  pad: ["......", ".XXXX.", "X.XX.X", "XXXXXX", "XX..XX", "X....X"],
  note: ["..XXXX", "..X..X", "..X..X", "..X..X", "XXX.XX", "XXX.XX"],
  book: ["XX..XX", "X.XX.X", "X.XX.X", "X.XX.X", "XXXXXX", "..XX.."],
  shield: ["XXXXXX", "XX.XXX", "X...XX", "XX.XXX", ".XXXX.", "..XX.."],
  map: ["XX..XX", "XX..XX", "......", "XXX.XX", "XXX.XX", "....XX"],
  key: [".XX...", "X..X..", "X..XXX", ".XX..X", "....XX", "......"],
  robot: ["..XX..", "XXXXXX", "X.XX.X", "XXXXXX", "X....X", "XXXXXX"],
  chat: ["XXXXXX", "X....X", "X.XX.X", "XXXXXX", ".XX...", ".X...."],
  chain: ["XXX...", "X.X...", "XXXXX.", "..X.XX", "..XX.X", "...XXX"],
  clock: [".XXXX.", "X.X..X", "X.X..X", "X.XX.X", "X....X", ".XXXX."],
  mail: ["XXXXXX", "XX..XX", "X.XX.X", "X....X", "XXXXXX", "......"],
  arrows: ["...X..", "XXXXX.", "...X..", "..X...", ".XXXXX", "..X..."],
  coin: [".XXXX.", "XX..XX", "X.XXXX", "X.XXXX", "XX..XX", ".XXXX."],
  bug: ["X.XX.X", ".XXXX.", "XXXXXX", ".XXXX.", "XXXXXX", "X.XX.X"],
} satisfies Record<string, string[]>;

export type ShapeName = keyof typeof shapes;
export type IconName = keyof typeof icons;
export type Pack = { shape: ShapeName; icon: IconName; color: string };

export const packFill = (color: string) => ({
  o: INK, m: color, l: "#ffffff66", d: "#1b143340", s: "#d5dbe8", w: "#fff8e6",
});

/** [colour, SVG path] pairs. */
export const cashierArt: [string, string][] = [
  ["#1b1433", "M6 1h12v2h2v11h-2v2h-2v2h5v2h2v4H1v-4h2v-2h5v-2H6v-2H4V3h2z"],
  ["#c98a5b", "M6 7h12v7h-2v2H8v-2H6zM10 16h4v3h-4z"],
  ["#a86d42", "M16 7h2v7h-2zM10 16h4v1h-4z"],
  ["#e8394a", "M6 3h12v3H6zM5 5h16v2H5z"],
  ["#ffffff", "M8 9h3v2H8zM13 9h3v2h-3zM10 13h4v1h-4z"],
  ["#1b1433", "M9 9h1v2H9zM14 9h1v2h-1z"],
  ["#1aa67d", "M3 20h18v4H3z"],
  ["#fff8e6", "M9 19h6v5H9z"],
];

export const catArt: [string, string][] = [
  ["#1b1433", "M9 11h16v14H9zM21 3h14v12H21zM21 0h4v3h-4zM31 0h4v3h-4zM3 19h6v6H3zM0 11h4v10H0z"],
  ["#ff9d3c", "M11 13h13v10H11zM23 5h10v8H23zM5 21h5v2H5z"],
  ["#fff8e6", "M27 10h6v3h-6zM19 19h4v4h-4z"],
  ["#1b1433", "M25 7h2v2h-2zM30 7h2v2h-2z"],
  ["#d9762a", "M13 13h2v5h-2zM17 13h2v4h-2zM26 5h1v2h-1z"],
];
