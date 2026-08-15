import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import api from "../services/api";

interface PackageType {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  priceFactor: number;
  isActive: boolean;
}

export default function AdminPackageTypes() {
  const [types, setTypes] = useState<PackageType[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    priceFactor: 1.0,
    isActive: true,
    image: null as File | null,
    imagePreview: "",
    existingImageUrl: "",
  });
  const [loading, setLoading] = useState(false);

  const fetchTypes = async () => {
    try {
      const res = await api.get("/admin/package-types");
      setTypes(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTypes();
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      setForm({
        ...form,
        image: file,
        imagePreview: URL.createObjectURL(file),
        existingImageUrl: "",
      });
    } else {
      setForm({ ...form, image: null, imagePreview: "" });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("slug", form.slug);
      formData.append("description", form.description);
      formData.append("priceFactor", form.priceFactor.toString());
      formData.append("isActive", form.isActive.toString());
      if (form.image) formData.append("image", form.image);
      if (editingId) {
        if (!form.image && form.existingImageUrl) {
          formData.append("existingImageUrl", form.existingImageUrl);
        }
        await api.put(`/admin/package-types/${editingId}`, formData);
      } else {
        await api.post("/admin/package-types", formData);
      }
      resetForm();
      fetchTypes();
    } catch (err: any) {
      alert(err.response?.data?.error || "Erreur lors de l'enregistrement");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (type: PackageType) => {
    setEditingId(type.id);
    setForm({
      name: type.name,
      slug: type.slug,
      description: type.description || "",
      priceFactor: type.priceFactor,
      isActive: type.isActive,
      image: null,
      imagePreview: "",
      existingImageUrl: type.imageUrl || "",
    });
  };

  const handleDelete = async (id: string) => {
    if (confirm("Supprimer ce type de colis ?")) {
      try {
        await api.delete(`/admin/package-types/${id}`);
        fetchTypes();
      } catch (err: any) {
        alert(err.response?.data?.error || "Erreur lors de la suppression");
      }
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      name: "",
      slug: "",
      description: "",
      priceFactor: 1.0,
      isActive: true,
      image: null,
      imagePreview: "",
      existingImageUrl: "",
    });
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-pink-50 to-white">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar />
        <main className="p-6 flex-1">
          {/* Titre avec icône SVG */}
          <h1 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <svg className="w-6 h-6 text-pink-500" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Gestion des types de colis
          </h1>

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="bg-white/80 backdrop-blur-md rounded-2xl shadow-lg p-6 mb-8 max-w-2xl">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              {editingId ? "Modifier" : "Ajouter"} un type de colis
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="w-full px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  required
                  className="w-full px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Facteur de prix</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={form.priceFactor}
                  onChange={(e) => setForm({ ...form, priceFactor: parseFloat(e.target.value) || 0 })}
                  className="w-full px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>
              <div className="flex items-center gap-3 pt-5">
                <label className="text-sm font-medium text-gray-700">Actif</label>
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="w-5 h-5 text-pink-600 rounded focus:ring-pink-500"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Image du type de colis</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full text-sm"
                />
                {(form.imagePreview || form.existingImageUrl) && (
                  <div className="mt-3 flex items-center gap-3">
                    <img
                      src={form.imagePreview || form.existingImageUrl}
                      alt="Aperçu"
                      className="h-16 w-16 object-contain rounded-xl border border-gray-200 shadow-sm"
                    />
                    <span className="text-xs text-gray-500">
                      {form.imagePreview ? "Nouvelle image (aperçu)" : "Image actuelle"}
                    </span>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="bg-pink-600 text-white font-bold py-2.5 px-6 rounded-xl hover:bg-pink-700 transition disabled:opacity-50"
              >
                {loading ? "Enregistrement..." : editingId ? "Modifier" : "Créer"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-200 text-gray-700 font-bold py-2.5 px-6 rounded-xl hover:bg-gray-300 transition"
                >
                  Annuler
                </button>
              )}
            </div>
          </form>

          {/* Tableau des types */}
          <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-lg p-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-gray-500 border-b border-gray-200">
                <tr>
                  <th className="text-left py-3 font-medium">Image</th>
                  <th className="text-left py-3 font-medium">Nom</th>
                  <th className="text-left py-3 font-medium">Slug</th>
                  <th className="text-left py-3 font-medium">Description</th>
                  <th className="text-left py-3 font-medium">Prix x</th>
                  <th className="text-left py-3 font-medium">Actif</th>
                  <th className="text-right py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {types.map((type) => (
                  <tr key={type.id} className="border-b border-gray-100 last:border-0 hover:bg-pink-50 transition-colors">
                    <td className="py-3">
                      {type.imageUrl ? (
                        <img
                          src={type.imageUrl}
                          alt={type.name}
                          className="h-10 w-10 object-contain rounded-lg bg-gray-50 p-1"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = "none";
                          }}
                        />
                      ) : (
                        <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                        </svg>
                      )}
                    </td>
                    <td className="font-medium text-gray-800">{type.name}</td>
                    <td className="text-gray-600">{type.slug}</td>
                    <td className="text-gray-600 max-w-[200px] truncate">{type.description || "—"}</td>
                    <td className="text-gray-800 font-medium">{type.priceFactor}x</td>
                    <td>
                      {type.isActive ? (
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
                      <button onClick={() => handleEdit(type)} className="text-pink-600 hover:text-pink-800 font-medium transition">Modifier</button>
                      <button onClick={() => handleDelete(type.id)} className="text-red-500 hover:text-red-700 font-medium transition">Suppr.</button>
                    </td>
                  </tr>
                ))}
                {types.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-gray-400">Aucun type de colis pour le moment. Créez le premier !</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
}