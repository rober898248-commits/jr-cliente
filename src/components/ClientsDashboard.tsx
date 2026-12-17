import { useCallback, useEffect, useState } from "react";
import {
  LogOut,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  ShieldAlert,
  UserCog,
} from "lucide-react";
import {
  ApiRequestError,
  createClient,
  deleteClient,
  fetchClients,
  updateClient,
} from "../lib/api";
import type { Client, ClientInput, Role, User } from "../types";
import { ClientModal } from "./ClientModal";
import { UsersRolesPanel } from "./UsersRolesPanel";

interface ClientsDashboardProps {
  token: string;
  user: User;
  onLogout: () => void;
}

const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Admin",
  MANAGER: "Gerente",
  USER: "Usuario",
};

export function ClientsDashboard({
  token,
  user,
  onLogout,
}: ClientsDashboardProps) {
  const isAdmin = user.role === "ADMIN";
  const canManageClients = user.role === "ADMIN" || user.role === "MANAGER";
  const [activeTab, setActiveTab] = useState<"clients" | "users">("clients");
  const [clients, setClients] = useState<Client[]>([]);
  const [searchNombre, setSearchNombre] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  const loadClients = useCallback(
    async (filterValue: string) => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchClients(token, filterValue);
        setClients(data.clients);
      } catch (err) {
        if (err instanceof ApiRequestError) {
          if (err.status === 401) {
            onLogout();
            return;
          }
          setError(err.message);
        } else {
          setError("No se pudieron cargar los clientes.");
        }
      } finally {
        setLoading(false);
      }
    },
    [token, onLogout]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadClients(searchNombre);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchNombre, loadClients]);

  async function handleSaveClient(input: ClientInput) {
    if (editingClient) {
      await updateClient(token, editingClient.id, input);
    } else {
      await createClient(token, input);
    }
    await loadClients(searchNombre);
  }

  async function handleDelete(client: Client) {
    if (!window.confirm(`¿Eliminar al cliente "${client.nombre}"?`)) {
      return;
    }
    try {
      await deleteClient(token, client.id);
      await loadClients(searchNombre);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.message);
      } else {
        setError("No se pudo eliminar el cliente.");
      }
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                Gestión de Clientes
              </h1>
              <p className="text-xs text-slate-500">
                {user.name} ({user.email})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                isAdmin
                  ? "bg-emerald-100 text-emerald-800"
                  : user.role === "MANAGER"
                    ? "bg-indigo-100 text-indigo-800"
                    : "bg-slate-200 text-slate-700"
              }`}
            >
              Rol: {ROLE_LABELS[user.role]}
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {isAdmin && (
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <button
              type="button"
              onClick={() => setActiveTab("clients")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                activeTab === "clients"
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              <Users className="w-4 h-4" />
              Clientes
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("users")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                activeTab === "users"
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              <UserCog className="w-4 h-4" />
              Usuarios y roles
            </button>
          </div>
        )}

        {isAdmin && activeTab === "users" ? (
          <UsersRolesPanel
            token={token}
            currentUserId={user.id}
            onUnauthorized={onLogout}
          />
        ) : (
          <>
            {!canManageClients && (
              <div className="flex items-start gap-3 rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-800">
                <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  Tienes acceso de solo lectura (<strong>rol Usuario</strong>).
                  Solo un usuario con rol <strong>Admin</strong> o{" "}
                  <strong>Gerente</strong> puede registrar, editar o eliminar
                  clientes.
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchNombre}
                  onChange={(e) => setSearchNombre(e.target.value)}
                  placeholder="Buscar cliente por nombre..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              {canManageClients && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingClient(null);
                    setModalOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-sm transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Nuevo cliente
                </button>
              )}
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      <th className="px-6 py-3.5">Nombre</th>
                      <th className="px-6 py-3.5">Correo</th>
                      <th className="px-6 py-3.5">Celular</th>
                      {canManageClients && (
                        <th className="px-6 py-3.5 text-right">Acciones</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {loading ? (
                      <tr>
                        <td
                          colSpan={canManageClients ? 4 : 3}
                          className="px-6 py-10 text-center text-slate-500"
                        >
                          Cargando clientes...
                        </td>
                      </tr>
                    ) : clients.length === 0 ? (
                      <tr>
                        <td
                          colSpan={canManageClients ? 4 : 3}
                          className="px-6 py-10 text-center text-slate-500"
                        >
                          {searchNombre.trim()
                            ? `No se encontraron clientes que coincidan con "${searchNombre}".`
                            : "Aún no hay clientes registrados."}
                        </td>
                      </tr>
                    ) : (
                      clients.map((client) => (
                        <tr key={client.id} className="hover:bg-slate-50/70">
                          <td className="px-6 py-4 font-medium text-slate-900">
                            {client.nombre}
                          </td>
                          <td className="px-6 py-4 text-slate-600">
                            {client.correo}
                          </td>
                          <td className="px-6 py-4 text-slate-600">
                            {client.celular}
                          </td>
                          {canManageClients && (
                            <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingClient(client);
                                  setModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                Editar
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDelete(client)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Eliminar
                              </button>
                            </td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>

      {modalOpen && (
        <ClientModal
          client={editingClient}
          onClose={() => {
            setModalOpen(false);
            setEditingClient(null);
          }}
          onSave={handleSaveClient}
        />
      )}
    </div>
  );
}
