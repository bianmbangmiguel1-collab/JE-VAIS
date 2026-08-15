import { useState, useEffect } from "react";
import api from "../../services/api";

interface PackageType {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  imageUrl: string | null;
  priceFactor: number;
}

interface PackageStepProps {
  onNext: (data: { packageTypeId: string; weight: number; contentDesc?: string }) => void;
  onBack: () => void;
  defaultValues?: { packageTypeId?: string; weight?: number; contentDesc?: string };
}

export default function PackageStep({ onNext, onBack, defaultValues }: PackageStepProps) {
  const [types, setTypes] = useState<PackageType[]>([]);
  const [selectedTypeId, setSelectedTypeId] = useState(defaultValues?.packageTypeId || "");
  const [weight, setWeight] = useState(defaultValues?.weight || 1);
  const [contentDesc, setContentDesc] = useState(defaultValues?.contentDesc || "");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/packages/types")
      .then((res) => setTypes(res.data))
      .catch(() => setError("Impossible de charger les types de colis"))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTypeId) {
      setError("Veuillez sélectionner un type de colis");
      return;
    }
    if (weight <= 0) {
      setError("Le poids doit être supérieur à 0");
      return;
    }
    setError("");
    onNext({ packageTypeId: selectedTypeId, weight, contentDesc });
  };

  if (loading) return <div className="text-center py-20">Chargement des types de colis...</div>;

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto mt-10 bg-white/80 backdrop-blur-md rounded-2xl shadow-lg p-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">2. Type de colis</h2>
      <p className="text-gray-600 text-sm mb-6">
        Choisissez la catégorie correspondant à votre envoi. Les tarifs s’adaptent selon le type et le poids.
      </p>

      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        {types.map((type) => (
          <div
            key={type.id}
            onClick={() => setSelectedTypeId(type.id)}
            className={`cursor-pointer rounded-xl border-2 p-4 text-center transition-all ${
              selectedTypeId === type.id
                ? "border-pink-500 bg-pink-50 shadow-md"
                : "border-gray-200 hover:border-gray-300 hover:shadow-sm"
            }`}
          >
            {type.imageUrl ? (
              <img src={type.imageUrl} alt={type.name} className="h-16 w-16 mx-auto object-contain rounded-lg mb-2" />
            ) : (
              <span className="text-4xl block mb-2">{type.icon || "📦"}</span>
            )}
            <h3 className="font-semibold text-gray-800 text-sm">{type.name}</h3>
            <p className="text-xs text-gray-500 mt-1">{type.description}</p>
            {type.priceFactor !== 1 && (
              <span className="text-xs text-pink-600 mt-1 block">
                {type.priceFactor > 1 ? "Tarif majoré" : "Tarif réduit"}
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Poids (kg)</label>
          <input
            type="number"
            value={weight}
            onChange={(e) => setWeight(Number(e.target.value))}
            min="0.1"
            step="0.1"
            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white/80"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description du contenu <span className="text-gray-400">(optionnel)</span>
          </label>
          <input
            type="text"
            value={contentDesc}
            onChange={(e) => setContentDesc(e.target.value)}
            placeholder="Ex : vêtements pour enfants..."
            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white/80"
          />
        </div>
      </div>

      <div className="flex gap-3">
        <button type="button" onClick={onBack} className="flex-1 bg-gray-200 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-300 transition">← Retour</button>
        <button type="submit" className="flex-1 bg-gradient-to-r from-pink-600 to-rose-500 text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-pink-300/50 transition">Continuer ➡️</button>
      </div>
    </form>
  );
}