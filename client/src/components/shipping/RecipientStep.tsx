import { useState } from "react";

interface RecipientStepProps {
  onNext: (data: { recipientName: string; recipientPhone: string; recipientCity: string }) => void;
  onBack: () => void;
  defaultValues?: { recipientName: string; recipientPhone: string; recipientCity: string };
  destinationCity: string;
}

export default function RecipientStep({ onNext, onBack, defaultValues, destinationCity }: RecipientStepProps) {
  const [name, setName] = useState(defaultValues?.recipientName || "");
  const [phone, setPhone] = useState(defaultValues?.recipientPhone || "");
  const [city, setCity] = useState(defaultValues?.recipientCity || destinationCity || "");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !city) {
      setError("Tous les champs sont requis.");
      return;
    }
    setError("");
    onNext({ recipientName: name, recipientPhone: phone, recipientCity: city });
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-lg mx-auto mt-10 bg-white/80 backdrop-blur-md rounded-2xl shadow-lg p-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">4. Destinataire</h2>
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
          <label className="block text-sm font-medium text-gray-700 mb-1">Ville de destination</label>
          <input type="text" value={city} onChange={(e) => setCity(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white/80" />
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <div className="flex gap-3">
          <button type="button" onClick={onBack} className="flex-1 bg-gray-200 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-300 transition flex items-center justify-center gap-2">
            {/* Icône flèche gauche */}
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Retour
          </button>
          <button type="submit" className="flex-1 bg-gradient-to-r from-pink-600 to-rose-500 text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-pink-300/50 transition flex items-center justify-center gap-2">
            Continuer
            {/* Icône flèche droite */}
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </form>
  );
}