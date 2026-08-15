import { useEffect, useState } from "react";
import api from "../services/api";

export default function CourierEarnings() {
  const [data, setData] = useState({ total: 0, count: 0, packages: [] as any[] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/courier/earnings")
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500" />
        <span className="ml-3 text-gray-500">Chargement...</span>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        {/* Icône gains */}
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
            d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        Mes gains
      </h2>

      {/* Carte montant total */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-pink-50 rounded-full flex items-center justify-center">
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
                d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 9m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v3"
              />
            </svg>
          </div>
          <div>
            <p className="text-3xl font-bold text-gray-800">
              {data.total.toLocaleString()} FCFA
            </p>
            <p className="text-gray-500">
              {data.count} livraison{data.count > 1 ? "s" : ""} effectuée
              {data.count > 1 ? "s" : ""}
            </p>
          </div>
        </div>
      </div>

      {/* Historique */}
      {data.packages.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <svg
              className="w-5 h-5 text-gray-500"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            Dernières livraisons
          </h3>
          <div className="space-y-2">
            {data.packages.map((pkg: any, idx: number) => (
              <div
                key={idx}
                className="bg-white rounded-lg border border-gray-100 p-3 flex justify-between items-center"
              >
                <span className="text-sm font-medium text-gray-700">
                  {pkg.trackingNumber}
                </span>
                <span className="text-sm text-gray-500">
                  +{pkg.price.toLocaleString()} FCFA
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}