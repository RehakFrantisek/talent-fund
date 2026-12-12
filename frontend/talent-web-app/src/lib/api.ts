import { AdminUserUpdatePayload, ApiCampaign, AuthUser, CampaignFilters, CampaignOwner, CampaignPayload, PublicProfile } from "@/src/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
const TOKEN_STORAGE = "talent-fund-token";

// SVG is intentionally not supported (stored XSS risk); the backend rejects it as well.
const supportedImageExtensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);

function isSupportedImageUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  // Bundled frontend placeholders (SVG files from /public) are safe to display.
  if (url.startsWith("/placeholders/")) return true;
  const clean = url.split("?")[0]?.split("#")[0] ?? "";
  const match = clean.match(/\.([a-zA-Z0-9]+)$/);
  if (!match) return false;
  return supportedImageExtensions.has(`.${match[1].toLowerCase()}`);
}

type BackendCategory = "SPORT" | "SCIENCE" | "ART" | "OTHER";

interface BackendCampaignImage {
  id: string;
  url: string;
  sortOrder: number;
}

interface BackendCampaignReward {
  id: string;
  title: string;
  description: string;
  amount: number;
  imageUrl?: string | null;
  sortOrder: number;
}

interface BackendCampaign {
  id: string;
  title: string;
  shortDesc: string;
  story: string;
  category: BackendCategory;
  goalAmount: number;
  currentAmount: number;
  status: ApiCampaign["status"];
  coverImageUrl: string | null;
  images?: BackendCampaignImage[];
  rewards?: BackendCampaignReward[];
  owner?: CampaignOwner | null;
  ownerId?: string | null;
  createdAt: string;
  updatedAt: string;
}

const categoryToBackendMap: Record<ApiCampaign["category"], BackendCategory> = {
  Sport: "SPORT",
  Věda: "SCIENCE",
  Umění: "ART",
  Hudba: "OTHER",
  Technologie: "OTHER",
};

const categoryFromBackendMap: Record<BackendCategory, ApiCampaign["category"]> = {
  SPORT: "Sport",
  SCIENCE: "Věda",
  ART: "Umění",
  OTHER: "Technologie",
};

/** Result of an API call: either data, or a human readable (Czech) error message from the backend. */
export type ApiResult<T> = { ok: true; data: T; error?: undefined } | { ok: false; data: null; error: string; status: number };

export function getAuthToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_STORAGE);
}

function setAuthToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (!token) localStorage.removeItem(TOKEN_STORAGE);
  else localStorage.setItem(TOKEN_STORAGE, token);
  window.dispatchEvent(new Event("auth-changed"));
}

export function toAbsoluteImageUrl(url: string | null | undefined): string {
  if (!url) return "/placeholders/project-1.svg";
  if (url.startsWith("/placeholders/")) return url;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:image/") || url.startsWith("blob:")) return url;
  return `${API_URL}${url.startsWith("/") ? url : `/${url}`}`;
}

export function formatOwnerName(owner: CampaignOwner | null | undefined) {
  if (!owner) return "Mladý talent";
  return `${owner.firstName} ${owner.lastName}`.trim() || "Mladý talent";
}

function mapBackendCampaign(item: BackendCampaign): ApiCampaign {
  const sortedImages = [...(item.images ?? [])].sort((a, b) => a.sortOrder - b.sortOrder).filter((image) => isSupportedImageUrl(image.url));
  const fallbackCover = isSupportedImageUrl(item.coverImageUrl) ? item.coverImageUrl : null;
  const imageUrls = sortedImages.length ? sortedImages.map((image) => image.url) : fallbackCover ? [fallbackCover] : [];

  return {
    id: item.id,
    title: item.title,
    shortDesc: item.shortDesc,
    story: item.story,
    category: categoryFromBackendMap[item.category],
    goalAmount: item.goalAmount,
    currentAmount: item.currentAmount,
    status: item.status,
    coverImageUrl: imageUrls[0] ?? fallbackCover,
    imageUrls,
    images: sortedImages,
    rewards: [...(item.rewards ?? [])].sort((a, b) => a.sortOrder - b.sortOrder),
    owner: item.owner ?? null,
    ownerId: item.ownerId,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

function mapPayloadToBackend(payload: CampaignPayload) {
  return {
    title: payload.title,
    shortDesc: payload.shortDesc,
    story: payload.story,
    category: categoryToBackendMap[payload.category],
    goalAmount: payload.goalAmount,
    coverImageUrl: payload.coverImageUrl,
    imageUrls: payload.imageUrls,
    rewards: payload.rewards,
  };
}

function errorMessageFromBody(body: unknown, status: number): string {
  if (body && typeof body === "object" && "message" in body) {
    const message = (body as { message: unknown }).message;
    if (typeof message === "string" && message) return message;
    if (Array.isArray(message) && message.length) return message.map(String).join(" ");
  }
  if (status === 429) return "Příliš mnoho požadavků. Zkuste to prosím za chvíli.";
  if (status === 401) return "Nejste přihlášeni nebo vypršelo přihlášení.";
  if (status === 403) return "K této akci nemáte oprávnění.";
  if (status === 404) return "Požadovaný záznam nebyl nalezen.";
  return `Požadavek se nezdařil (HTTP ${status}).`;
}

async function apiRequest<T>(path: string, init?: RequestInit): Promise<ApiResult<T>> {
  let response: Response;
  try {
    const token = getAuthToken();
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init?.headers ?? {}),
      },
      cache: "no-store",
    });
  } catch {
    return { ok: false, data: null, error: "Backend není dostupný. Zkuste to prosím později.", status: 0 };
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) return { ok: false, data: null, error: errorMessageFromBody(body, response.status), status: response.status };
  return { ok: true, data: body as T };
}

/** Read helper for places that only need "data or nothing". */
async function tryFetch<T>(path: string, init?: RequestInit): Promise<T | null> {
  const result = await apiRequest<T>(path, init);
  return result.ok ? result.data : null;
}

function mapCampaignResult(result: ApiResult<BackendCampaign>): ApiResult<ApiCampaign> {
  return result.ok ? { ok: true, data: mapBackendCampaign(result.data) } : result;
}

export async function registerUser(payload: { firstName: string; lastName: string; birthDate: string; username: string; password: string }): Promise<ApiResult<AuthUser>> {
  const result = await apiRequest<{ token: string; user: AuthUser }>("/auth/register", { method: "POST", body: JSON.stringify(payload) });
  if (!result.ok) return result;
  setAuthToken(result.data.token);
  return { ok: true, data: result.data.user };
}

export async function loginUser(payload: { username: string; password: string }): Promise<ApiResult<AuthUser>> {
  const result = await apiRequest<{ token: string; user: AuthUser }>("/auth/login", { method: "POST", body: JSON.stringify(payload) });
  if (!result.ok) return result;
  setAuthToken(result.data.token);
  return { ok: true, data: result.data.user };
}

/** Revokes the session on the server (best effort) and forgets the token locally. */
export async function logoutUser() {
  if (getAuthToken()) await apiRequest<{ ok: boolean }>("/auth/logout", { method: "POST" });
  setAuthToken(null);
}

export async function getCurrentUser() {
  if (!getAuthToken()) return null;
  const result = await apiRequest<AuthUser>("/auth/me");
  // Expired or revoked session -> drop the stale token.
  if (!result.ok && result.status === 401) {
    if (typeof window !== "undefined") localStorage.removeItem(TOKEN_STORAGE);
    return null;
  }
  return result.ok ? result.data : null;
}

export async function updateMyProfile(payload: {
  firstName?: string;
  lastName?: string;
  birthDate?: string;
  password?: string;
  profileImageUrl?: string | null;
  category?: string | null;
  bio?: string | null;
  achievements?: string | null;
}) {
  return apiRequest<AuthUser>("/auth/me", { method: "PATCH", body: JSON.stringify(payload) });
}

export async function listPublicProfiles() {
  return tryFetch<PublicProfile[]>("/auth/profiles");
}

export async function getPublicProfile(id: string) {
  return tryFetch<PublicProfile>(`/auth/profiles/${encodeURIComponent(id)}`);
}

/** Uploads an image (JPG, PNG, WEBP, GIF) and returns its /uploads/... URL. */
export async function uploadCampaignImage(file: File): Promise<ApiResult<string>> {
  let base64: string;
  try {
    base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? "").split(",")[1] ?? "");
      reader.onerror = () => reject(new Error("read-failed"));
      reader.readAsDataURL(file);
    });
  } catch {
    return { ok: false, data: null, error: "Soubor se nepodařilo načíst.", status: 0 };
  }

  const result = await apiRequest<{ url: string }>("/campaigns/upload-image", { method: "POST", body: JSON.stringify({ fileName: file.name, data: base64 }) });
  return result.ok ? { ok: true, data: result.data.url } : result;
}

function buildCampaignParams(filters?: CampaignFilters) {
  const params = new URLSearchParams();
  const singleCategory = filters?.categories?.length === 1 ? filters.categories[0] : filters?.category;
  if (singleCategory && singleCategory !== "Vše") params.set("category", categoryToBackendMap[singleCategory]);
  if (filters?.q) params.set("q", filters.q);
  const singleStatus = filters?.statuses?.length === 1 ? filters.statuses[0] : filters?.status;
  if (singleStatus && singleStatus !== "Vše") params.set("status", singleStatus);
  if (filters?.ownerId) params.set("ownerId", filters.ownerId);
  return params;
}

export async function listCampaigns(filters?: CampaignFilters): Promise<ApiCampaign[] | null> {
  const params = buildCampaignParams(filters);
  if (typeof filters?.minGoal === "number") params.set("minGoal", String(filters.minGoal));
  if (typeof filters?.maxGoal === "number") params.set("maxGoal", String(filters.maxGoal));
  if (filters?.sort) params.set("sort", filters.sort);

  const backendData = await tryFetch<BackendCampaign[]>(`/campaigns${params.toString() ? `?${params.toString()}` : ""}`);
  return backendData ? backendData.map(mapBackendCampaign) : null;
}

export async function getCampaignGoalBounds(filters?: CampaignFilters): Promise<{ minGoal: number; maxGoal: number } | null> {
  const params = buildCampaignParams(filters);
  return tryFetch<{ minGoal: number; maxGoal: number }>(`/campaigns/goal-bounds${params.toString() ? `?${params.toString()}` : ""}`);
}

export async function getCampaign(id: string): Promise<ApiCampaign | null> {
  const backendCampaign = await tryFetch<BackendCampaign>(`/campaigns/${encodeURIComponent(id)}`);
  return backendCampaign ? mapBackendCampaign(backendCampaign) : null;
}

export async function updateCampaign(id: string, payload: CampaignPayload): Promise<ApiResult<ApiCampaign>> {
  return mapCampaignResult(await apiRequest<BackendCampaign>(`/campaigns/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(mapPayloadToBackend(payload)) }));
}

export async function createCampaign(payload: CampaignPayload): Promise<ApiResult<ApiCampaign>> {
  return mapCampaignResult(await apiRequest<BackendCampaign>("/campaigns", { method: "POST", body: JSON.stringify(mapPayloadToBackend(payload)) }));
}

export async function updateCampaignStatus(id: string, status: "DRAFT" | "PENDING_REVIEW" | "CHANGES_REQUESTED" | "APPROVED" | "REJECTED" | "COMPLETED" | "DELETED"): Promise<ApiResult<ApiCampaign>> {
  return mapCampaignResult(await apiRequest<BackendCampaign>(`/campaigns/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status }) }));
}

export async function submitCampaign(id: string): Promise<ApiResult<ApiCampaign>> {
  return mapCampaignResult(await apiRequest<BackendCampaign>(`/campaigns/${encodeURIComponent(id)}/submit`, { method: "POST" }));
}

export async function listUsersForAdmin() {
  return tryFetch<AuthUser[]>("/auth/admin/users");
}

export async function updateUserByAdmin(userId: string, payload: AdminUserUpdatePayload) {
  return apiRequest<AuthUser>(`/auth/admin/users/${encodeURIComponent(userId)}`, { method: "PATCH", body: JSON.stringify(payload) });
}
