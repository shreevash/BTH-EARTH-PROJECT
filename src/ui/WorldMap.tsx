import { DISTRICTS } from "../game/districts";
import { DISTRICT_ROAD_PATHS } from "../game/roadNetwork";
import { WORLD_LOCAL_ROADS } from "../game/worldLayout";
import { WORLD_BOUNDS, MAINLAND_SHORELINE, GATEWAY_SHORELINE, NORTH_NECK_SHORELINE } from "../game/worldLayout";
import { DELIVERY_MISSION } from "../game/missions/deliveryMission";
import { WORLD_COLLECTIBLES } from "../game/collectibles";
import { useGameStore } from "../game/store";

interface WorldMapProps { onClose: () => void; }

const MAP_SCALE = 540 / (WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX);
function mapX(x: number): number { return 30 + (x - WORLD_BOUNDS.minX) * MAP_SCALE; }
function mapY(z: number): number { return 47.6 + (z - WORLD_BOUNDS.minZ) * MAP_SCALE; }
function landPath(points: [number, number][]): string {
  return points.map(([x, z], index) => (index === 0 ? "M " : "L ") + mapX(x) + " " + mapY(z)).join(" ") + " Z";
}
function roadPoints(points: [number, number][]): string {
  return points.map(([x, z]) => mapX(x) + "," + mapY(z)).join(" ");
}

export function WorldMap({ onClose }: WorldMapProps) {
  const player = useGameStore((state) => state.playerPosition);
  const discovered = useGameStore((state) => state.discoveredDistricts);
  const missionStatus = useGameStore((state) => state.deliveryMissionStatus);
  const collected = useGameStore((state) => state.collectedCollectibles);

  return (
    <div className="map-overlay" data-ui role="dialog" aria-modal="true" aria-label="World map">
      <section className="map-panel">
        <header className="map-header">
          <div>
            <span className="eyebrow">GTV 6 · REGION GUIDE</span>
            <h2>World Map</h2>
            <p>Approved coastal region · seven connected districts</p>
          </div>
          <button className="map-close" onClick={onClose} aria-label="Close map">×</button>
        </header>
        <svg className="world-map-svg" viewBox="0 0 600 600" role="img" aria-label="Map of the coastal mainland, sheltered inlet and seven districts">
          <rect x="0" y="0" width="600" height="600" fill="#4e8992" />
          <path d={landPath(MAINLAND_SHORELINE)} fill="#829276" stroke="#d5c39c" strokeWidth="5" strokeLinejoin="round" />
          <path d={landPath(GATEWAY_SHORELINE)} fill="#89977b" stroke="#d5c39c" strokeWidth="5" strokeLinejoin="round" />
          <path d={landPath(NORTH_NECK_SHORELINE)} fill="#829276" stroke="#d5c39c" strokeWidth="4" strokeLinejoin="round" />
          {DISTRICT_ROAD_PATHS.map((route) => (
            <polyline key={route.id} points={roadPoints(route.points)} fill="none"
              stroke="#26363b" strokeWidth={Math.max(2.5, route.width * MAP_SCALE * 0.72)}
              strokeLinecap="round" strokeLinejoin="round" />
          ))}
          {WORLD_LOCAL_ROADS.map((route) => (
            <polyline key={route.id} points={roadPoints(route.points)} fill="none"
              stroke="#68766d" strokeWidth={Math.max(1.4, route.width * MAP_SCALE * 0.72)}
              strokeLinecap="round" strokeLinejoin="round" />
          ))}
          {DISTRICTS.map((district) => (
            <g key={district.id}>
              <line x1={mapX(district.center[0] - 54)} y1={mapY(district.center[1])}
                x2={mapX(district.center[0] + 54)} y2={mapY(district.center[1])}
                stroke="#47565a" strokeWidth="2.2" />
              <line x1={mapX(district.center[0])} y1={mapY(district.center[1] - 54)}
                x2={mapX(district.center[0])} y2={mapY(district.center[1] + 54)}
                stroke="#47565a" strokeWidth="2.2" />
            </g>
          ))}
          {DISTRICTS.map((district, index) => {
            const found = discovered.includes(district.id);
            return (
              <g key={district.id}>
                <circle cx={mapX(district.center[0])} cy={mapY(district.center[1])}
                  r="8.5" fill={district.color} stroke="#18272b" strokeWidth="2" />
                <text x={mapX(district.center[0])} y={mapY(district.center[1]) + 3}
                  textAnchor="middle" fontSize="8" fontWeight="900" fill="#142126">{index + 1}</text>
                <text x={mapX(district.center[0])} y={mapY(district.center[1]) + 18}
                  textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#f5f0e5"
                  stroke="#26383b" strokeWidth="2" paintOrder="stroke">{district.name}</text>
                {found && <circle cx={mapX(district.center[0]) + 8} cy={mapY(district.center[1]) - 8}
                  r="3" fill="#e6c17d" stroke="#17272b" strokeWidth="1" />}
              </g>
            );
          })}
          {missionStatus === "available" && (
            <g>
              <circle cx={mapX(DELIVERY_MISSION.pickup[0])} cy={mapY(DELIVERY_MISSION.pickup[1])}
                r="6" fill="#e7b96e" stroke="#fff0c9" strokeWidth="2" />
              <text x={mapX(DELIVERY_MISSION.pickup[0]) + 9} y={mapY(DELIVERY_MISSION.pickup[1]) - 7}
                fontSize="8" fontWeight="800" fill="#fff0c9">START</text>
            </g>
          )}
          {missionStatus === "active" && (
            <g>
              <circle cx={mapX(DELIVERY_MISSION.destination[0])} cy={mapY(DELIVERY_MISSION.destination[1])}
                r="7" fill="#74d0d3" stroke="#e2ffff" strokeWidth="2" />
              <text x={mapX(DELIVERY_MISSION.destination[0]) + 9} y={mapY(DELIVERY_MISSION.destination[1]) - 7}
                fontSize="8" fontWeight="800" fill="#e2ffff">DELIVER</text>
            </g>
          )}
          {WORLD_COLLECTIBLES.filter((item) => !collected.includes(item.id)).map((item) => (
            <circle key={item.id} cx={mapX(item.position[0])} cy={mapY(item.position[1])}
              r="3.5" fill="#f0c477" stroke="#fff0c9" strokeWidth="1.2" />
          ))}
          <circle cx={mapX(player.x)} cy={mapY(player.z)} r="5" fill="#ffffff" stroke="#19282d" strokeWidth="2.5" />
          <circle cx={mapX(player.x)} cy={mapY(player.z)} r="9" fill="none" stroke="#ffffff" strokeWidth="1" opacity="0.8" />
        </svg>
        <footer className="map-legend">
          <span><i className="legend-player" /> You</span>
          <span><i className="legend-road" /> Main road</span>
          <span><i className="legend-discovery" /> Discovered district</span>
          <span><i className="legend-keepsake" /> Keepsake</span>
          <small>North ↑ · Approved coastal layout · Schematic, not to scale</small>
        </footer>
      </section>
    </div>
  );
}
