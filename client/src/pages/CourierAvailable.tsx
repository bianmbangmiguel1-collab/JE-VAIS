import { useEffect, useState } from "react";
import api from "../services/api";

interface Package {
  id: string;
  trackingNumber: string;
  originCity: string;
  destinationCity: string;
  weight: number;
  packageType?: { name: string };
}

export default function CourierAvailable() {
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    try {
      const res = await api.get("/courier/available");
      setPackages(res.data.packages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, []);

  const handleCollect = async (id: string) => {
    try {
      await api.put(`/courier/package/${id}/collect`);
      fetch();
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la prise en charge.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500" />
        <span className="ml-3 text-gray-500">Chargement...</span>
      </div>
    );
  }

  if (packages.length === 0) {
    return (
      <div className="p-6 text-center">
        {/* Icône boîte vide */}
        <svg
          className="mx-auto h-12 w-12 text-gray-300"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m6 4.125l2.25 2.25m0 0l2.25 2.25M12 13.875l2.25-2.25M12 13.875l-2.25 2.25M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"
          />
        </svg>
        <p className="mt-2 text-gray-500">Aucun colis en attente pour le moment.</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        {/* Icône colis */}
        <svg
          className="w-6 h-6 text-pink-500"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"
          />
        </svg>
        Colis disponibles
      </h2>

      <div className="space-y-4">
        {packages.map((pkg) => (
          <div
            key={pkg.id}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-center justify-between hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="flex-shrink-0 w-10 h-10 bg-pink-50 rounded-full flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-pink-500"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"
                  />
                </svg>
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-gray-800 truncate">
                  {pkg.trackingNumber}
                </p>
                <p className="text-sm text-gray-500 truncate">
                  {pkg.originCity} → {pkg.destinationCity}
                </p>
                <p className="text-xs text-gray-400">
                  {pkg.packageType?.name} - {pkg.weight} kg
                </p>
              </div>
            </div>
            <button
              onClick={() => handleCollect(pkg.id)}
              className="flex-shrink-0 bg-green-500 text-white px-3 py-1.5 rounded-lg hover:bg-green-600 transition-colors text-sm font-medium"
            >
              Prendre en charge
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}