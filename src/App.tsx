import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";

function WorldStage() {
  return (
    <>
      <color attach="background" args={["#101923"]} />
      <fog attach="fog" args={["#101923", 18, 80]} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[8, 14, 6]} intensity={2.2} />
    </>
  );
}

export default function App() {
  return (
    <main className="game-shell">
      <section className="world-view" aria-label="GTV 6 game viewport">
        <Canvas camera={{ position: [0, 4, 10], fov: 55 }} dpr={[1, 1.5]}>
          <Suspense fallback={null}>
            <WorldStage />
          </Suspense>
        </Canvas>
        <div className="intro-panel">
          <p className="eyebrow">OPEN-WORLD ACTION · PC + ANDROID</p>
          <h1>GTV <span>6</span></h1>
          <p className="status">Development foundation initialized</p>
          <p className="subtext">Original world. Original story. Built for the open road.</p>
        </div>
        <div className="build-tag">FOUNDATION BUILD 0.1.0</div>
      </section>
    </main>
  );
}
