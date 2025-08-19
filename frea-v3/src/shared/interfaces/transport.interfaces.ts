// src/shared/interfaces/transport.interfaces.ts

export interface BusStop {
  name: string;
  distance: number;
}

export interface TubeStation {
  id: string;
  name: string;
  distance: number;
  lines: string[];
  destinations?: DestinationEstimate[];
  walkTime_mins?: number;
}

export interface DestinationEstimate {
  to: string;
  time_min: number;
}
