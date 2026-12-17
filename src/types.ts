export type Role = "ADMIN" | "MANAGER" | "USER";

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface ManagedUser extends User {
  createdAt: string;
}

export interface Client {
  id: number;
  nombre: string;
  correo: string;
  celular: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClientInput {
  nombre: string;
  correo: string;
  celular: string;
}

export interface FieldErrors {
  nombre?: string;
  correo?: string;
  celular?: string;
  name?: string;
  email?: string;
  password?: string;
}
