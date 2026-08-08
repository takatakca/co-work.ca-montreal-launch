// Backend API client. Everything degrades gracefully when VITE_API_BASE_URL is unset,
// so the Lovable preview and the static MochaHost export keep working.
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
    const res = await fetch(url(path), {
      ...rest,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    });
    const text = await res.text();
    const json = text ? JSON.parse(text) : null;
    if (!res.ok) {
      const message = json?.error?.message ?? `Request failed (${res.status})`;
      return { ok: false, error: message, status: res.status };
    }
    return { ok: true, data: json as T };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "network_error" };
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
