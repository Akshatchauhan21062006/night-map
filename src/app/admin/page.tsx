"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, MapPin, Save, LogOut } from "lucide-react";
import { Spot } from "@/data/mockSpots";
import { auth, db } from "@/lib/firebase";
import { collection, addDoc, onSnapshot, query, orderBy } from "firebase/firestore";
import { signOut, onAuthStateChanged } from "firebase/auth";

export default function AdminPage() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [spots, setSpots] = useState<Spot[]>([]);
    const [loading, setLoading] = useState(true);

    const [formData, setFormData] = useState<Partial<Spot>>({
        type: "cafe",
        vibe: "chill",
        position: [0, 0]
    });
    const [activeTab, setActiveTab] = useState("add");
    const [submitStatus, setSubmitStatus] = useState("");

    useEffect(() => {
        const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
            if (!currentUser) {
                router.push("/login");
            } else if (currentUser.email !== "founder@email.com") {
                // Strict Access Control
                alert("ACCESS DENIED. Founder credentials required.");
                signOut(auth);
                router.push("/");
            } else {
                setUser(currentUser);
                setLoading(false);
            }
        });

        // Real-time listener for spots
        const q = query(collection(db, "spots"), orderBy("createdAt", "desc"));
        const unsubscribeSpots = onSnapshot(q, (snapshot) => {
            const spotsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as Spot[];
            setSpots(spotsData);
        }, (error) => {
            console.log("Error fetching spots:", error);
        });

        return () => {
            unsubscribeAuth();
            unsubscribeSpots();
        };
    }, [router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitStatus("saving");

        try {
            if (!formData.name || !formData.description || !formData.position) {
                throw new Error("Missing fields");
            }

            await addDoc(collection(db, "spots"), {
                ...formData,
                createdAt: new Date()
            });

            setSubmitStatus("success");
            setFormData({ type: "cafe", vibe: "chill", position: [0, 0], name: "", description: "" });
            setTimeout(() => setSubmitStatus(""), 3000);
        } catch (error) {
            console.error("Error adding document: ", error);
            setSubmitStatus("error");
        }
    };

    const handleLogout = async () => {
        await signOut(auth);
        router.push("/");
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-[#050510] text-zinc-500">Authenticating...</div>;

    return (
        <div className="min-h-screen bg-[#050510] text-white p-6 md:p-12">
            <div className="max-w-4xl mx-auto">
                <header className="flex items-center justify-between mb-12">
                    <div>
                        <h1 className="text-4xl font-bold tracking-tighter text-glow-purple">Admin Command</h1>
                        <p className="text-zinc-400 mt-2">Welcome, {user?.email}</p>
                    </div>
                    <div className="flex gap-4">
                        <Link href="/" className="flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 hover:bg-white/5 transition-colors text-sm">
                            <ArrowLeft size={16} /> Back to Map
                        </Link>
                        <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors text-sm">
                            <LogOut size={16} /> Logout
                        </button>
                    </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Sidebar */}
                    <aside className="md:col-span-1 space-y-2">
                        <button
                            onClick={() => setActiveTab("add")}
                            className={`w-full text-left px-4 py-3 rounded-xl transition-all ${activeTab === "add" ? "bg-neon-purple/10 text-neon-purple border border-neon-purple/30" : "text-zinc-400 hover:bg-white/5"}`}
                        >
                            Add Location
                        </button>
                        <button
                            onClick={() => setActiveTab("list")}
                            className={`w-full text-left px-4 py-3 rounded-xl transition-all ${activeTab === "list" ? "bg-neon-purple/10 text-neon-purple border border-neon-purple/30" : "text-zinc-400 hover:bg-white/5"}`}
                        >
                            View Database ({spots.length})
                        </button>
                    </aside>

                    {/* Content */}
                    <main className="md:col-span-3 glass-panel rounded-2xl p-8 border border-white/10 relative overflow-hidden">
                        {/* Background glow */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-neon-purple/5 rounded-full blur-3xl pointer-events-none" />

                        {activeTab === "add" && (
                            <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                                    <Plus size={24} className="text-neon-green" /> Add New Spot
                                </h2>

                                {submitStatus === "success" && (
                                    <div className="p-3 bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg">
                                        Location added successfully!
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-zinc-400">Location Name</label>
                                        <input
                                            type="text"
                                            value={formData.name || ""}
                                            className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 focus:border-neon-purple focus:outline-none transition-colors"
                                            placeholder="e.g. The Midnight Void"
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-zinc-400">Type</label>
                                        <select
                                            value={formData.type}
                                            className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 focus:border-neon-purple focus:outline-none transition-colors"
                                            onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                                        >
                                            <option value="cafe">Last-night Cafe</option>
                                            <option value="club">Club / Bar</option>
                                            <option value="stargazing">Stargazing Spot</option>
                                            <option value="viewpoint">City Viewpoint</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-400">Description</label>
                                    <textarea
                                        value={formData.description || ""}
                                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 focus:border-neon-purple focus:outline-none transition-colors min-h-[100px]"
                                        placeholder="Describe the vibe..."
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-zinc-400">Coordinates (Lat, Lng)</label>
                                        <div className="flex gap-2">
                                            <input
                                                type="number" step="any"
                                                value={formData.position?.[0] || ""}
                                                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 focus:border-neon-purple focus:outline-none"
                                                placeholder="51.505"
                                                onChange={(e) => setFormData({ ...formData, position: [parseFloat(e.target.value), formData.position?.[1] || 0] })}
                                                required
                                            />
                                            <input
                                                type="number" step="any"
                                                value={formData.position?.[1] || ""}
                                                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 focus:border-neon-purple focus:outline-none"
                                                placeholder="-0.09"
                                                onChange={(e) => setFormData({ ...formData, position: [formData.position?.[0] || 0, parseFloat(e.target.value)] })}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-zinc-400">Vibe Check</label>
                                        <select
                                            value={formData.vibe}
                                            className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 focus:border-neon-purple focus:outline-none transition-colors"
                                            onChange={(e) => setFormData({ ...formData, vibe: e.target.value as any })}
                                        >
                                            <option value="chill">Chill</option>
                                            <option value="energetic">Energetic</option>
                                            <option value="romantic">Romantic</option>
                                            <option value="spooky">Spooky</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="pt-4">
                                    <button
                                        type="submit"
                                        disabled={submitStatus === "saving"}
                                        className="w-full bg-neon-purple text-black font-bold py-3 rounded-lg hover:bg-[#c55aff] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                                    >
                                        <Save size={20} /> {submitStatus === "saving" ? "Saving..." : "Save Location"}
                                    </button>
                                </div>
                            </form>
                        )}

                        {activeTab === "list" && (
                            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                                {spots.length === 0 ? (
                                    <div className="text-center text-zinc-500 py-12">
                                        <MapPin size={48} className="mx-auto mb-4 opacity-50" />
                                        <p>No spots found in database yet.</p>
                                    </div>
                                ) : (
                                    spots.map(spot => (
                                        <div key={spot.id} className="p-4 rounded-xl bg-white/5 border border-white/10 flex justify-between items-start">
                                            <div>
                                                <h3 className="font-bold text-lg">{spot.name}</h3>
                                                <p className="text-sm text-zinc-400">{spot.description}</p>
                                                <div className="flex gap-2 mt-2">
                                                    <span className="text-xs px-2 py-1 bg-neon-purple/10 text-neon-purple rounded-full">{spot.type}</span>
                                                    <span className="text-xs px-2 py-1 bg-neon-blue/10 text-neon-blue rounded-full">{spot.vibe}</span>
                                                </div>
                                            </div>
                                            <div className="text-xs text-zinc-600 font-mono text-right">
                                                {spot.position[0].toFixed(4)}<br />
                                                {spot.position[1].toFixed(4)}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}
