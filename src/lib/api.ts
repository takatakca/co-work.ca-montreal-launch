// Backend API client. Everything degrades gracefully when VITE_API_BASE_URL is unset,
// so disconnected staging previews and static exports fail safely.
import { siteConfig } from "@/config/site";

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string; status?: number };

export const hasBackend = () => Boolean(siteConfig.apiBaseUrl);

function url(path: string) {
  return `${siteConfig.apiBaseUrl.replace(/\/$/, "")}${path}`;
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit & { token?: string | null; timeoutMs?: number } = {},
): Promise<ApiResult<T>> {
  if (!hasBackend()) return { ok: false, error: "backend_not_configured" };

  const { token, timeoutMs = 12000, headers, ...rest } = init;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    // The target is a configured CO-WORK service, not an arbitrary redirect
    // destination. Never forward a canonical TAKATAK bearer token or browser
    // cookies to a different origin, even if the API proxy is misconfigured.
    const requestHeaders = new Headers(headers);
    requestHeaders.set("Accept", "application/json");
    requestHeaders.set("Content-Type", "application/json");
    // Only the caller-approved session parameter may authorize a request.
    // Never honor an ad-hoc Authorization header supplied without a session.
    requestHeaders.delete("Authorization");
    if (token) requestHeaders.set("Authorization", `Bearer ${token}`);
    const res = await fetch(url(path), {
      ...rest,
      redirect: "error",
      credentials: "omit",
      cache: token ? "no-store" : rest.cache,
      signal: controller.signal,
      headers: requestHeaders,
    });
    if (!(res.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) {
      return { ok: false, error: "invalid_api_response", status: res.status };
    }
    const text = await res.text();
    if (text.length > 262144) {
      return { ok: false, error: "api_response_too_large", status: res.status };
    }
    let json: unknown;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      return { ok: false, error: "invalid_api_response", status: res.status };
    }
    if (!res.ok) {
      const value = json as { error?: { message?: unknown } } | null;
      const provided = value?.error?.message;
      const message = typeof provided === "string" && provided.length <= 300
        ? provided : `Request failed (${res.status})`;
      return { ok: false, error: message, status: res.status };
    }
    return { ok: true, data: json as T };
  } catch {
    // Network, timeout and disallowed redirect errors are deliberately
    // generic: do not reflect upstream URLs, headers or credentials to UI.
    return { ok: false, error: "network_error" };
  } finally {
    clearTimeout(timer);
  }
}

export type IntegrationItem = {
  key: string;
  label: string;
  status: "active" | "setup_required" | "disabled" | "coming_soon";
  clientVisible: boolean;
  description: string;
};

export async function fetchIntegrationStatus() {
  return apiFetch<{ items: IntegrationItem[] }>("/api/public/integrations/status", { method: "GET" });
}

export type BackendAiResult = {
  answer: string;
  detectedIntent: string;
  recommendations: Array<{ kind: string; key: string; label: string; reason: string; score: number }>;
  nextActions: Array<{ label: string; action: string }>;
  confidence: number;
  source: string;
};

export async function backendAiSearch(query: string, language: "en" | "fr", sessionId?: string) {
  return apiFetch<BackendAiResult>("/api/ai/search", {
    method: "POST",
    body: JSON.stringify({ query, language, sessionId }),
  });
}
