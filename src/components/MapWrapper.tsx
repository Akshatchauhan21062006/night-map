"use client";

import dynamic from "next/dynamic";

const Map = dynamic(() => import("./Map"), {
    ssr: false,
    loading: () => <div className="w-full h-full flex items-center justify-center bg-white/5 text-zinc-500 animate-pulse">Loading map data...</div>
});

export default function MapWrapper() {
    return <Map />;
}
