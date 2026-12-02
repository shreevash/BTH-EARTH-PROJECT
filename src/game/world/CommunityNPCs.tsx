import { COMMUNITY_NPCS } from "../communityNpcs";
import { useGameStore } from "../store";

const CLOTHING = ["#4c7180", "#b87955", "#6f8062", "#8b6e91", "#a68a5b", "#477b73", "#65778c"];

export function CommunityNPCs() {
  const talkedTo = useGameStore((state) => state.talkedToNpcIds);
  return (
    <group>
      {COMMUNITY_NPCS.map((npc, index) => {
        const met = talkedTo.includes(npc.id);
        return (
          <group key={npc.id} position={[npc.position[0], 0, npc.position[1]]}>
            <mesh position={[0, 0.86, 0]} castShadow>
              <capsuleGeometry args={[0.34, 0.78, 4, 8]} />
              <meshStandardMaterial color={met ? "#71847a" : CLOTHING[index]} roughness={0.82} />
            </mesh>
            <mesh position={[0, 1.62, 0]} castShadow>
              <sphereGeometry args={[0.23, 10, 8]} />
              <meshStandardMaterial color="#bd916f" roughness={0.9} />
            </mesh>
            <mesh position={[0, 2.08, 0]}>
              <sphereGeometry args={[0.24, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.48]} />
              <meshStandardMaterial color={index % 2 ? "#40372f" : "#332e2a"} roughness={1} />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <cylinderGeometry args={[0.52, 0.52, 0.08, 12]} />
              <meshStandardMaterial color={met ? "#738c80" : "#e4bd7c"} roughness={0.8} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
