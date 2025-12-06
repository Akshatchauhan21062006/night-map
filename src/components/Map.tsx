"use client";

import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";
import L from "leaflet";
import "leaflet-routing-machine";
import { useEffect, useState, useRef } from "react";
import { Locate, Coffee, Music, Star, Eye, Navigation } from "lucide-react";
import { MOCK_SPOTS, Spot } from "@/data/mockSpots";
import { renderToStaticMarkup } from "react-dom/server";
import { collection, getDocs, query } from "firebase/firestore";
import { db } from "@/lib/firebase";

// Fix for default marker icon missing
const iconFix = () => {
    // @ts-ignore
    delete L.Icon.Default.prototype._getIconUrl;

    try {
        L.Icon.Default.mergeOptions({
            iconRetinaUrl:
                "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
            iconUrl:
                "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
            shadowUrl:
                "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
        });
    } catch (e) {
        console.error("Leaflet Icon Fix Error", e);
    }
};

const getIconForType = (type: Spot["type"]) => {
    switch (type) {
        case "cafe": return <Coffee size={16} />;
        case "club": return <Music size={16} />;
        case "stargazing": return <Star size={16} />;
        case "viewpoint": return <Eye size={16} />;
        default: return <Locate size={16} />;
    }
};

const createCustomIcon = (type: Spot["type"]) => {
    const iconMarkup = renderToStaticMarkup(
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-black border-2 border-neon-blue text-neon-blue shadow-[0_0_10px_rgba(0,232,255,0.5)]">
            {getIconForType(type)}
        </div>
    );

    return L.divIcon({
        html: iconMarkup,
        className: "custom-marker",
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32]
    });
};

function LocateControl() {
    const map = useMap();

    const handleLocate = () => {
        map.locate({
            setView: true,
            maxZoom: 16,
            enableHighAccuracy: true
        });
    };

    return (
        <div className="leaflet-bottom leaflet-right">
            <div className="leaflet-control leaflet-bar">
                <button
                    onClick={handleLocate}
                    className="flex h-10 w-10 items-center justify-center bg-black text-neon-blue border border-neon-blue/30 hover:bg-zinc-900 transition-colors cursor-pointer"
                    title="Locate Me"
                >
                    <Locate size={20} />
                </button>
            </div>
        </div>
    );
}

function LocationHandler({ onLocationFound }: { onLocationFound: (latlng: L.LatLng) => void }) {
    const map = useMap();
    const [position, setPosition] = useState<L.LatLng | null>(null);

    useEffect(() => {
        const handleLocationFound = (e: L.LocationEvent) => {
            console.log("Location found:", e.latlng);
            setPosition(e.latlng);
            onLocationFound(e.latlng);
            map.flyTo(e.latlng, map.getZoom());
        };

        const handleLocationError = (e: L.ErrorEvent) => {
            console.error("Location access denied or failed:", e.message);
            // alert(`Could not find location: ${e.message}. \n(On desktop, this often defaults to your ISP location).`);
        };

        map.on("locationfound", handleLocationFound);
        map.on("locationerror", handleLocationError);

        return () => {
            map.off("locationfound", handleLocationFound);
            map.off("locationerror", handleLocationError);
        };
    }, [map, onLocationFound]);

    return position === null ? null : (
        <Marker position={position}>
            <Popup>You are here</Popup>
        </Marker>
    );
}

function RoutingControl({ from, to }: { from: L.LatLng; to: L.LatLng }) {
    const map = useMap();
    // @ts-ignore
    const routingControlRef = useRef<L.Routing.Control | null>(null);

    useEffect(() => {
        if (!from || !to) return;

        // Cleanup previous routing control if exists
        if (routingControlRef.current) {
            map.removeControl(routingControlRef.current);
            routingControlRef.current = null;
        }

        try {
            // @ts-ignore
            routingControlRef.current = L.Routing.control({
                waypoints: [from, to],
                routeWhileDragging: false,
                lineOptions: {
                    styles: [{ color: '#b026ff', opacity: 0.7, weight: 6 }],
                    extendToWaypoints: true,
                    missingRouteTolerance: 10
                },
                createMarker: () => null, // Don't create default markers
                addWaypoints: false,
                fitSelectedRoutes: true,
                show: false, // Hide text instructions for cleaner UI
                containerClassName: 'hidden' // Hide the container completely
            } as any).addTo(map);
        } catch (e) {
            console.error("Routing Error:", e);
        }

        return () => {
            if (routingControlRef.current) {
                try {
                    map.removeControl(routingControlRef.current);
                } catch (e) {
                    console.error("Cleanup Error:", e);
                }
            }
        };
    }, [map, from, to]);

    return null;
}

function SpotMarker({ spot, onNavigate }: { spot: Spot; onNavigate: (pos: [number, number]) => void }) {
    const icon = createCustomIcon(spot.type);

    return (
        <Marker position={spot.position} icon={icon}>
            <Popup className="glass-popup">
                <div className="min-w-[200px] p-2">
                    <h3 className="text-lg font-bold text-black dark:text-white mb-1">{spot.name}</h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-300 mb-3">{spot.description}</p>
                    <div className="flex items-center justify-between">
                        <div className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-neon-purple/10 text-neon-purple border border-neon-purple/20">
                            {spot.vibe}
                        </div>
                        <button
                            onClick={() => onNavigate(spot.position)}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-neon-blue/10 text-neon-blue border border-neon-blue/30 hover:bg-neon-blue/20 transition-colors text-xs font-bold cursor-pointer"
                        >
                            <Navigation size={12} />
                            GO
                        </button>
                    </div>
                </div>
            </Popup>
        </Marker>
    );
}

export default function Map() {
    const [userPosition, setUserPosition] = useState<L.LatLng | null>(null);
    const [destination, setDestination] = useState<L.LatLng | null>(null);
    const [spots, setSpots] = useState<Spot[]>(MOCK_SPOTS);

    useEffect(() => {
        iconFix();

        // Fetch spots from Firebase
        const fetchSpots = async () => {
            try {
                const q = query(collection(db, "spots"));
                const querySnapshot = await getDocs(q);
                const fetchedSpots = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                })) as Spot[];

                if (fetchedSpots.length > 0) {
                    setSpots(fetchedSpots);
                }
            } catch (e) {
                console.log("Using Mock Data (Firebase not configured or disconnected)", e);
            }
        };

        fetchSpots();
    }, []);

    const handleNavigate = (pos: [number, number]) => {
        if (userPosition) {
            setDestination(L.latLng(pos[0], pos[1]));
        } else {
            alert("Please click 'Locate Me' (bottom right) first to find your location!");
        }
    };

    return (
        <MapContainer
            center={[23.0225, 72.5714]} // Ahmedabad
            zoom={12}
            scrollWheelZoom={true}
            className="h-full w-full rounded-lg"
            style={{ background: "#050510" }}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />

            <LocationHandler onLocationFound={setUserPosition} />

            {userPosition && destination && (
                <RoutingControl from={userPosition} to={destination} />
            )}

            {spots.map((spot) => (
                <SpotMarker key={spot.id} spot={spot} onNavigate={handleNavigate} />
            ))}

            <LocateControl />
        </MapContainer>
    );
}
