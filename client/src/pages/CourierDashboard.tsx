import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

interface Package {
  id: string;
  trackingNumber: string;
  originCity: string;
  destinationCity: string;
  status: string;
  recipientName: string;
  weight: number;
  price: number;
}

export default function CourierDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [available, setAvailable] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Rediriger si le compte n'est pas approuvé (ou si ce n'est pas un livreur)
  useEffect(() => {
    if (!user || user.role !== "courier" || user.courierStatus !== "approved") {
      navigate("/courier/pending");
    }
  }, [user, navigate]);

  const fetchAvailable = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/courier/available");
      setAvailable(res.data.packages);
    } catch (err: any) {
      console.error("Erreur chargement colis disponibles", err);
      // Si l'erreur est 403, rediriger vers pending (le compte n'est plus approuvé)
      if (err.response?.status === 403) {
        navigate("/courier/pending");
      } else {
        setError("Impossible de charger la liste des colis.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Ne charger les colis que si le compte est approuvé
    if (user?.courierStatus === "approved") {
      fetchAvailable();
    }
  }, [user]);

  const handleCollect = async (id: string) => {
    try {
      await api.put(`/courier/package/${id}/collect`);
      fetchAvailable();
    } catch (err: any) {
      alert(err.response?.data?.error || "Erreur lors de la prise en charge");
    }
  };

  const handleDeliver = async (id: string) => {
    try {
      await api.put(`/courier/package/${id}/deliver`);
      fetchAvailable();
    } catch (err: any) {
      alert(err.response?.data?.error || "Erreur lors de la livraison");
    }
  };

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

  if (error) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-pink-50 to-white">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <TopBar />
          <main className="p-6 flex-1 flex items-center justify-center">
            <div className="glass-card p-8 text-center">
              <p className="text-gray-500">{error}</p>
              <button onClick={fetchAvailable} className="btn-primary text-sm mt-4">
                Réessayer
              </button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-pink-50 to-white">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar />
        <main className="p-6 flex-1">
          <h1 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <svg className="w-6 h-6 text-pink-500" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
            </svg>
            Colis disponibles
          </h1>
          {available.length === 0 ? (
            <div className="glass-card p-8 text-center">
              <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
              <p className="text-gray-500">Aucun colis en attente.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {available.map((pkg) => (
                <div key={pkg.id} className="glass-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="font-mono font-bold text-pink-600">{pkg.trackingNumber}</p>
                    <p className="text-sm text-gray-600">{pkg.originCity} → {pkg.destinationCity}</p>
                    <p className="text-sm text-gray-500">{pkg.recipientName} – {pkg.weight} kg – {pkg.price} FCFA</p>
                  </div>
                  <div className="flex gap-2">
                    {pkg.status === "pending" && (
                      <button onClick={() => handleCollect(pkg.id)} className="btn-primary text-sm">
                        Prendre en charge
                      </button>
                    )}
                    {pkg.status === "collected" && (
                      <button onClick={() => handleDeliver(pkg.id)} className="btn-primary text-sm bg-emerald-600 hover:bg-emerald-700">
                        Marquer livré
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}