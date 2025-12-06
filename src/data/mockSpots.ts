

export type Spot = {
    id: string;
    name: string;
    description: string;
    type: "cafe" | "stargazing" | "club" | "viewpoint";
    position: [number, number];
    vibe: "chill" | "energetic" | "romantic" | "spooky";
};

export const MOCK_SPOTS: Spot[] = [
    {
        id: "amd-1",
        name: "Sabarmati Riverfront",
        description: "Peaceful promenade perfect for a late-night walk.",
        type: "viewpoint",
        position: [23.0342, 72.5801],
        vibe: "romantic",
    },
    {
        id: "amd-2",
        name: "Manek Chowk",
        description: "Bustling street food market active until late night.",
        type: "cafe",
        position: [23.0229, 72.5896],
        vibe: "energetic",
    },
    {
        id: "amd-3",
        name: "Law Garden Night Market",
        description: "Vibrant market area with a lively night atmosphere.",
        type: "club",
        position: [23.0264, 72.5600],
        vibe: "chill",
    },
    {
        id: "amd-4",
        name: "Thol Bird Lake (Outskirts)",
        description: "Darker skies on the outskirts, good for spotting stars.",
        type: "stargazing",
        position: [23.1360, 72.4080],
        vibe: "spooky",
    },
];
