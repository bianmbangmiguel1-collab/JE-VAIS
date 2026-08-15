import { useEffect, useState } from "react";
import api from "../../services/api";

export default function CourierEarnings() {
  const [data, setData] = useState({ total: 0, count: 0, packages: [] as any[] });

  useEffect(() => {
    api.get("/courier/earnings")
      .then(res => setData(res.data))
      .catch(console.error);
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Mes gains</h2>
      <div className="bg-white p-6 rounded-xl shadow">
        <p className="text-2xl font-bold">{data.total} FCFA</p>
        <p className="text-gray-500">{data.count} livraison(s) effectuée(s)</p>
      </div>
    </div>
  );
}