export type UserRole = "ADMIN" | "COACH" | "STUDENT";

export interface AuthUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  phoneNumber?: string | null;
  alternatePhoneNumber?: string | null;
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
  alternatePhoneNumber?: string;
}

export interface CreateCoachPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phoneNumber: string;
  alternatePhoneNumber?: string;
  address: string;
  chessComUsername: string;
}

export interface UpdateCoachPayload {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  alternatePhoneNumber?: string;
  address: string;
  chessComUsername: string;
}

export interface CreateStudentPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  age: number;
  phoneNumber: string;
  alternatePhoneNumber?: string;
  address: string;
  parentName: string;
  parentContact: string;
  chessComUsername: string;
}

export interface UpdateStudentPayload {
  firstName: string;
  lastName: string;
  email: string;
  age: number;
  phoneNumber: string;
  alternatePhoneNumber?: string;
  address: string;
  parentName: string;
  parentContact: string;
  chessComUsername: string;
}

export interface UpdateProfilePayload {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  alternatePhoneNumber?: string | null;
  age?: number | null;
  address?: string | null;
  parentName?: string | null;
  parentContact?: string | null;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface UserProfileResponse extends AuthUser {
  status: string | null;
  enabled: boolean | null;
  phoneNumber: string | null;
  alternatePhoneNumber?: string | null;
  age: number | null;
  address: string | null;
  parentName: string | null;
  parentContact: string | null;
  chessComProfile: ChessComProfile | null;
  batchId: number | null;
  batchName: string | null;
  coachId: number | null;
  coachName: string | null;
}

export interface ChessComProfile {
  username: string;
  url: string | null;
  avatar: string | null;
  title: string | null;
  name: string | null;
  location: string | null;
  country: string | null;
  followers: number | null;
  joinedAt: number | null;
  lastOnlineAt: number | null;
  status: string | null;
  league: string | null;
  streamer: boolean | null;
  verified: boolean | null;
}

export interface ChessComCategoryStats {
  key: string;
  label: string;
  rating: number | null;
  games: number | null;
  wins: number | null;
  losses: number | null;
  draws: number | null;
  bestRating: number | null;
}

export interface ChessComStatsResponse {
  username: string;
  categories: ChessComCategoryStats[];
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
  chessComProfile: ChessComProfile | null;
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

export type StudentPaymentStatus = "PENDING" | "IN_REVIEW" | "PAID" | "FAILED";
export type PaymentMethod = "RAZORPAY" | "UPI" | "CASH";

export interface StudentPaymentItem {
  id: number;
  paymentCode: string;
  description: string;
  amountInPaise: number;
  currency: string;
  status: StudentPaymentStatus;
  method: PaymentMethod | null;
  adminComment: string | null;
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

export interface ManagedStudentPaymentRow {
  proofId: string | null;
  description: string;
  paymentId: number;
  paymentCode: string;
  studentId: number;
  studentName: string;
  amountInPaise: number;
  currency: string;
  status: StudentPaymentStatus;
  method: PaymentMethod | null;
  adminComment: string | null;
  dueDate: string | null;
  paidAt: string | null;
  createdAt: string;
}

export interface ManagedStudentPaymentBatch {
  batchId: number;
  batchName: string;
  coachName: string;
  schedule: string;
  payments: ManagedStudentPaymentRow[];
}

export interface ManagedStudentPaymentsOverview {
  monthKey: string;
  totalCollectedInPaise: number;
  pendingInPaise: number;
  batches: ManagedStudentPaymentBatch[];
}
export async function fetchMyBatch() {
  return authenticatedRequest<BatchResponse>("/api/student/batch");
}
export interface AttendanceStudent {
  studentId: number;
  firstName: string;
  lastName: string;
  email: string;
  chessComProfile: ChessComProfile | null;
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

export type EnquiryStatus = "NEW" | "IN_PROGRESS" | "ENROLLED" | "REJECTED";

export interface CreateEnquiryPayload {
  studentName: string;
  whatsappNumber: string;
  age: number;
  address: string;
  message: string;
}

export interface EnquiryResponse {
  id: number;
  studentName: string;
  whatsappNumber: string;
  age: number | null;
  address: string | null;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SaveAttendancePayload {
  batchId: number;
  attendanceDate: string;
  students: Array<{
    studentId: number;
    present: boolean;
  }>;
}
export interface StudentAttendanceSummary {
  totalClasses: number;
  presentCount: number;
  absentCount: number;
  percentage: number;
}

export interface StudentAttendanceHistory {
  id: number;
  attendanceDate: string;
  present: boolean;
  batchName: string;
  markedByName: string;
}

export interface StudentAttendanceOverview {
  summary: StudentAttendanceSummary;
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  history: StudentAttendanceHistory[];
}

export async function fetchMyAttendance(page = 0, size = 10) {
  const params = new URLSearchParams({
    page: String(page),
    size: String(size),
  });

  return authenticatedRequest<StudentAttendanceOverview>(
    `/api/student/attendance?${params.toString()}`,
  );
}
const TOKEN_STORAGE_KEY = "chess-admin-auth-token";
const USER_STORAGE_KEY = "chess-admin-auth-user";
const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(
    /\/$/,
    "",
  ) || "http://localhost:8090";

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
    phoneNumber: response.phoneNumber,
    alternatePhoneNumber: response.alternatePhoneNumber,
  };
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(init?.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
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

  if (contentType.startsWith("image/")) return (await response.blob()) as T;
  return (await response.text()) as T;
}

async function authenticatedRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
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
  const user = await authenticatedRequest<UserProfileResponse>("/api/users/me");

  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  return user;
}

export async function fetchMyProfile() {
  return authenticatedRequest<UserProfileResponse>("/api/users/me");
}

export async function updateMyProfile(payload: UpdateProfilePayload) {
  const response = await authenticatedRequest<AuthResponse>(
    "/api/users/me/profile",
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );

  setStoredAuth(response);
  return response;
}

export async function changeMyPassword(payload: ChangePasswordPayload) {
  return authenticatedRequest<string>("/api/users/me/password", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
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

export async function fetchCoachChessComStats(coachId: number) {
  return authenticatedRequest<ChessComStatsResponse>(
    `/api/admin/coaches/${coachId}/chess-com/stats`,
  );
}

export async function fetchCoach(coachId: number) {
  return authenticatedRequest<UserProfileResponse>(
    `/api/admin/coaches/${coachId}`,
  );
}

export async function updateCoach(
  coachId: number,
  payload: UpdateCoachPayload,
) {
  return authenticatedRequest<UserProfileResponse>(
    `/api/admin/coaches/${coachId}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export async function deleteCoach(coachId: number) {
  return authenticatedRequest<string>(`/api/admin/coaches/${coachId}`, {
    method: "DELETE",
  });
}

export async function fetchAllStudents() {
  return authenticatedRequest<UserProfileResponse[]>("/api/admin/students");
}

export async function fetchCoachStudents() {
  return authenticatedRequest<UserProfileResponse[]>("/api/coach/students");
}

export async function fetchStudent(studentId: number) {
  return authenticatedRequest<UserProfileResponse>(
    `/api/admin/students/${studentId}`,
  );
}

export async function fetchCoachStudent(studentId: number) {
  return authenticatedRequest<UserProfileResponse>(
    `/api/coach/students/${studentId}`,
  );
}

export async function fetchStudentChessComStats(studentId: number) {
  return authenticatedRequest<ChessComStatsResponse>(
    `/api/admin/students/${studentId}/chess-com/stats`,
  );
}

export async function fetchCoachStudentChessComStats(studentId: number) {
  return authenticatedRequest<ChessComStatsResponse>(
    `/api/coach/students/${studentId}/chess-com/stats`,
  );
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

export async function updateStudent(
  studentId: number,
  payload: UpdateStudentPayload,
) {
  return authenticatedRequest<UserProfileResponse>(
    `/api/admin/students/${studentId}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export async function updateCoachStudent(
  studentId: number,
  payload: UpdateStudentPayload,
) {
  return authenticatedRequest<UserProfileResponse>(
    `/api/coach/students/${studentId}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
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

export async function createCoachBatch(
  payload: Omit<CreateBatchPayload, "coachId">,
) {
  return authenticatedRequest<BatchResponse>("/api/coach/batches", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateBatch(
  batchId: number,
  payload: UpdateBatchPayload,
) {
  return authenticatedRequest<BatchResponse>(`/api/admin/batches/${batchId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function updateCoachBatch(
  batchId: number,
  payload: UpdateBatchPayload,
) {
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

export async function fetchAdminManagedStudentPayments() {
  return authenticatedRequest<ManagedStudentPaymentsOverview>(
    "/api/student/payments/admin/overview",
  );
}

export async function fetchCoachManagedStudentPayments() {
  return authenticatedRequest<ManagedStudentPaymentsOverview>(
    "/api/student/payments/coach/overview",
  );
}

export async function markStudentPaymentPaidByAdmin(
  paymentId: number,
  comment: string,
) {
  return authenticatedRequest<StudentPaymentItem>(
    `/api/student/payments/admin/${paymentId}/mark-paid`,
    {
      method: "PATCH",
      body: JSON.stringify({ comment }),
    },
  );
}

export async function fetchCoachAttendance(
  batchId: number,
  attendanceDate: string,
) {
  const params = new URLSearchParams({
    batchId: String(batchId),
    attendanceDate,
  });

  return authenticatedRequest<AttendanceResponse>(
    `/api/coach/attendance?${params.toString()}`,
  );
}

export async function saveCoachAttendance(payload: SaveAttendancePayload) {
  return authenticatedRequest<AttendanceResponse>("/api/coach/attendance", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

const paymentsPath = "/api/student/payments";

function proofPath(row: ManagedStudentPaymentRow) {
  return `${paymentsPath}/admin/${row.paymentId}/proof/${row.proofId}`;
}

export function paymentImage(row?: ManagedStudentPaymentRow) {
  return authenticatedRequest<Blob | undefined>(
    row ? proofPath(row) : `${paymentsPath}/qr`,
  );
}

export function uploadPaymentImage(file: File, paymentId?: number) {
  const body = new FormData();
  body.append("image", file);
  const path = paymentId === undefined ? "admin/qr" : `${paymentId}/proof`;
  return authenticatedRequest<void | StudentPaymentItem>(
    `${paymentsPath}/${path}`,
    { method: "POST", body },
  );
}

export function fetchReviews() {
  return authenticatedRequest<ManagedStudentPaymentRow[]>(
    `${paymentsPath}/admin/reviews`,
  );
}

export function reviewPayment(
  row: ManagedStudentPaymentRow,
  approve: boolean,
  comment: string,
) {
  return authenticatedRequest<StudentPaymentItem>(
    `${proofPath(row)}?approve=${approve}`,
    {
      method: "PATCH",
      body: JSON.stringify({ comment }),
    },
  );
}

export async function createEnquiry(payload: CreateEnquiryPayload) {
  return request<EnquiryResponse>("/api/enquiries", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchAllEnquiries() {
  return authenticatedRequest<EnquiryResponse[]>("/api/admin/enquiries");
}

export async function updateEnquiryStatus(
  enquiryId: number,
  status: EnquiryStatus,
) {
  return authenticatedRequest<EnquiryResponse>(
    `/api/admin/enquiries/${enquiryId}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
  );
}

export function getApiBaseUrl() {
  return API_BASE_URL;
}

export interface AdminDashboardMetric {
  month: string;
  newStudents: number;
  revenueInPaise: number;
  attendanceRate: number;
}

export interface AdminDashboardResponse {
  totalStudents: number;
  activeStudents: number;
  batchCount: number;
  coachCount: number;
  paidThisMonthInPaise: number;
  pendingPaymentCount: number;
  pendingPaymentAmountInPaise: number;
  openEnquiryCount: number;
  monthlyMetrics: AdminDashboardMetric[];
}

export async function fetchAdminDashboard() {
  return authenticatedRequest<AdminDashboardResponse>("/api/admin/dashboard");
}
