import { WORLD_ROAD_PATHS } from "./worldLayout";

export type Point = [number, number];
export interface DistrictRoadPath {
  id: string;
  fromId: string;
  toId: string;
  width: number;
  kind: "arterial" | "rural" | "bridge";
  points: Point[];
}

// Roads use the approved authored centrelines. Keeping this as shared data makes
// the 3D world, traffic and map overlay agree on every route and junction.
export const DISTRICT_ROAD_PATHS: DistrictRoadPath[] = WORLD_ROAD_PATHS;
