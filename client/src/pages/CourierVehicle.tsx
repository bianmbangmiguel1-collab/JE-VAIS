import { useEffect, useState, useRef } from "react";
import api from "../services/api";

interface VehicleData {
  vehicleType: string;
  vehiclePlate: string;
  brand: string;
  model: string;
  year: number | null;
  exteriorPhotoUrl: string | null;
  interiorPhotoUrl: string | null;
  registrationDocUrl: string | null;
  insuranceDocUrl: string | null;
  technicalVisitUrl: string | null;
  driverLicenseUrl: string | null;
  status: string;
}

export default function CourierVehicle() {
  const [vehicle, setVehicle] = useState<VehicleData>({
    vehicleType: "",
    vehiclePlate: "",
    brand: "",
    model: "",
    year: null,
    exteriorPhotoUrl: null,
    interiorPhotoUrl: null,
    registrationDocUrl: null,
    insuranceDocUrl: null,
    technicalVisitUrl: null,
    driverLicenseUrl: null,
    status: "pending",
  });
  const [edit, setEdit] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Références pour les inputs file
  const exteriorRef = useRef<HTMLInputElement>(null);
  const interiorRef = useRef<HTMLInputElement>(null);
  const registrationRef = useRef<HTMLInputElement>(null);
  const insuranceRef = useRef<HTMLInputElement>(null);
  const technicalRef = useRef<HTMLInputElement>(null);
  const licenseRef = useRef<HTMLInputElement>(null);

  // Prévisualisations locales
  const [previews, setPreviews] = useState<Record<string, string | null>>({});

  useEffect(() => {
    api
      .get("/courier/vehicle")
      .then((res) => {
        setVehicle(res.data);
        // Initialiser les prévisualisations à partir des URLs existantes
        const p: Record<string, string | null> = {};
        if (res.data.exteriorPhotoUrl) p.exteriorPhoto = res.data.exteriorPhotoUrl;
        if (res.data.interiorPhotoUrl) p.interiorPhoto = res.data.interiorPhotoUrl;
        if (res.data.registrationDocUrl) p.registrationDoc = res.data.registrationDocUrl;
        if (res.data.insuranceDocUrl) p.insuranceDoc = res.data.insuranceDocUrl;
        if (res.data.technicalVisitUrl) p.technicalVisit = res.data.technicalVisitUrl;
        if (res.data.driverLicenseUrl) p.driverLicense = res.data.driverLicenseUrl;
        setPreviews(p);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, fieldName: string) => {
    const file = e.target.files?.[0];
    if (file) {
      // Prévisualisation locale
      const reader = new FileReader();
      reader.onload = (ev) => {
        setPreviews((prev) => ({ ...prev, [fieldName]: ev.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("vehicleType", vehicle.vehicleType);
      formData.append("vehiclePlate", vehicle.vehiclePlate);
      formData.append("brand", vehicle.brand);
      formData.append("model", vehicle.model);
      if (vehicle.year) formData.append("year", String(vehicle.year));

      // Ajouter les fichiers s'ils ont été sélectionnés
      if (exteriorRef.current?.files?.[0]) formData.append("exteriorPhoto", exteriorRef.current.files[0]);
      if (interiorRef.current?.files?.[0]) formData.append("interiorPhoto", interiorRef.current.files[0]);
      if (registrationRef.current?.files?.[0]) formData.append("registrationDoc", registrationRef.current.files[0]);
      if (insuranceRef.current?.files?.[0]) formData.append("insuranceDoc", insuranceRef.current.files[0]);
      if (technicalRef.current?.files?.[0]) formData.append("technicalVisit", technicalRef.current.files[0]);
      if (licenseRef.current?.files?.[0]) formData.append("driverLicense", licenseRef.current.files[0]);

      await api.put("/courier/vehicle", formData);
      // Rafraîchir les données
      const res = await api.get("/courier/vehicle");
      setVehicle(res.data);
      setEdit(false);
    } catch (err) {
      console.error(err);
      alert("Erreur lors de l’enregistrement.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500" />
        <span className="ml-3 text-gray-500">Chargement...</span>
      </div>
    );
  }

  // Vue consultation
  if (!edit) {
    return (
      <div className="p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <svg className="w-6 h-6 text-pink-500" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 18.75h-7.5m7.5 0a2.25 2.25 0 004.5 0m-4.5 0a2.25 2.25 0 01-4.5 0m-7.5 0a2.25 2.25 0 004.5 0m-4.5 0a2.25 2.25 0 01-4.5 0m13.5-9h-3.75m0 0l-2.25 4.5m2.25-4.5h-5.25m5.25 0L12 9.75m-3 4.5l-1.5 3M5.25 14.25h3.75m-3.75 0l1.5-3m-1.5 3a2.25 2.25 0 01-4.5 0m12.75-9V6.75a2.25 2.25 0 00-2.25-2.25H9a2.25 2.25 0 00-2.25 2.25v2.25" />
          </svg>
          Mon véhicule
        </h2>

        <div className="space-y-6">
          {/* Informations générales */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-semibold text-gray-700 mb-3">Informations générales</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <InfoRow label="Type" value={vehicle.vehicleType || "—"} />
              <InfoRow label="Plaque" value={vehicle.vehiclePlate || "—"} />
              <InfoRow label="Marque" value={vehicle.brand || "—"} />
              <InfoRow label="Modèle" value={vehicle.model || "—"} />
              <InfoRow label="Année" value={vehicle.year ? String(vehicle.year) : "—"} />
            </div>
          </div>

          {/* Photos du véhicule */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-semibold text-gray-700 mb-3">Photos du véhicule</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <PhotoCard label="Photo extérieure" url={vehicle.exteriorPhotoUrl} />
              <PhotoCard label="Photo intérieure" url={vehicle.interiorPhotoUrl} />
            </div>
          </div>

          {/* Documents */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-semibold text-gray-700 mb-3">Documents</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DocCard label="Carte grise" url={vehicle.registrationDocUrl} />
              <DocCard label="Assurance" url={vehicle.insuranceDocUrl} />
              <DocCard label="Visite technique" url={vehicle.technicalVisitUrl} />
              <DocCard label="Permis de conduire" url={vehicle.driverLicenseUrl} />
            </div>
          </div>

          {/* Statut */}
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-500">Statut du dossier :</span>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
              vehicle.status === "approved" ? "bg-green-100 text-green-700" :
              vehicle.status === "rejected" ? "bg-red-100 text-red-700" :
              "bg-amber-100 text-amber-700"
            }`}>
              {vehicle.status === "approved" ? "Validé" : vehicle.status === "rejected" ? "Rejeté" : "En attente"}
            </span>
          </div>

          <button
            onClick={() => setEdit(true)}
            className="inline-flex items-center gap-2 bg-pink-500 text-white px-4 py-2 rounded-xl hover:bg-pink-600 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
            </svg>
            Modifier
          </button>
        </div>
      </div>
    );
  }

  // Vue édition
  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <svg className="w-6 h-6 text-pink-500" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
        </svg>
        Modifier le véhicule
      </h2>

      <div className="space-y-6">
        {/* Champs texte */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-700 mb-3">Informations générales</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InputField label="Type de véhicule" value={vehicle.vehicleType} onChange={e => setVehicle({...vehicle, vehicleType: e.target.value})} placeholder="Moto, Voiture..." />
            <InputField label="Plaque d'immatriculation" value={vehicle.vehiclePlate} onChange={e => setVehicle({...vehicle, vehiclePlate: e.target.value})} placeholder="AB 1234 RB" />
            <InputField label="Marque" value={vehicle.brand} onChange={e => setVehicle({...vehicle, brand: e.target.value})} placeholder="Yamaha, Toyota..." />
            <InputField label="Modèle" value={vehicle.model} onChange={e => setVehicle({...vehicle, model: e.target.value})} placeholder="Model X..." />
            <InputField label="Année" value={vehicle.year ? String(vehicle.year) : ""} onChange={e => setVehicle({...vehicle, year: e.target.value ? parseInt(e.target.value) : null})} placeholder="2020" type="number" />
          </div>
        </div>

        {/* Photos */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-700 mb-3">Photos du véhicule</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FileUpload label="Photo extérieure" preview={previews.exteriorPhoto} inputRef={exteriorRef} onChange={e => handleFileChange(e, "exteriorPhoto")} />
            <FileUpload label="Photo intérieure" preview={previews.interiorPhoto} inputRef={interiorRef} onChange={e => handleFileChange(e, "interiorPhoto")} />
          </div>
        </div>

        {/* Documents */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-700 mb-3">Documents</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FileUpload label="Carte grise" preview={previews.registrationDoc} inputRef={registrationRef} onChange={e => handleFileChange(e, "registrationDoc")} />
            <FileUpload label="Assurance" preview={previews.insuranceDoc} inputRef={insuranceRef} onChange={e => handleFileChange(e, "insuranceDoc")} />
            <FileUpload label="Visite technique" preview={previews.technicalVisit} inputRef={technicalRef} onChange={e => handleFileChange(e, "technicalVisit")} />
            <FileUpload label="Permis de conduire" preview={previews.driverLicense} inputRef={licenseRef} onChange={e => handleFileChange(e, "driverLicense")} />
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={handleSave} disabled={saving} className="flex-1 bg-green-500 text-white px-4 py-2 rounded-xl hover:bg-green-600 transition-colors disabled:opacity-50">
            {saving ? "Enregistrement..." : "Enregistrer"}
          </button>
          <button onClick={() => setEdit(false)} className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-xl hover:bg-gray-300 transition-colors">
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
}

// Petits composants réutilisables

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-gray-500 text-sm">{label} :</span>
      <span className="font-medium text-gray-800">{value}</span>
    </div>
  );
}

function PhotoCard({ label, url }: { label: string; url: string | null }) {
  return (
    <div>
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      {url ? (
        <img src={url} alt={label} className="w-full h-32 object-cover rounded-lg border" />
      ) : (
        <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 text-sm">
          Aucune photo
        </div>
      )}
    </div>
  );
}

function DocCard({ label, url }: { label: string; url: string | null }) {
  return (
    <div>
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      {url ? (
        <a href={url} target="_blank" rel="noreferrer" className="text-pink-600 underline text-sm">
          Voir le document
        </a>
      ) : (
        <span className="text-gray-400 text-sm">Non fourni</span>
      )}
    </div>
  );
}

function InputField({ label, value, onChange, placeholder, type = "text" }: {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  type?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="border border-gray-300 rounded-xl p-2 w-full focus:outline-none focus:ring-2 focus:ring-pink-300"
      />
    </div>
  );
}

function FileUpload({ label, preview, inputRef, onChange }: {
  label: string;
  preview: string | null | undefined;
  inputRef: React.RefObject<HTMLInputElement>;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {preview ? (
        <div className="relative w-full h-32 bg-gray-100 rounded-lg overflow-hidden">
          <img src={preview} alt={label} className="w-full h-full object-cover" />
          <button
            onClick={() => {
              if (inputRef.current) {
                inputRef.current.value = "";
                inputRef.current.click();
              }
            }}
            className="absolute bottom-1 right-1 bg-white/80 p-1 rounded-full shadow"
          >
            <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
            </svg>
          </button>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          className="w-full h-32 bg-gray-100 rounded-lg flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:bg-gray-200 border-2 border-dashed border-gray-300"
        >
          <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          <span className="text-xs">Ajouter</span>
        </div>
      )}
      <input ref={inputRef} type="file" accept="image/*,.pdf" onChange={onChange} className="hidden" />
    </div>
  );
}