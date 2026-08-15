import { useAuth } from "../../context/AuthContext";
import { useState } from "react";

interface SenderStepProps {
  onNext: (data: { senderName: string; senderPhone: string; senderCity: string }) => void;
  onBack: () => void;
  defaultValues?: { senderName: string; senderPhone: string; senderCity: string };
}

export default function SenderStep({ onNext, onBack, defaultValues }: SenderStepProps) {
  const { user } = useAuth();
  const [name, setName] = useState(defaultValues?.senderName || `${user?.firstName} ${user?.lastName}` || "");
  const [phone, setPhone] = useState(defaultValues?.senderPhone || user?.phone || "");
  const [city, setCity] = useState(defaultValues?.senderCity || "");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !city) {
      setError("Tous les champs sont requis.");
      return;
    }
    setError("");
    onNext({ senderName: name, senderPhone: phone, senderCity: city });
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-lg mx-auto mt-10 bg-white/80 backdrop-blur-md rounded-2xl shadow-lg p-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">3. Expéditeur</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white/80" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white/80" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ville de l'expéditeur</label>
          <input type="text" value={city} onChange={(e) => setCity(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white/80" />
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <div className="flex gap-3">
          <button type="button" onClick={onBack} className="flex-1 bg-gray-200 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-300 transition">← Retour</button>
          <button type="submit" className="flex-1 bg-gradient-to-r from-pink-600 to-rose-500 text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-pink-300/50 transition">Continuer ➡️</button>
        </div>
      </div>
    </form>
  );
}