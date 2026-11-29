import type { AdapterContext, WebFetchProvider, WebSearchProvider } from "@rakazo/adapter-kit";
import { normalizedHttpUrl } from "@rakazo/core/egress";
import { imageToolResult } from "../media/tool-result-image.js";
import { clampMaxChars, clampMaxResults, clampOffset } from "./web-limits.js";

/**
 * Remember an https image a fetched page named, and the page it came from. Text in the run cannot
 * add one. The first page wins. An image with no page is still trusted, with an empty page.
 */
export function rememberFetchedPageImage(
  urls: Map<string, string>,
  image: unknown,
  pageUrl?: unknown,
) {
  if (typeof image !== "string") return;
  const url = normalizedHttpUrl(image);
  if (!url?.startsWith("https://") || urls.has(url)) return;
  const page = typeof pageUrl === "string" ? normalizedHttpUrl(pageUrl) : undefined;
  urls.set(url, page ?? "");
}

export async function webSearchFromTool(
  search: WebSearchProvider,
  context: AdapterContext,
  args: Record<string, unknown>,
) {
  const query = String(args.query ?? "").trim();
  if (!query) return { error: "query is required" };
  try {
    const results = await search.search(
      {
        query,
        maxResults: clampMaxResults(args.maxResults),
        signal: context.signal,
      },
      context,
    );
    return { results };
  } catch (error) {
    return { error: webToolError(error) };
  }
}

/** A picture comes back as image input when the run's model can see, and as a short note when not. */
export async function webFetchFromTool(
  fetchProvider: WebFetchProvider,
  context: AdapterContext,
  args: Record<string, unknown>,
  modelSeesImages = false,
) {
  const url = String(args.url ?? "").trim();
  if (!url) return { error: "url is required" };
  try {
    const result = await fetchProvider.fetch(
      {
        url,
        maxChars: clampMaxChars(args.maxChars),
        offset: clampOffset(args.offset),
        signal: context.signal,
      },
      context,
    );
    if (result.image)
      return await imageToolResult(result.image, { url: result.url }, modelSeesImages);
    return result;
  } catch (error) {
    return { error: webToolError(error) };
  }
}

// Transport messages can contain credentials, query strings and internal addresses. Only
// expose known classifications from causes, never their messages or arbitrary code values.
const transportReasons = new Map([
  ["ENOTFOUND", "DNS resolution failed"],
  ["EAI_AGAIN", "DNS resolution temporarily unavailable"],
  ["ECONNRESET", "connection reset"],
  ["ECONNREFUSED", "connection refused"],
  ["ETIMEDOUT", "connection timed out"],
  ["UND_ERR_CONNECT_TIMEOUT", "connection timed out"],
  ["UND_ERR_SOCKET", "connection closed"],
  ["CERT_HAS_EXPIRED", "TLS certificate expired"],
  ["UNABLE_TO_VERIFY_LEAF_SIGNATURE", "TLS certificate verification failed"],
]);

function webToolError(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  if (error.message !== "fetch failed") return error.message;
  const seen = new Set<Error>();
  const pending: unknown[] = [error];
  while (pending.length > 0) {
    const next = pending.shift();
    if (!(next instanceof Error) || seen.has(next)) continue;
    seen.add(next);
    const code = "code" in next ? next.code : undefined;
    const reason = typeof code === "string" ? transportReasons.get(code) : undefined;
    if (reason) return `fetch failed (${reason})`;
    pending.push(next.cause);
    if (next instanceof AggregateError) pending.push(...next.errors);
  }
  return error.message;
}
