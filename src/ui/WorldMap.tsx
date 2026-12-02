import { DISTRICTS, DISTRICT_CONNECTIONS } from "../game/districts";
import { DELIVERY_MISSION } from "../game/missions/deliveryMission";
import { WORLD_COLLECTIBLES } from "../game/collectibles";
import { useGameStore } from "../game/store";

interface WorldMapProps {
  onClose: () => void;
}

function mapX(x: number): number { return 300 + x; }
function mapY(z: number): number { return 300 + z; }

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
            <p>Seven research zones · provisional district layout</p>
          </div>
          <button className="map-close" onClick={onClose} aria-label="Close map">×</button>
        </header>
        <svg className="world-map-svg" viewBox="0 0 600 600" role="img" aria-label="Schematic map of the seven connected districts">
          <circle cx="300" cy="300" r="265" fill="#667b68" stroke="#d5c39c" strokeWidth="9" />
          <circle cx="300" cy="300" r="248" fill="none" stroke="#c5b28a" strokeWidth="2" strokeDasharray="5 7" />
          {DISTRICT_CONNECTIONS.map(([fromId, toId]) => {
            const from = DISTRICTS.find((district) => district.id === fromId);
            const to = DISTRICTS.find((district) => district.id === toId);
            if (!from || !to) return null;
            return (
              <line key={fromId + "-" + toId}
                x1={mapX(from.center[0])} y1={mapY(from.center[1])}
                x2={mapX(to.center[0])} y2={mapY(to.center[1])}
                stroke="#344247" strokeWidth="13" strokeLinecap="round" />
            );
          })}
          {DISTRICTS.map((district) => (
            <g key={district.id}>
              <line x1={mapX(district.center[0] - 54)} y1={mapY(district.center[1])}
                x2={mapX(district.center[0] + 54)} y2={mapY(district.center[1])}
                stroke="#47565a" strokeWidth="7" />
              <line x1={mapX(district.center[0])} y1={mapY(district.center[1] - 54)}
                x2={mapX(district.center[0])} y2={mapY(district.center[1] + 54)}
                stroke="#47565a" strokeWidth="7" />
            </g>
          ))}
          {DISTRICTS.map((district, index) => {
            const found = discovered.includes(district.id);
            return (
              <g key={district.id}>
                <circle cx={mapX(district.center[0])} cy={mapY(district.center[1])}
                  r="18" fill={district.color} stroke="#18272b" strokeWidth="3" />
                <text x={mapX(district.center[0])} y={mapY(district.center[1]) + 4}
                  textAnchor="middle" fontSize="12" fontWeight="900" fill="#142126">{index + 1}</text>
                <text x={mapX(district.center[0])} y={mapY(district.center[1]) + 34}
                  textAnchor="middle" fontSize="12" fontWeight="800" fill="#f5f0e5"
                  stroke="#26383b" strokeWidth="3" paintOrder="stroke">{district.name}</text>
                {found && <circle cx={mapX(district.center[0]) + 16} cy={mapY(district.center[1]) - 16}
                  r="5" fill="#e6c17d" stroke="#17272b" strokeWidth="1.5" />}
              </g>
            );
          })}
          {missionStatus === "available" && (
            <g>
              <circle cx={mapX(DELIVERY_MISSION.pickup[0])} cy={mapY(DELIVERY_MISSION.pickup[1])}
                r="10" fill="#e7b96e" stroke="#fff0c9" strokeWidth="3" />
              <text x={mapX(DELIVERY_MISSION.pickup[0]) + 15} y={mapY(DELIVERY_MISSION.pickup[1]) - 12}
                fontSize="11" fontWeight="800" fill="#fff0c9">START</text>
            </g>
          )}
          {missionStatus === "active" && (
            <g>
              <circle cx={mapX(DELIVERY_MISSION.destination[0])} cy={mapY(DELIVERY_MISSION.destination[1])}
                r="12" fill="#74d0d3" stroke="#e2ffff" strokeWidth="3" />
              <text x={mapX(DELIVERY_MISSION.destination[0]) + 16} y={mapY(DELIVERY_MISSION.destination[1]) - 14}
                fontSize="11" fontWeight="800" fill="#e2ffff">DELIVER</text>
            </g>
          )}
          {WORLD_COLLECTIBLES.filter((item) => !collected.includes(item.id)).map((item) => (
            <g key={item.id}>
              <circle cx={mapX(item.position[0])} cy={mapY(item.position[1])} r="6" fill="#f0c477" stroke="#fff0c9" strokeWidth="2" />
            </g>
          ))}
          <circle cx={mapX(player.x)} cy={mapY(player.z)} r="8" fill="#ffffff" stroke="#19282d" strokeWidth="4" />
          <circle cx={mapX(player.x)} cy={mapY(player.z)} r="15" fill="none" stroke="#ffffff" strokeWidth="1.5" opacity="0.8" />
        </svg>
        <footer className="map-legend">
          <span><i className="legend-player" /> You</span>
          <span><i className="legend-road" /> Main road</span>
          <span><i className="legend-discovery" /> Discovered district</span>
          <span><i className="legend-keepsake" /> Keepsake</span>
          <small>North ↑ · Provisional schematic · Not to scale · Layout pending research-led design</small>
        </footer>
      </section>
    </div>
  );
}
