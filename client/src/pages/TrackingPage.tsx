import { useEffect, useState, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import api from "../services/api";

// Icône personnalisée (toujours la même)
const customIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Interfaces (inchangées)
interface PackageDetails {
  id: string;
  trackingNumber: string;
  originCity: string;
  destinationCity: string;
  status: string;
  weight: number;
  price: number;
  packageType: { name: string; imageUrl?: string };
  sender: { firstName: string; lastName: string; phone: string };
  recipientName: string;
  recipientPhone: string;
  recipientCity: string;
  createdAt: string;
  photoUrl?: string;
}

interface LocationData {
  latitude: number;
  longitude: number;
}

const statusSteps = [
  { key: "pending", label: "En attente" },
  { key: "collected", label: "Collecté" },
  { key: "in_transit", label: "En transit" },
  { key: "delivered", label: "Livré" },
];

const statusIcons: Record<string, JSX.Element> = {
  pending: (
    <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  collected: (
    <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  in_transit: (
    <svg className="w-6 h-6 text-amber-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
    </svg>
  ),
  delivered: (
    <svg className="w-6 h-6 text-emerald-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
};

export default function TrackingPage() {
  const [searchParams] = useSearchParams();
  const trackingNumber = searchParams.get("number") || "";
  const [pkg, setPkg] = useState<PackageDetails | null>(null);
  const [location, setLocation] = useState<LocationData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!trackingNumber) {
      setLoading(false);
      return;
    }
    async function fetchPackage() {
      try {
        const res = await api.get(`/tracking/${trackingNumber}`);
        setPkg(res.data.package);
        if (res.data.lastLocation) {
          setLocation({
            latitude: res.data.lastLocation.latitude,
            longitude: res.data.lastLocation.longitude,
          });
        } else {
          // Centre par défaut sur Cotonou
          setLocation({ latitude: 6.3703, longitude: 2.3912 });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchPackage();
  }, [trackingNumber]);

  // --- ÉTATS DE CHARGEMENT (identiques) ---
  if (loading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-pink-50 to-white">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <TopBar />
          <main className="p-6 flex-1 flex items-center justify-center">
            <p className="text-gray-500">Chargement...</p>
          </main>
        </div>
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-pink-50 to-white">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <TopBar />
          <main className="p-6 flex-1 flex items-center justify-center">
            <p className="text-gray-500">Colis introuvable.</p>
          </main>
        </div>
      </div>
    );
  }

  const currentStepIndex = statusSteps.findIndex((step) => step.key === pkg.status);

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-pink-50 to-white">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar />
        <main className="p-6 flex-1 space-y-6">
          {/* En-tête */}
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <svg className="w-6 h-6 text-pink-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
              Suivi {pkg.trackingNumber}
            </h1>
            <span className="text-sm text-gray-500">
              Créé le {new Date(pkg.createdAt).toLocaleDateString()}
            </span>
          </div>

          {/* Contenu principal */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Timeline */}
            <div className="lg:col-span-1 bg-white/80 backdrop-blur-md rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-gray-900 mb-4">Progression</h3>
              <div className="space-y-4">
                {statusSteps.map((step, index) => {
                  const isPassed = index < currentStepIndex;
                  const isCurrent = index === currentStepIndex;
                  return (
                    <div key={step.key} className={`flex items-start gap-3 ${isPassed || isCurrent ? "opacity-100" : "opacity-50"}`}>
                      <div className={`${isPassed ? "text-emerald-500" : isCurrent ? "text-pink-500" : "text-gray-400"}`}>
                        {statusIcons[step.key]}
                      </div>
                      <div>
                        <p className={`font-medium ${isPassed || isCurrent ? "text-gray-800" : "text-gray-400"}`}>{step.label}</p>
                        {isCurrent && <p className="text-xs text-pink-600">Étape actuelle</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Carte CORRIGÉE */}
            <div className="lg:col-span-2 bg-white/80 backdrop-blur-md rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div style={{ height: "450px", width: "100%" }}>
                {location && (
                  <MapContainer
                    center={[location.latitude, location.longitude]}
                    zoom={13}
                    style={{ height: "100%", width: "100%" }}
                    whenReady={() => {
                      // Force Leaflet à recalculer la taille une fois la carte prête
                      setTimeout(() => {
                        window.dispatchEvent(new Event("resize"));
                      }, 100);
                    }}
                  >
                    {/* Tuiles CartoDB : gratuites, look moderne */}
                    <TileLayer
                      attribution='&copy; <a href="https://carto.com/">CARTO</a>'
                      url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                    />
                    <Marker position={[location.latitude, location.longitude]} icon={customIcon}>
                      <Popup>Position du livreur</Popup>
                    </Marker>
                  </MapContainer>
                )}
              </div>
            </div>
          </div>

          {/* Preuve de livraison (inchangé) */}
          {pkg.photoUrl && (
            <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-gray-900 mb-2">Preuve de livraison</h3>
              <img src={pkg.photoUrl} alt="Preuve" className="rounded-lg max-h-60" />
            </div>
          )}

          {/* Boutons d'action (inchangés) */}
          <div className="flex gap-3">
            <button className="bg-pink-600 text-white px-5 py-3 rounded-xl font-medium text-sm shadow hover:bg-pink-700 transition">
              Partager le suivi
            </button>
            <button className="border border-red-200 text-red-600 px-5 py-3 rounded-xl font-medium text-sm hover:bg-red-50 transition">
              Signaler un problème
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}