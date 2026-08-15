import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import api from "../services/api";

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: string;
  status?: string;               // futur champ commun, pour l'instant optionnel
  courierStatus: string | null;
  vehicleDocUrl: string | null;
  drivingLicenseUrl: string | null;
  cniUrl: string | null;
  selfieUrl: string | null;
  createdAt: string;
}

// Fonction qui détermine le statut à afficher (pour la colonne Statut)
const getUserStatus = (u: User): string | null => {
  if (u.status) return u.status;                     // si un jour le backend le renvoie
  if (u.role === "courier") return u.courierStatus;  // statut spécifique livreur
  // Pour les autres rôles (clients, etc.) sans statut, on considère qu'ils sont en attente
  if (u.role !== "admin" && u.role !== "blocked") return "pending";
  return null; // admin ou bloqué
};

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterRole, setFilterRole] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showDocs, setShowDocs] = useState(false);

  const fetchUsers = async () => {
    try {
      const params = new URLSearchParams();
      if (filterRole !== "all") params.append("role", filterRole);
      if (filterStatus !== "all") params.append("status", filterStatus);
      if (search) params.append("search", search);
      const res = await api.get(`/admin/users?${params.toString()}`);
      setUsers(res.data.users);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [filterRole, filterStatus, search]);

  const handleApprove = async (id: string) => {
    await api.put(`/admin/users/${id}/approve`);
    fetchUsers();
  };

  const handleReject = async (id: string) => {
    await api.put(`/admin/users/${id}/reject`);
    fetchUsers();
  };

  const handleActivate = async (id: string) => {
    if (confirm("Réactiver ce compte ?")) {
      await api.put(`/admin/users/${id}/activate`);
      fetchUsers();
    }
  };

  const handleBlock = async (id: string) => {
    if (confirm("Bloquer ce compte ?")) {
      await api.put(`/admin/users/${id}/block`);
      fetchUsers();
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Supprimer définitivement ce compte ?")) {
      await api.delete(`/admin/users/${id}`);
      fetchUsers();
    }
  };

  const viewDocuments = (user: User) => {
    setSelectedUser(user);
    setShowDocs(true);
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-pink-50 to-white">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar />
        <main className="p-6 flex-1">
          <h1 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <svg className="w-6 h-6 text-pink-500" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            Gestion des utilisateurs
          </h1>

          {/* Filtres */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)} className="px-4 py-2 rounded-xl border border-gray-300">
              <option value="all">Tous les rôles</option>
              <option value="customer">Clients</option>
              <option value="courier">Livreurs</option>
              <option value="admin">Admins</option>
              <option value="blocked">Bloqués</option>
            </select>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-4 py-2 rounded-xl border border-gray-300">
              <option value="all">Tous les statuts</option>
              <option value="pending">En attente</option>
              <option value="approved">Approuvé</option>
              <option value="rejected">Rejeté</option>
            </select>
            <input type="text" placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} className="px-4 py-2 rounded-xl border border-gray-300 flex-1" />
          </div>

          {loading ? (
            <p className="text-gray-500">Chargement...</p>
          ) : (
            <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-lg overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-gray-500 border-b">
                  <tr>
                    <th className="text-left px-4 py-3">Nom</th>
                    <th className="text-left">Email</th>
                    <th className="text-left">Tél</th>
                    <th className="text-left">Rôle</th>
                    <th className="text-left">Statut</th>
                    <th className="text-left">Date</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const status = getUserStatus(u);
                    return (
                      <tr key={u.id} className="border-b border-gray-100 hover:bg-pink-50">
                        <td className="px-4 py-3 font-medium">{u.firstName} {u.lastName}</td>
                        <td className="px-4 py-3 text-gray-600">{u.email}</td>
                        <td className="px-4 py-3">{u.phone}</td>
                        <td className="px-4 py-3">
                          <span className={`badge-status ${
                            u.role === "admin" ? "bg-purple-100 text-purple-700" :
                            u.role === "courier" ? "bg-blue-100 text-blue-700" :
                            u.role === "blocked" ? "bg-red-100 text-red-700" :
                            "bg-gray-100 text-gray-700"
                          }`}>
                            {u.role === "admin" ? "Admin" : u.role === "courier" ? "Livreur" : u.role === "blocked" ? "Bloqué" : "Client"}
                          </span>
                        </td>

                        {/* Colonne Statut */}
                        <td className="px-4 py-3">
                          {status ? (
                            <span className={`badge-status ${
                              status === "approved" ? "bg-green-100 text-green-700" :
                              status === "rejected" ? "bg-red-100 text-red-700" :
                              "bg-amber-100 text-amber-700"
                            }`}>
                              {status === "approved" ? "Approuvé" : status === "rejected" ? "Rejeté" : "En attente"}
                            </span>
                          ) : (
                            <span className="text-gray-400">–</span>
                          )}
                        </td>

                        <td className="px-4 py-3 text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>

                        {/* Colonne Actions modifiée pour garantir Approuver/Rejeter */}
                        <td className="px-4 py-3 text-right space-x-2">
                          {/* Livreurs en attente : voir documents */}
                          {u.role === "courier" && status === "pending" && (
                            <button onClick={() => viewDocuments(u)} className="text-blue-600 hover:underline text-xs">Docs</button>
                          )}

                          {/* Pour TOUS les comptes non-admin, non-bloqués, qui ne sont pas déjà approuvés/rejetés */}
                          {u.role !== "admin" && u.role !== "blocked" && status !== "approved" && status !== "rejected" && (
                            <>
                              <button onClick={() => handleApprove(u.id)} className="text-green-600 hover:underline text-xs">Approuver</button>
                              <button onClick={() => handleReject(u.id)} className="text-red-500 hover:underline text-xs">Rejeter</button>
                            </>
                          )}

                          {/* Comptes bloqués : Activer */}
                          {u.role === "blocked" && (
                            <button onClick={() => handleActivate(u.id)} className="text-green-600 hover:underline text-xs">Activer</button>
                          )}

                          {/* Bloquer : seulement pour les comptes déjà approuvés ou rejetés (non admin, non bloqués) */}
                          {u.role !== "admin" && u.role !== "blocked" && (status === "approved" || status === "rejected") && (
                            <button onClick={() => handleBlock(u.id)} className="text-orange-600 hover:underline text-xs">Bloquer</button>
                          )}

                          {/* Supprimer (tous sauf admin) */}
                          {u.role !== "admin" && (
                            <button onClick={() => handleDelete(u.id)} className="text-red-500 hover:underline text-xs">Suppr.</button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Modale documents (inchangée) */}
          {showDocs && selectedUser && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowDocs(false)}>
              <div className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold">Documents de {selectedUser.firstName} {selectedUser.lastName}</h3>
                  <button onClick={() => setShowDocs(false)} className="text-gray-500 hover:text-gray-700">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedUser.cniUrl && <div><p className="text-sm font-medium mb-1">CNI</p><img src={selectedUser.cniUrl} alt="CNI" className="w-full h-40 object-contain rounded-xl border" /></div>}
                  {selectedUser.selfieUrl && <div><p className="text-sm font-medium mb-1">Selfie CNI</p><img src={selectedUser.selfieUrl} alt="Selfie" className="w-full h-40 object-contain rounded-xl border" /></div>}
                  {selectedUser.vehicleDocUrl && <div><p className="text-sm font-medium mb-1">Carte grise</p><img src={selectedUser.vehicleDocUrl} alt="Carte grise" className="w-full h-40 object-contain rounded-xl border" /></div>}
                  {selectedUser.drivingLicenseUrl && <div><p className="text-sm font-medium mb-1">Permis</p><img src={selectedUser.drivingLicenseUrl} alt="Permis" className="w-full h-40 object-contain rounded-xl border" /></div>}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}