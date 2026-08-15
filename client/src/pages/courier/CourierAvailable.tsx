import { useEffect, useState } from "react";
import api from "../../services/api";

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

  useEffect(() => { fetch(); }, []);

  const handleCollect = async (id: string) => {
    try {
      await api.put(`/courier/package/${id}/collect`);
      fetch();
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la prise en charge.");
    }
  };

  if (loading) return <div className="p-6">Chargement...</div>;

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Colis disponibles</h2>
      {packages.length === 0 ? (
        <p>Aucun colis en attente.</p>
      ) : (
        <div className="grid gap-4">
          {packages.map(pkg => (
            <div key={pkg.id} className="border p-4 rounded-lg flex justify-between items-center">
              <div>
                <p className="font-semibold">{pkg.trackingNumber}</p>
                <p className="text-sm text-gray-500">{pkg.originCity} → {pkg.destinationCity}</p>
                <p className="text-sm">{pkg.packageType?.name} - {pkg.weight} kg</p>
              </div>
              <button onClick={() => handleCollect(pkg.id)} className="bg-green-500 text-white px-3 py-1 rounded">
                Prendre en charge
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}