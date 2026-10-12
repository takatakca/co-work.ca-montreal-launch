/**
 * Only return same-origin, root-relative navigation paths after authentication.
 * Never trust a raw ?redirect= value as a URL (backslash can become a leading //).
 */
export function safeRedirect(param: string | null | undefined): string | null {
  if (typeof param !== "string" || !param.startsWith("/") || param.startsWith("//")) return null;
  if (param.length > 2048 || /[\\\u0000-\u001f\u007f]/.test(param)) return null;
  // Encoded backslashes, slashes and controls are risky across multiple decoders.
  if (/%(?:2f|5c|0[0-9a-f]|1[0-9a-f]|7f)/i.test(param)) return null;

  const origin = "https://co-work.invalid";
  try {
    const url = new URL(param, origin);
    if (url.origin !== origin) return null;
    if (!url.pathname.startsWith("/") || url.pathname.startsWith("//")) return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}
