import { useState } from "react";
import RouteStep from "../components/shipping/RouteStep";
import PackageStep from "../components/shipping/PackageStep";
import SenderStep from "../components/shipping/SenderStep";
import RecipientStep from "../components/shipping/RecipientStep";
import RecapStep from "../components/shipping/RecapStep";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

interface ShippingData {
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
}

export default function ShippingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [data, setData] = useState<Partial<ShippingData>>({});

  const handleConfirm = async (photoFile: File | null) => {
    try {
      const formData = new FormData();
      formData.append("originCity", data.originCity || "");
      formData.append("destinationCity", data.destinationCity || "");
      formData.append("packageTypeId", data.packageTypeId || "");
      formData.append("weight", String(data.weight || 1));
      if (data.contentDesc) formData.append("contentDesc", data.contentDesc);
      formData.append("recipientName", data.recipientName || "");
      formData.append("recipientPhone", data.recipientPhone || "");
      formData.append("recipientCity", data.recipientCity || "");
      if (photoFile) formData.append("photo", photoFile);

      const response = await api.post("/packages", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const trackingNumber = response.data.package.trackingNumber;
      navigate(`/tracking?number=${trackingNumber}`);
    } catch (err: any) {
      alert(err.response?.data?.error || "Erreur lors de la création du colis");
    }
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-pink-50 to-white">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar />
        <main className="p-6 flex-1">
          <h1 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            {/* Icône SVG de colis */}
            <svg className="w-6 h-6 text-pink-500" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            Nouvel envoi
          </h1>

          {step === 1 && (
            <RouteStep
              defaultValues={{ originCity: data.originCity, destinationCity: data.destinationCity }}
              onNext={(d) => { setData({ ...data, ...d }); setStep(2); }}
            />
          )}
          {step === 2 && (
            <PackageStep
              defaultValues={{ packageTypeId: data.packageTypeId, weight: data.weight, contentDesc: data.contentDesc }}
              onNext={(d) => { setData({ ...data, ...d }); setStep(3); }}
              onBack={() => setStep(1)}
            />
          )}
          {step === 3 && (
            <SenderStep
              defaultValues={{ senderName: data.senderName, senderPhone: data.senderPhone, senderCity: data.senderCity }}
              onNext={(d) => { setData({ ...data, ...d }); setStep(4); }}
              onBack={() => setStep(2)}
            />
          )}
          {step === 4 && (
            <RecipientStep
              defaultValues={{ recipientName: data.recipientName, recipientPhone: data.recipientPhone, recipientCity: data.recipientCity }}
              destinationCity={data.destinationCity || ""}
              onNext={(d) => { setData({ ...data, ...d }); setStep(5); }}
              onBack={() => setStep(3)}
            />
          )}
          {step === 5 && (
            <RecapStep
              shippingData={data as ShippingData}
              onBack={() => setStep(4)}
              onConfirm={handleConfirm}
            />
          )}
        </main>
      </div>
    </div>
  );
}