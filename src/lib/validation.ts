import type { ClientInput, FieldErrors } from "../types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateClientInput(input: ClientInput): FieldErrors {
  const errors: FieldErrors = {};

  const nombre = input.nombre.trim();
  if (nombre.length < 2) {
    errors.nombre = "El nombre debe tener al menos 2 caracteres.";
  } else if (nombre.length > 120) {
    errors.nombre = "El nombre no puede superar los 120 caracteres.";
  }

  const correo = input.correo.trim();
  if (!EMAIL_REGEX.test(correo)) {
    errors.correo = "Ingresa un correo electrónico válido.";
  }

  const celularDigits = input.celular.trim().replace(/[\s()-]/g, "");
  if (!/^\+?[0-9]{7,15}$/.test(celularDigits)) {
    errors.celular =
      "El celular debe tener entre 7 y 15 dígitos (opcionalmente con + al inicio).";
  }

  return errors;
}
