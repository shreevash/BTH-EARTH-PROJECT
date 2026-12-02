import { DELIVERY_MISSION } from "../game/missions/deliveryMission";
import { SIDE_MISSIONS } from "../game/missions/sideMissions";
import { useGameStore } from "../game/store";

interface MissionJournalProps {
  onClose: () => void;
}

export function MissionJournal({ onClose }: MissionJournalProps) {
  const deliveryStatus = useGameStore((state) => state.deliveryMissionStatus);
  const activeSideMissionId = useGameStore((state) => state.activeSideMissionId);
  const completedSideMissionIds = useGameStore((state) => state.completedSideMissionIds);
  const credits = useGameStore((state) => state.credits);
  const activeSideMission = SIDE_MISSIONS.find((mission) => mission.id === activeSideMissionId);
  const sideCompleted = completedSideMissionIds.length;
  const completedCount = sideCompleted + Number(deliveryStatus === "completed");
  const totalCount = SIDE_MISSIONS.length + 1;
  const activeTitle = activeSideMission?.title ?? (deliveryStatus === "active" ? DELIVERY_MISSION.title : null);
  const activeObjective = activeSideMission?.objective ?? (deliveryStatus === "active"
    ? "Deliver the sealed parcel to the Sunline Coast pier."
    : null);

  const statusLabel = (status: "available" | "active" | "completed") =>
    status === "completed" ? "COMPLETED" : status === "active" ? "IN PROGRESS" : "AVAILABLE";

  return (
    <div className="journal-overlay" data-ui role="dialog" aria-modal="true" aria-labelledby="journal-title">
      <section className="journal-panel">
        <header className="journal-header">
          <div>
            <span className="eyebrow">GTV 6 · FIELD NOTES</span>
            <h2 id="journal-title">Mission Journal</h2>
            <p>Your tasks, current objective and completed rewards.</p>
          </div>
          <button className="journal-close" onClick={onClose} aria-label="Close mission journal">×</button>
        </header>

        <div className="journal-summary">
          <div>
            <span>CAMPAIGN TASKS</span>
            <strong>{completedCount} / {totalCount}</strong>
          </div>
          <div className="journal-progress"><span style={{ width: (completedCount / totalCount * 100) + "%" }} /></div>
          <div className="journal-wallet"><span>AVAILABLE CREDITS</span><strong>{credits}</strong></div>
        </div>

        <section className="journal-active">
          <span className="eyebrow">CURRENT OBJECTIVE</span>
          {activeTitle ? (
            <>
              <strong>{activeTitle}</strong>
              <p>{activeObjective}</p>
            </>
          ) : (
            <>
              <strong>No mission in progress</strong>
              <p>Explore the region and visit a mission marker to accept your next task.</p>
            </>
          )}
        </section>

        <div className="journal-list-heading"><strong>MISSION LIST</strong><span>{totalCount} TASKS</span></div>
        <div className="journal-missions">
          <article className="journal-mission">
            <div className="journal-mission-copy">
              <strong>{DELIVERY_MISSION.title}</strong>
              <p>{DELIVERY_MISSION.description}</p>
              <small>Reward · {DELIVERY_MISSION.rewardCredits} credits</small>
            </div>
            <span className={"journal-status " + deliveryStatus}>{statusLabel(deliveryStatus)}</span>
          </article>
          {SIDE_MISSIONS.map((mission) => {
            const completed = completedSideMissionIds.includes(mission.id);
            const active = activeSideMissionId === mission.id;
            const status = completed ? "completed" : active ? "active" : "available";
            return (
              <article className="journal-mission" key={mission.id}>
                <div className="journal-mission-copy">
                  <strong>{mission.title}</strong>
                  <p>{completed ? mission.description : active ? mission.objective : mission.description}</p>
                  <small>Reward · {mission.rewardCredits} credits</small>
                </div>
                <span className={"journal-status " + status}>{statusLabel(status)}</span>
              </article>
            );
          })}
        </div>
        <p className="journal-footnote">Mission progress and earned credits are saved in this browser.</p>
      </section>
    </div>
  );
}
