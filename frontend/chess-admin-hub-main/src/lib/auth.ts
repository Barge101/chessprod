export type UserRole = "ADMIN" | "COACH" | "STUDENT";

export interface AuthUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse extends AuthUser {
  token: string;
  message: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phoneNumber: string;
}

export interface CreateCoachPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phoneNumber: string;
}

export interface UserProfileResponse extends AuthUser {
  status: string | null;
  enabled: boolean | null;
  phoneNumber: string | null;
  age: number | null;
  batchId: number | null;
  batchName: string | null;
}

export interface BatchResponse {
  id: number;
  name: string;
  coachId: number;
  coachName: string;
}

const TOKEN_STORAGE_KEY = "chess-admin-auth-token";
const USER_STORAGE_KEY = "chess-admin-auth-user";
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") || "http://localhost:8090";

interface ErrorPayload {
  error?: string;
  message?: string;
}

function buildUser(response: AuthResponse): AuthUser {
  return {
    id: response.id,
    firstName: response.firstName,
    lastName: response.lastName,
    email: response.email,
    role: response.role,
  };
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    let message = "Something went wrong. Please try again.";

    try {
      const errorPayload = (await response.json()) as ErrorPayload;
      message = errorPayload.error || errorPayload.message || message;
    } catch {
      message = response.statusText || message;
    }

    throw new Error(message);
  }

  return (await response.json()) as T;
}

async function authenticatedRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getStoredToken();
  if (!token) {
    throw new Error("Missing authentication token");
  }

  return request<T>(path, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init?.headers ?? {}),
    },
  });
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function getStoredUser() {
  const rawUser = localStorage.getItem(USER_STORAGE_KEY);
  if (!rawUser) {
    return null;
  }

  try {
    return JSON.parse(rawUser) as AuthUser;
  } catch {
    clearStoredAuth();
    return null;
  }
}

export function setStoredAuth(response: AuthResponse) {
  localStorage.setItem(TOKEN_STORAGE_KEY, response.token);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(buildUser(response)));
}

export function clearStoredAuth() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

export function isAuthenticated() {
  return Boolean(getStoredToken());
}

export async function login(payload: LoginPayload) {
  const response = await request<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  setStoredAuth(response);
  return response;
}

export async function signup(payload: SignupPayload) {
  const response = await request<AuthResponse>("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  setStoredAuth(response);
  return response;
}

export async function fetchCurrentUser() {
  const user = await authenticatedRequest<AuthUser>("/api/users/me");

  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  return user;
}

export async function createCoach(payload: CreateCoachPayload) {
  return authenticatedRequest<UserProfileResponse>("/api/admin/coaches", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchAllCoaches() {
  return authenticatedRequest<UserProfileResponse[]>("/api/admin/coaches");
}

export async function fetchAllBatches() {
  return authenticatedRequest<BatchResponse[]>("/api/admin/batches");
}

export function getApiBaseUrl() {
  return API_BASE_URL;
}
