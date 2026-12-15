import type { CSSProperties } from "react";

export type ShapeGridShape =
  | "square"
  | "tile"
  | "hexagon"
  | "triangle"
  | "diamond"
  | "circle"
  | "cross"
  | "dot";

export type ShapeGridDirection =
  | "right"
  | "left"
  | "up"
  | "down"
  | "diagonal"
  | "none";

export interface ShapeGridProps {
  shape?: ShapeGridShape;
  cellSize?: number;
  lineWidth?: number;
  direction?: ShapeGridDirection;
  speed?: number;
  lineColor?: string;
  hoverColor?: string;
  hoverFillColor?: string;
  fillOpacity?: number;
  rainbow?: boolean;
  tiltX?: number;
  tiltY?: number;
  radius?: number;
  trail?: number;
  glow?: number;
  twinkle?: number;
  fade?: number;
  clickCascade?: boolean;
  intro?: boolean;
  opacity?: number;
  backgroundColor?: string;
  paused?: boolean;
  dpr?: number;
  className?: string;
  style?: CSSProperties;
}

declare function ShapeGrid(props: ShapeGridProps): React.JSX.Element;

export default ShapeGrid;
