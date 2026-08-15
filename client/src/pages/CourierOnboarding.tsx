import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function CourierOnboarding() {
  const { user, loginUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    vehicleModel: "",
    vehiclePlate: "",
    vehicleDoc: null as File | null,
    drivingLicense: null as File | null,
  });
  const [vehicleDocPreview, setVehicleDocPreview] = useState("");
  const [drivingLicensePreview, setDrivingLicensePreview] = useState("");
  const [loading, setLoading] = useState(false);

  // Redirection si l'utilisateur n'est pas livreur ou a déjà rempli ses infos
  useEffect(() => {
    if (user?.role !== "courier" || user?.courierStatus === "approved") {
      navigate("/courier/dashboard");
    }
  }, [user, navigate]);

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "vehicleDoc" | "drivingLicense",
    setPreview: (url: string) => void
  ) => {
    const file = e.target.files?.[0] || null;
    setForm((prev) => ({ ...prev, [field]: file }));
    if (file) {
      setPreview(URL.createObjectURL(file));
    } else {
      setPreview("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("vehicleModel", form.vehicleModel);
      fd.append("vehiclePlate", form.vehiclePlate);
      if (form.vehicleDoc) fd.append("vehicleDoc", form.vehicleDoc);
      if (form.drivingLicense) fd.append("drivingLicense", form.drivingLicense);

      await api.put("/profile/courier-info", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      await loginUser(localStorage.getItem("token") || "");
      navigate("/courier/dashboard");
    } catch (err: any) {
      alert(err.response?.data?.error || "Erreur lors de l'enregistrement");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-white p-6">
      <div className="w-full max-w-2xl glass-card p-8 animate-fade-in-up">
        {/* En-tête avec icône */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-full bg-pink-100 flex items-center justify-center">
            <svg className="w-6 h-6 text-pink-600" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Informations du véhicule</h2>
            <p className="text-sm text-gray-500">Remplissez ces informations pour commencer à livrer.</p>
          </div>
        </div>

        {/* Barre de progression */}
        <div className="w-full bg-gray-200 rounded-full h-1.5 mb-8">
          <div className="bg-gradient-to-r from-pink-500 to-rose-500 h-1.5 rounded-full w-1/2" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Véhicule */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <span className="flex items-center gap-1">
                  Modèle du véhicule
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </span>
              </label>
              <input
                type="text"
                value={form.vehicleModel}
                onChange={(e) => setForm({ ...form, vehicleModel: e.target.value })}
                placeholder="Ex: Yamaha YBR 125"
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white/80 placeholder-gray-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Plaque d'immatriculation</label>
              <input
                type="text"
                value={form.vehiclePlate}
                onChange={(e) => setForm({ ...form, vehiclePlate: e.target.value })}
                placeholder="Ex: AB 1234 RB"
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white/80 placeholder-gray-400"
              />
            </div>
          </div>

          {/* Documents */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Carte grise */}
            <div className="glass-card p-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Carte grise (photo)</label>
              <div className="relative">
                {vehicleDocPreview ? (
                  <img src={vehicleDocPreview} alt="Carte grise" className="w-full h-32 object-cover rounded-xl mb-2" />
                ) : (
                  <div className="w-full h-32 bg-gray-50 rounded-xl flex items-center justify-center border-2 border-dashed border-gray-300 mb-2">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, "vehicleDoc", setVehicleDocPreview)}
                  className="w-full text-sm"
                />
              </div>
            </div>

            {/* Permis de conduire */}
            <div className="glass-card p-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Permis de conduire (photo)</label>
              <div className="relative">
                {drivingLicensePreview ? (
                  <img src={drivingLicensePreview} alt="Permis" className="w-full h-32 object-cover rounded-xl mb-2" />
                ) : (
                  <div className="w-full h-32 bg-gray-50 rounded-xl flex items-center justify-center border-2 border-dashed border-gray-300 mb-2">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0" />
                    </svg>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, "drivingLicense", setDrivingLicensePreview)}
                  className="w-full text-sm"
                />
              </div>
            </div>
          </div>

          {/* Bouton de soumission */}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full text-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Enregistrement...
              </>
            ) : (
              <>
                Terminer l'inscription
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </>
            )}
          </button>
        </form>

        <p className="text-xs text-gray-400 text-center mt-6">
          Vos documents seront vérifiés par notre équipe sous 24h. Vous recevrez une notification une fois approuvé.
        </p>
      </div>
    </div>
  );
}