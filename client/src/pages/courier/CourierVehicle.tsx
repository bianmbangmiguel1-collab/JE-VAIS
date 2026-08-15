import { useEffect, useState } from "react";
import api from "../../services/api";

export default function CourierVehicle() {
  const [vehicle, setVehicle] = useState({ vehicleType: "", vehiclePlate: "" });
  const [edit, setEdit] = useState(false);

  useEffect(() => {
    api.get("/courier/vehicle")
      .then(res => setVehicle(res.data))
      .catch(console.error);
  }, []);

  const handleSave = async () => {
    await api.put("/courier/vehicle", vehicle);
    setEdit(false);
  };

  if (!edit) {
    return (
      <div className="p-6">
        <h2 className="text-xl font-bold mb-4">Mon véhicule</h2>
        <p><strong>Type :</strong> {vehicle.vehicleType || "Non renseigné"}</p>
        <p><strong>Plaque :</strong> {vehicle.vehiclePlate || "Non renseignée"}</p>
        <button onClick={() => setEdit(true)} className="mt-4 bg-blue-500 text-white px-4 py-2 rounded">
          Modifier
        </button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Modifier le véhicule</h2>
      <div className="space-y-4">
        <input
          placeholder="Type (Moto, Voiture...)"
          value={vehicle.vehicleType}
          onChange={e => setVehicle({ ...vehicle, vehicleType: e.target.value })}
          className="border p-2 w-full rounded"
        />
        <input
          placeholder="Plaque d'immatriculation"
          value={vehicle.vehiclePlate}
          onChange={e => setVehicle({ ...vehicle, vehiclePlate: e.target.value })}
          className="border p-2 w-full rounded"
        />
        <div className="flex gap-2">
          <button onClick={handleSave} className="bg-green-500 text-white px-4 py-2 rounded">Enregistrer</button>
          <button onClick={() => setEdit(false)} className="bg-gray-300 px-4 py-2 rounded">Annuler</button>
        </div>
      </div>
    </div>
  );
}