import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { ApiRequestError } from "../lib/api";
import { validateClientInput } from "../lib/validation";
import type { Client, ClientInput, FieldErrors } from "../types";

interface ClientModalProps {
  client?: Client | null;
  onClose: () => void;
  onSave: (input: ClientInput) => Promise<void>;
}

export function ClientModal({ client, onClose, onSave }: ClientModalProps) {
  const isEditing = Boolean(client);
  const [nombre, setNombre] = useState(client?.nombre ?? "");
  const [correo, setCorreo] = useState(client?.correo ?? "");
  const [celular, setCelular] = useState(client?.celular ?? "");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setServerError(null);

    const payload: ClientInput = {
      nombre: nombre.trim(),
      correo: correo.trim(),
      celular: celular.trim(),
    };

    const validationErrors = validateClientInput(payload);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      await onSave(payload);
      onClose();
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setServerError(err.message);
        if (err.details) {
          setFieldErrors({
            nombre: err.details.nombre?.[0],
            correo: err.details.correo?.[0],
            celular: err.details.celular?.[0],
          });
        }
      } else {
        setServerError("Error inesperado al guardar el cliente.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">
            {isEditing ? "Editar cliente" : "Registrar nuevo cliente"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {serverError && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {serverError}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nombre *
            </label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. María González"
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
            {fieldErrors.nombre && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.nombre}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Correo electrónico *
            </label>
            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="Ej. maria@ejemplo.com"
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
            {fieldErrors.correo && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.correo}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Celular *
            </label>
            <input
              type="tel"
              value={celular}
              onChange={(e) => setCelular(e.target.value)}
              placeholder="Ej. +525512345678"
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
            {fieldErrors.celular && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.celular}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-sm font-medium text-white cursor-pointer"
            >
              {submitting
                ? "Guardando..."
                : isEditing
                  ? "Actualizar"
                  : "Guardar cliente"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
