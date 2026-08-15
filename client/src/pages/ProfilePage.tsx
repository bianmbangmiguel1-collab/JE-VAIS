import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

interface Address {
  id: string;
  name: string;
  phone: string;
  city: string;
  address: string;
  isDefault: boolean;
}

export default function ProfilePage() {
  const { user, loginUser } = useAuth();
  const [activeTab, setActiveTab] = useState("info");

  // Infos personnelles
  const [form, setForm] = useState({ firstName: "", lastName: "", phone: "" });
  const [saving, setSaving] = useState(false);

  // Photo de profil
  const [photoPreview, setPhotoPreview] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  // Changement de mot de passe
  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [passwordSaving, setPasswordSaving] = useState(false);

  // Vérification identité
  const [cniFile, setCniFile] = useState<File | null>(null);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);

  // Carnet d'adresses
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addressForm, setAddressForm] = useState({ name: "", phone: "", city: "", address: "", isDefault: false });

  useEffect(() => {
    if (user) {
      setForm({ firstName: user.firstName || "", lastName: user.lastName || "", phone: user.phone || "" });
      if (user.profilePhoto) setPhotoPreview(user.profilePhoto);
    }
    fetchAddresses();
  }, [user]);

  const fetchAddresses = async () => {
    try {
      const res = await api.get("/profile/addresses");
      setAddresses(res.data.addresses);
    } catch (err) { console.error(err); }
  };

  // Mise à jour infos
  const handleInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/profile", form);
      loginUser(localStorage.getItem("token") || "");
      alert("Profil mis à jour !");
    } catch (err: any) {
      alert(err.response?.data?.error || "Erreur");
    } finally {
      setSaving(false);
    }
  };

  // Upload photo profil
  const handlePhotoUpload = async () => {
    if (!photoFile) return;
    const formData = new FormData();
    formData.append("photo", photoFile);
    try {
      const res = await api.post("/profile/photo", formData, { headers: { "Content-Type": "multipart/form-data" } });
      setPhotoPreview(res.data.photoUrl);
      loginUser(localStorage.getItem("token") || "");
      setPhotoFile(null);
    } catch (err: any) {
      alert(err.response?.data?.error || "Erreur upload");
    }
  };

  // Changement mot de passe
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert("Les mots de passe ne correspondent pas");
      return;
    }
    setPasswordSaving(true);
    try {
      await api.put("/profile/password", {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      alert("Mot de passe changé !");
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err: any) {
      alert(err.response?.data?.error || "Erreur");
    } finally {
      setPasswordSaving(false);
    }
  };

  // Vérification identité
  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    if (cniFile) formData.append("cni", cniFile);
    if (selfieFile) formData.append("selfie", selfieFile);
    try {
      await api.post("/profile/verify", formData, { headers: { "Content-Type": "multipart/form-data" } });
      alert("Documents envoyés pour vérification !");
    } catch (err: any) {
      alert(err.response?.data?.error || "Erreur");
    }
  };

  // Carnet d'adresses
  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingAddressId) {
        await api.put(`/profile/addresses/${editingAddressId}`, addressForm);
      } else {
        await api.post("/profile/addresses", addressForm);
      }
      fetchAddresses();
      setShowAddressForm(false);
      setEditingAddressId(null);
      setAddressForm({ name: "", phone: "", city: "", address: "", isDefault: false });
    } catch (err: any) {
      alert(err.response?.data?.error || "Erreur");
    }
  };

  const handleDeleteAddress = async (id: string) => {
    if (confirm("Supprimer cette adresse ?")) {
      await api.delete(`/profile/addresses/${id}`);
      fetchAddresses();
    }
  };

  const handleEditAddress = (addr: Address) => {
    setEditingAddressId(addr.id);
    setAddressForm({ name: addr.name, phone: addr.phone, city: addr.city, address: addr.address, isDefault: addr.isDefault });
    setShowAddressForm(true);
  };

  // Icônes SVG pour les onglets
  const tabIcons: Record<string, JSX.Element> = {
    info: (
      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
    photo: (
      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    password: (
      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
    verify: (
      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
    addresses: (
      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  };

  const tabLabels: Record<string, string> = {
    info: "Informations",
    photo: "Photo",
    password: "Sécurité",
    verify: "Vérification",
    addresses: "Adresses",
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-pink-50 to-white">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar />
        <main className="p-6 flex-1">
          {/* Titre sans emoji */}
          <h1 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <svg className="w-6 h-6 text-pink-500" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            Profil
          </h1>

          {/* Onglets avec icônes SVG */}
          <div className="flex gap-2 mb-6">
            {Object.keys(tabIcons).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`inline-flex items-center px-4 py-2 rounded-xl text-sm font-medium transition ${
                  activeTab === tab ? "bg-pink-600 text-white shadow" : "bg-white text-gray-600 hover:bg-pink-50"
                }`}
              >
                {tabIcons[tab]}
                {tabLabels[tab]}
              </button>
            ))}
          </div>

          {/* Contenu des onglets */}
          <div className="glass-card p-6 max-w-2xl">
            {/* Informations personnelles */}
            {activeTab === "info" && (
              <form onSubmit={handleInfoSubmit} className="space-y-4">
                <h3 className="text-lg font-bold text-gray-900 mb-2">Informations personnelles</h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
                  <input type="text" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                  <input type="text" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                  <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500" />
                </div>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? "Enregistrement..." : "Mettre à jour"}
                </button>
              </form>
            )}

            {/* Photo de profil */}
            {activeTab === "photo" && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-900 mb-2">Photo de profil</h3>
                <div className="flex items-center gap-4">
                  <div className="w-24 h-24 rounded-full bg-pink-100 flex items-center justify-center overflow-hidden border-2 border-pink-200">
                    {photoPreview ? (
                      <img src={photoPreview} alt="Profil" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-3xl font-bold text-pink-600">
                        {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div>
                    <input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} className="text-sm" />
                    <button onClick={handlePhotoUpload} disabled={!photoFile} className="btn-primary mt-2 text-sm">
                      Téléverser
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Sécurité */}
            {activeTab === "password" && (
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <h3 className="text-lg font-bold text-gray-900 mb-2">Changer le mot de passe</h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe actuel</label>
                  <input type="password" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nouveau mot de passe</label>
                  <input type="password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Confirmer le mot de passe</label>
                  <input type="password" value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500" />
                </div>
                <button type="submit" disabled={passwordSaving} className="btn-primary">
                  {passwordSaving ? "Enregistrement..." : "Changer le mot de passe"}
                </button>
              </form>
            )}

            {/* Vérification identité */}
            {activeTab === "verify" && (
              <form onSubmit={handleVerifySubmit} className="space-y-4">
                <h3 className="text-lg font-bold text-gray-900 mb-2">Vérification d'identité</h3>
                <p className="text-sm text-gray-500 mb-4">Pour sécuriser votre compte, veuillez fournir une photo de votre CNI et un selfie avec votre CNI.</p>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Photo de la CNI</label>
                  <input type="file" accept="image/*" onChange={(e) => setCniFile(e.target.files?.[0] || null)} className="text-sm" />
                  {cniFile && <img src={URL.createObjectURL(cniFile)} alt="CNI" className="mt-2 h-20 rounded-lg" />}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Selfie avec CNI</label>
                  <input type="file" accept="image/*" onChange={(e) => setSelfieFile(e.target.files?.[0] || null)} className="text-sm" />
                  {selfieFile && <img src={URL.createObjectURL(selfieFile)} alt="Selfie" className="mt-2 h-20 rounded-lg" />}
                </div>
                <button type="submit" className="btn-primary">Envoyer pour vérification</button>
              </form>
            )}

            {/* Carnet d'adresses */}
            {activeTab === "addresses" && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900">Carnet d'adresses</h3>
                  <button onClick={() => { setShowAddressForm(!showAddressForm); setEditingAddressId(null); setAddressForm({ name: "", phone: "", city: "", address: "", isDefault: false }); }} className="text-sm text-pink-600 hover:underline">
                    + Ajouter
                  </button>
                </div>

                {showAddressForm && (
                  <form onSubmit={handleAddressSubmit} className="mb-6 p-4 bg-white rounded-xl border border-gray-200 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <input type="text" placeholder="Nom du contact" value={addressForm.name} onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })} required className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                      <input type="tel" placeholder="Téléphone" value={addressForm.phone} onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })} required className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                      <input type="text" placeholder="Ville" value={addressForm.city} onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })} required className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                      <input type="text" placeholder="Adresse détaillée" value={addressForm.address} onChange={(e) => setAddressForm({ ...addressForm, address: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                    </div>
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={addressForm.isDefault} onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })} />
                      Adresse par défaut
                    </label>
                    <div className="flex gap-2">
                      <button type="submit" className="btn-primary text-sm">{editingAddressId ? "Modifier" : "Ajouter"}</button>
                      <button type="button" onClick={() => setShowAddressForm(false)} className="btn-secondary text-sm">Annuler</button>
                    </div>
                  </form>
                )}

                <div className="space-y-3">
                  {addresses.length === 0 ? (
                    <p className="text-gray-400 text-sm">Aucune adresse enregistrée.</p>
                  ) : (
                    addresses.map((addr) => (
                      <div key={addr.id} className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-100 hover:border-pink-200 transition">
                        <div>
                          <p className="font-medium text-gray-800">{addr.name} {addr.isDefault && <span className="text-xs text-pink-600 ml-2">(défaut)</span>}</p>
                          <p className="text-sm text-gray-500">{addr.phone} – {addr.city}</p>
                          <p className="text-xs text-gray-400">{addr.address}</p>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => handleEditAddress(addr)} className="text-pink-600 text-sm hover:underline">Modifier</button>
                          <button onClick={() => handleDeleteAddress(addr.id)} className="text-red-500 text-sm hover:underline">Suppr.</button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}