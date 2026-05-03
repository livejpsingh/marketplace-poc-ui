export const UserRole = {
  BUYER: 'BUYER',
  SUPPLIER: 'SUPPLIER',
} as const;

export type UserRole = typeof UserRole[keyof typeof UserRole];

export interface User {
  email: string;
  fullName?: string;
  roles: string[];
}

export interface AuthResponse {
  accessToken?: string;
  token?: string;
  tokenType?: string;
  email?: string;
  fullName?: string;
  roles?: string[];
  user?: {
    email: string;
    fullName?: string;
    roles: string[];
  };
  expiresInSeconds?: number;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ApiError {
  status: number;
  message: string;
}
