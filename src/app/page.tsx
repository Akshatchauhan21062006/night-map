import MapWrapper from "@/components/MapWrapper";
import Link from "next/link";

export default function Home() {
  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#050510]">
      <MapWrapper />

      {/* Floating Header / Controls */}
      <div className="absolute top-4 right-4 z-[1000] flex gap-2">
        <Link href="/login">
          <button className="glass-panel px-4 py-2 rounded-full text-xs font-bold text-neon-blue border border-neon-blue/20 hover:bg-neon-blue/10 transition-colors backdrop-blur-md">
            LOGIN
          </button>
        </Link>
      </div>

      <div className="absolute top-4 left-4 z-[1000] pointer-events-none">
        <h1 className="text-2xl font-bold text-glow-purple tracking-tighter drop-shadow-lg">Night Map</h1>
      </div>
    </div>
  );
}
