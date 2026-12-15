
const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api/v1"
).replace(/\/$/, "");

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      payload?.message || `Request failed (${response.status})`,
      response.status
    );
  }

  return payload as T;
}

async function sendRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  const headers = new Headers(options.headers);

  if (!isFormData && options.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
    cache: "no-store",
  });

  return parseResponse<T>(response);
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  try {
    return await sendRequest<T>(path, options);
  } catch (error) {
    const isAuthEndpoint =
      path.startsWith("/auth/login") ||
      path.startsWith("/auth/member-login") ||
      path.startsWith("/auth/refresh");

    if (!(error instanceof ApiError) || error.status !== 401 || isAuthEndpoint) {
      throw error;
    }

    // Try to refresh the expired access token.
    try {
      await sendRequest("/auth/refresh", {
        method: "POST",
      });
    } catch {
      throw error;
    }

    // Retry the original request once.
    return sendRequest<T>(path, options);
  }
}

export const api = {
  get: <T>(path: string) => apiRequest<T>(path),

  post: <T>(path: string, body?: unknown) =>
    apiRequest<T>(path, {
      method: "POST",
      body: body === undefined ? undefined : JSON.stringify(body),
    }),

  patch: <T>(path: string, body: unknown) =>
    apiRequest<T>(path, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  put: <T>(path: string, body: unknown) =>
    apiRequest<T>(path, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  delete: <T>(path: string) =>
    apiRequest<T>(path, { method: "DELETE" }),

  upload: <T>(path: string, body: FormData) =>
    apiRequest<T>(path, {
      method: "POST",
      body,
    }),
};
