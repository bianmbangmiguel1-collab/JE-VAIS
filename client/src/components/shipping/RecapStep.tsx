import { useEffect, useState } from "react";
import api from "../../services/api";

interface RecapStepProps {
  shippingData: {
    originCity: string;
    destinationCity: string;
    packageTypeId: string;
    weight: number;
    contentDesc?: string;
    senderName: string;
    senderPhone: string;
    senderCity: string;
    recipientName: string;
    recipientPhone: string;
    recipientCity: string;
  };
  onBack: () => void;
  onConfirm: (photoFile: File | null) => void;
}

export default function RecapStep({ shippingData, onBack, onConfirm }: RecapStepProps) {
  const [price, setPrice] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");

  useEffect(() => {
    async function fetchPrice() {
      try {
        const res = await api.post("/packages/price", {
          originCity: shippingData.originCity,
          destinationCity: shippingData.destinationCity,
          packageTypeId: shippingData.packageTypeId,
          weight: shippingData.weight,
        });
        setPrice(res.data.price);
      } catch (err) {
        console.error("Erreur calcul prix", err);
        setPrice(0);
      } finally {
        setLoading(false);
      }
    }
    fetchPrice();
  }, [shippingData]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setPhotoFile(file);
    if (file) {
      setPhotoPreview(URL.createObjectURL(file));
    } else {
      setPhotoPreview("");
    }
  };

  const handleConfirm = () => {
    if (!photoFile) {
      alert("Veuillez ajouter une photo du colis.");
      return;
    }
    onConfirm(photoFile);
  };

  return (
    <div className="max-w-lg mx-auto mt-10 bg-white/80 backdrop-blur-md rounded-2xl shadow-lg p-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">5. Récapitulatif & Photo</h2>
      <div className="space-y-2 text-sm text-gray-700 mb-6">
        <p><span className="font-medium">Trajet :</span> {shippingData.originCity} → {shippingData.destinationCity}</p>
        <p><span className="font-medium">Poids :</span> {shippingData.weight} kg</p>
        <p><span className="font-medium">Expéditeur :</span> {shippingData.senderName} ({shippingData.senderPhone})</p>
        <p><span className="font-medium">Destinataire :</span> {shippingData.recipientName} ({shippingData.recipientPhone})</p>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Photo du colis <span className="text-red-500">*</span>
        </label>
        <input type="file" accept="image/*" onChange={handlePhotoChange} className="w-full text-sm" />
        {photoPreview && (
          <img src={photoPreview} alt="Aperçu du colis" className="mt-2 h-32 object-contain rounded" />
        )}
      </div>

      <div className="bg-pink-50 rounded-xl p-4 mb-6">
        {loading ? (
          <p className="text-center text-gray-500">Calcul du prix...</p>
        ) : (
          <p className="text-2xl font-bold text-pink-600 text-center">
            Total : {price?.toLocaleString()} FCFA
          </p>
        )}
      </div>

      <div className="flex gap-3">
        <button onClick={onBack} className="flex-1 bg-gray-200 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-300 transition">← Retour</button>
        <button onClick={handleConfirm} className="flex-1 bg-gradient-to-r from-pink-600 to-rose-500 text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-pink-300/50 transition">Confirmer l'envoi</button>
      </div>
    </div>
  );
}