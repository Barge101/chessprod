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

export interface CreateStudentPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  age: number;
  phoneNumber: string;
  address: string;
  parentName: string;
  parentContact: string;
}

export interface UpdateStudentPayload {
  firstName: string;
  lastName: string;
  email: string;
  age: number;
  phoneNumber: string;
  address: string;
  parentName: string;
  parentContact: string;
}

export interface UserProfileResponse extends AuthUser {
  status: string | null;
  enabled: boolean | null;
  phoneNumber: string | null;
  age: number | null;
  address: string | null;
  parentName: string | null;
  parentContact: string | null;
  batchId: number | null;
  batchName: string | null;
}

export interface BatchResponse {
  id: number;
  name: string;
  type: BatchType;
  timeSlot: string;
  studentLimit: number;
  monthlyFeeInr: number;
  coachId: number;
  coachName: string;
  studentCount: number;
  students: BatchStudentResponse[];
}

export interface BatchStudentResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

export type BatchType =
  | "ONLINE_GROUP"
  | "ONLINE_PERSONAL"
  | "OFFLINE_GROUP"
  | "OFFLINE_PERSONAL";

export interface CreateBatchPayload {
  name: string;
  type: BatchType;
  timeSlot: string;
  studentLimit?: number;
  monthlyFeeInr: number;
  coachId: number;
  studentIds: number[];
}

export interface UpdateBatchPayload {
  name: string;
  type: BatchType;
  timeSlot: string;
  studentLimit?: number;
  monthlyFeeInr: number;
  studentIds: number[];
}

export type StudentPaymentStatus = "PENDING" | "PAID" | "FAILED";
export type PaymentMethod = "RAZORPAY";

export interface StudentPaymentItem {
  id: number;
  paymentCode: string;
  description: string;
  amountInPaise: number;
  currency: string;
  status: StudentPaymentStatus;
  method: PaymentMethod | null;
  dueDate: string | null;
  paidAt: string | null;
  createdAt: string;
}

export interface StudentPaymentSummary {
  totalPaidInPaise: number;
  pendingInPaise: number;
  nextDueDate: string | null;
}

export interface StudentPaymentOverview {
  summary: StudentPaymentSummary;
  pendingPayments: StudentPaymentItem[];
  paymentHistory: StudentPaymentItem[];
}

export interface StudentPaymentOrderResponse {
  paymentId: number;
  razorpayOrderId: string;
  keyId: string;
  amountInPaise: number;
  currency: string;
  studentName: string;
  studentEmail: string;
  description: string;
}

export interface AttendanceStudent {
  studentId: number;
  firstName: string;
  lastName: string;
  email: string;
  present: boolean;
}

export interface AttendanceResponse {
  batchId: number;
  batchName: string;
  attendanceDate: string;
  saved: boolean;
  locked: boolean;
  students: AttendanceStudent[];
}

export interface SaveAttendancePayload {
  batchId: number;
  attendanceDate: string;
  students: Array<{
    studentId: number;
    present: boolean;
  }>;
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

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return (await response.json()) as T;
  }

  return (await response.text()) as T;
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

export async function fetchAllStudents() {
  return authenticatedRequest<UserProfileResponse[]>("/api/admin/students");
}

export async function fetchCoachStudents() {
  return authenticatedRequest<UserProfileResponse[]>("/api/coach/students");
}

export async function createStudent(payload: CreateStudentPayload) {
  return authenticatedRequest<UserProfileResponse>("/api/admin/students", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function createCoachStudent(payload: CreateStudentPayload) {
  return authenticatedRequest<UserProfileResponse>("/api/coach/students", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateStudent(studentId: number, payload: UpdateStudentPayload) {
  return authenticatedRequest<UserProfileResponse>(`/api/admin/students/${studentId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function updateCoachStudent(studentId: number, payload: UpdateStudentPayload) {
  return authenticatedRequest<UserProfileResponse>(`/api/coach/students/${studentId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function deleteStudent(studentId: number) {
  return authenticatedRequest<string>(`/api/admin/students/${studentId}`, {
    method: "DELETE",
  });
}

export async function deleteCoachStudent(studentId: number) {
  return authenticatedRequest<string>(`/api/coach/students/${studentId}`, {
    method: "DELETE",
  });
}

export async function fetchAllBatches() {
  return authenticatedRequest<BatchResponse[]>("/api/admin/batches");
}

export async function fetchCoachBatches() {
  return authenticatedRequest<BatchResponse[]>("/api/coach/batches");
}

export async function createBatch(payload: CreateBatchPayload) {
  return authenticatedRequest<BatchResponse>("/api/admin/batches", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function createCoachBatch(payload: Omit<CreateBatchPayload, "coachId">) {
  return authenticatedRequest<BatchResponse>("/api/coach/batches", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateBatch(batchId: number, payload: UpdateBatchPayload) {
  return authenticatedRequest<BatchResponse>(`/api/admin/batches/${batchId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function updateCoachBatch(batchId: number, payload: UpdateBatchPayload) {
  return authenticatedRequest<BatchResponse>(`/api/coach/batches/${batchId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function deleteBatch(batchId: number) {
  return authenticatedRequest<string>(`/api/admin/batches/${batchId}`, {
    method: "DELETE",
  });
}

export async function deleteCoachBatch(batchId: number) {
  return authenticatedRequest<string>(`/api/coach/batches/${batchId}`, {
    method: "DELETE",
  });
}

export async function fetchStudentPayments() {
  return authenticatedRequest<StudentPaymentOverview>("/api/student/payments");
}

export async function fetchCoachAttendance(batchId: number, attendanceDate: string) {
  const params = new URLSearchParams({
    batchId: String(batchId),
    attendanceDate,
  });

  return authenticatedRequest<AttendanceResponse>(`/api/coach/attendance?${params.toString()}`);
}

export async function saveCoachAttendance(payload: SaveAttendancePayload) {
  return authenticatedRequest<AttendanceResponse>("/api/coach/attendance", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function createStudentPaymentOrder(paymentId: number) {
  return authenticatedRequest<StudentPaymentOrderResponse>(`/api/student/payments/${paymentId}/order`, {
    method: "POST",
  });
}

export async function verifyStudentPayment(
  paymentId: number,
  payload: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  },
) {
  return authenticatedRequest<StudentPaymentItem>(`/api/student/payments/${paymentId}/verify`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getApiBaseUrl() {
  return API_BASE_URL;
}
