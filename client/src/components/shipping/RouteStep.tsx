import { useState } from "react";

const beninCities = [
  "Cotonou", "Parakou", "Porto-Novo", "Bohicon", "Abomey",
  "Savè", "Ouèssè", "Lokossa", "Natitingou", "Djougou", "Ouidah", "Comé",
];

interface RouteStepProps {
  onNext: (data: { originCity: string; destinationCity: string }) => void;
  defaultValues?: { originCity: string; destinationCity: string };
}

export default function RouteStep({ onNext, defaultValues }: RouteStepProps) {
  const [originCity, setOriginCity] = useState(defaultValues?.originCity || "");
  const [destinationCity, setDestinationCity] = useState(defaultValues?.destinationCity || "");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!originCity || !destinationCity) {
      setError("Veuillez sélectionner les deux villes.");
      return;
    }
    if (originCity === destinationCity) {
      setError("La ville de départ et d'arrivée doivent être différentes.");
      return;
    }
    setError("");
    onNext({ originCity, destinationCity });
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-lg mx-auto mt-10 bg-white/80 backdrop-blur-md rounded-2xl shadow-lg p-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">1. Choisissez le trajet</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ville de départ</label>
          <select value={originCity} onChange={(e) => setOriginCity(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white/80">
            <option value="">-- Sélectionnez --</option>
            {beninCities.map(city => <option key={city} value={city}>{city}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ville de destination</label>
          <select value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white/80">
            <option value="">-- Sélectionnez --</option>
            {beninCities.map(city => <option key={city} value={city}>{city}</option>)}
          </select>
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <button type="submit" className="w-full bg-gradient-to-r from-pink-600 to-rose-500 text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-pink-300/50 transition">
          Continuer ➡️
        </button>
      </div>
    </form>
  );
}