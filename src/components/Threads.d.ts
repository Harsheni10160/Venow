import type { HTMLAttributes } from "react";

export interface ThreadsProps extends Omit<HTMLAttributes<HTMLDivElement>, "color"> {
  color?: string | [number, number, number];
  accentColor?: string | [number, number, number];
  amplitude?: number;
  distance?: number;
  enableMouseInteraction?: boolean;
  lineCount?: number;
  thickness?: number;
  softness?: number;
  speed?: number;
  waves?: number;
  split?: number;
  fray?: number;
  angle?: number;
  seed?: number;
  parting?: number;
  taper?: number;
  brightness?: number;
  fade?: number;
  opacity?: number;
  paused?: boolean;
}

declare const Threads: React.ComponentType<ThreadsProps>;
export default Threads;
