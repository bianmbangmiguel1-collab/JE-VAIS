import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import api from "../services/api";

interface PackageType {
  id: string;
  name: string;
}

interface PricingRule {
  id: string;
  originCity: string;
  destinationCity: string;
  basePrice: number;
  pricePerKg: number;
  packageType: PackageType | null;
  packageTypeId: string | null;
  isActive: boolean;
}

export default function AdminPricingRules() {
  const [rules, setRules] = useState<PricingRule[]>([]);
  const [packageTypes, setPackageTypes] = useState<PackageType[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    originCity: "",
    destinationCity: "",
    basePrice: 0,
    pricePerKg: 0,
    packageTypeId: "",
    isActive: true,
  });
  const [loading, setLoading] = useState(false);

  const fetchRules = async () => {
    try {
      const res = await api.get("/admin/pricing");
      setRules(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchPackageTypes = async () => {
    try {
      const res = await api.get("/packages/types");
      setPackageTypes(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRules();
    fetchPackageTypes();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        basePrice: form.basePrice.toString(),
        pricePerKg: form.pricePerKg.toString(),
        packageTypeId: form.packageTypeId || null,
      };
      if (editingId) {
        await api.put(`/admin/pricing/${editingId}`, payload);
      } else {
        await api.post("/admin/pricing", payload);
      }
      resetForm();
      fetchRules();
    } catch (err: any) {
      alert(err.response?.data?.error || "Erreur");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (rule: PricingRule) => {
    setEditingId(rule.id);
    setForm({
      originCity: rule.originCity,
      destinationCity: rule.destinationCity,
      basePrice: rule.basePrice,
      pricePerKg: rule.pricePerKg,
      packageTypeId: rule.packageTypeId || "",
      isActive: rule.isActive,
    });
  };

  const handleDelete = async (id: string) => {
    if (confirm("Supprimer cette règle ?")) {
      await api.delete(`/admin/pricing/${id}`);
      fetchRules();
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      originCity: "",
      destinationCity: "",
      basePrice: 0,
      pricePerKg: 0,
      packageTypeId: "",
      isActive: true,
    });
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-pink-50 to-white">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar />
        <main className="p-6 flex-1">
          <h1 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            {/* Icône de tarification (tag) */}
            <svg className="w-6 h-6 text-pink-500" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Tarification dynamique
          </h1>

          <form onSubmit={handleSubmit} className="bg-white/80 backdrop-blur-md rounded-2xl shadow-lg p-6 mb-8 max-w-3xl">
            <h2 className="text-xl font-bold text-gray-800 mb-4">{editingId ? "Modifier" : "Ajouter"} une règle</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ville départ</label>
                <input type="text" value={form.originCity} onChange={(e) => setForm({ ...form, originCity: e.target.value })} required className="w-full px-4 py-2 rounded-xl border border-gray-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ville arrivée</label>
                <input type="text" value={form.destinationCity} onChange={(e) => setForm({ ...form, destinationCity: e.target.value })} required className="w-full px-4 py-2 rounded-xl border border-gray-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prix de base (FCFA)</label>
                <input type="number" value={form.basePrice} onChange={(e) => setForm({ ...form, basePrice: parseFloat(e.target.value) || 0 })} className="w-full px-4 py-2 rounded-xl border border-gray-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prix par kg (FCFA)</label>
                <input type="number" value={form.pricePerKg} onChange={(e) => setForm({ ...form, pricePerKg: parseFloat(e.target.value) || 0 })} className="w-full px-4 py-2 rounded-xl border border-gray-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type de colis (optionnel)</label>
                <select value={form.packageTypeId} onChange={(e) => setForm({ ...form, packageTypeId: e.target.value })} className="w-full px-4 py-2 rounded-xl border border-gray-300">
                  <option value="">Tous les types</option>
                  {packageTypes.map((pt) => (
                    <option key={pt.id} value={pt.id}>{pt.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-3 pt-5">
                <label className="text-sm font-medium text-gray-700">Actif</label>
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="w-5 h-5 text-pink-600 rounded" />
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button type="submit" disabled={loading} className="bg-pink-600 text-white font-bold py-2.5 px-6 rounded-xl hover:bg-pink-700 transition disabled:opacity-50">
                {loading ? "Enregistrement..." : editingId ? "Modifier" : "Créer"}
              </button>
              {editingId && (
                <button type="button" onClick={resetForm} className="bg-gray-200 text-gray-700 font-bold py-2.5 px-6 rounded-xl hover:bg-gray-300 transition">Annuler</button>
              )}
            </div>
          </form>

          <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-lg p-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-gray-500 border-b border-gray-200">
                <tr>
                  <th className="text-left py-3">Départ</th>
                  <th className="text-left">Arrivée</th>
                  <th className="text-left">Type</th>
                  <th className="text-left">Base</th>
                  <th className="text-left">Prix/kg</th>
                  <th className="text-left">Actif</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rules.map((rule) => (
                  <tr key={rule.id} className="border-b border-gray-100 hover:bg-pink-50">
                    <td className="py-3 font-medium">{rule.originCity}</td>
                    <td>{rule.destinationCity}</td>
                    <td>{rule.packageType?.name || "Tous"}</td>
                    <td>{rule.basePrice} FCFA</td>
                    <td>{rule.pricePerKg} FCFA</td>
                    <td>
                      {rule.isActive ? (
                        <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      )}
                    </td>
                    <td className="text-right space-x-2">
                      <button onClick={() => handleEdit(rule)} className="text-pink-600 hover:underline">Modifier</button>
                      <button onClick={() => handleDelete(rule.id)} className="text-red-500 hover:underline">Suppr.</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
}