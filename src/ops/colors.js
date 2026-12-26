export const FLAVOUR_COLORS = [
  "#178843",
  "#b26d30",
  "#d0a03f",
  "#3d6d5b",
  "#8a5a44",
  "#6d8f4b",
  "#4f7294",
  "#9a5e7c",
];

export function flavourColor(index) {
  return FLAVOUR_COLORS[Math.abs(index) % FLAVOUR_COLORS.length];
}

export const CHART = {
  grid: "#e5e8e0",
  axis: "#778177",
  green: "#178843",
  greenSoft: "#c9e2d2",
  brown: "#b26d30",
  gold: "#d0a03f",
};
