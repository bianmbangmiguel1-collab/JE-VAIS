import { useEffect, useState } from "react";
import api from "../../services/api";

interface Delivery {
  id: string;
  trackingNumber: string;
  originCity: string;
  destinationCity: string;
  status: string;
  packageType?: { name: string };
  createdAt: string;
}

export default function CourierDeliveries() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/courier/packages")
      .then(res => setDeliveries(res.data.packages))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6">Chargement...</div>;

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Mes livraisons</h2>
      {deliveries.length === 0 ? (
        <p>Vous n'avez pas encore de livraison.</p>
      ) : (
        <div className="grid gap-4">
          {deliveries.map(d => (
            <div key={d.id} className="border p-4 rounded-lg">
              <p className="font-semibold">{d.trackingNumber}</p>
              <p>{d.originCity} → {d.destinationCity}</p>
              <p className={`text-sm ${d.status === "collected" ? "text-blue-600" : "text-green-600"}`}>
                {d.status === "collected" ? "En cours" : "Livré"}
              </p>
              <p className="text-xs text-gray-400">{new Date(d.createdAt).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}