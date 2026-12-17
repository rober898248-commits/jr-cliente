import { useCallback, useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { ApiRequestError, fetchUsers, updateUserRole } from "../lib/api";
import type { ManagedUser, Role } from "../types";

interface UsersRolesPanelProps {
  token: string;
  currentUserId: number;
  onUnauthorized: () => void;
}

const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Admin",
  MANAGER: "Gerente",
  USER: "Usuario",
};

export function UsersRolesPanel({
  token,
  currentUserId,
  onUnauthorized,
}: UsersRolesPanelProps) {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchUsers(token);
      setUsers(data.users);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        if (err.status === 401) {
          onUnauthorized();
          return;
        }
        setError(err.message);
      } else {
        setError("No se pudieron cargar los usuarios.");
      }
    } finally {
      setLoading(false);
    }
  }, [token, onUnauthorized]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  async function handleRoleChange(userId: number, newRole: Role) {
    setError(null);
    setSuccessMessage(null);
    setUpdatingId(userId);
    try {
      const res = await updateUserRole(token, userId, newRole);
      setUsers((prev) =>
        prev.map((item) => (item.id === userId ? res.user : item))
      );
      setSuccessMessage(
        `Rol actualizado para ${res.user.name} a ${ROLE_LABELS[res.user.role]}.`
      );
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.message);
      } else {
        setError("No se pudo actualizar el rol.");
      }
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 rounded-xl bg-indigo-50 border border-indigo-200 p-4 text-sm text-indigo-900">
        <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 text-indigo-600" />
        <div>
          Asigna el rol <strong>Gerente</strong> (<code>MANAGER</code>) a otros
          usuarios para que también puedan registrar, editar y eliminar clientes.
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
          {successMessage}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="px-6 py-3.5">Nombre</th>
                <th className="px-6 py-3.5">Correo</th>
                <th className="px-6 py-3.5">Rol actual</th>
                <th className="px-6 py-3.5 text-right">Asignar rol</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-slate-500">
                    Cargando usuarios...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-slate-500">
                    No hay usuarios registrados.
                  </td>
                </tr>
              ) : (
                users.map((item) => {
                  const isSelf = item.id === currentUserId;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-4 font-medium text-slate-900">
                        {item.name}
                        {isSelf && (
                          <span className="ml-2 text-xs text-slate-400">(Tú)</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-600">{item.email}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            item.role === "ADMIN"
                              ? "bg-emerald-100 text-emerald-800"
                              : item.role === "MANAGER"
                                ? "bg-indigo-100 text-indigo-800"
                                : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {ROLE_LABELS[item.role]}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <select
                          aria-label={`Rol de ${item.name}`}
                          value={item.role}
                          disabled={isSelf || updatingId === item.id}
                          onChange={(e) =>
                            void handleRoleChange(item.id, e.target.value as Role)
                          }
                          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-800 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="USER">Usuario (Solo lectura)</option>
                          <option value="MANAGER">Gerente (CRUD clientes)</option>
                          <option value="ADMIN">Admin (Control total)</option>
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
