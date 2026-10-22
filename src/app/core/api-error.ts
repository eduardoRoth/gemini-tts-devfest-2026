/** Turn a failed Gemini response into a readable message. The interactions endpoint wraps errors in an array. */
export async function describeApiError(res: Response): Promise<string> {
  const fallback = `${res.status} ${res.statusText}`.trim();
  try {
    const json: unknown = await res.json();
    const first = Array.isArray(json) ? json[0] : json;
    const message = (first as { error?: { message?: string } })?.error?.message;
    return message ? `${res.status}: ${message}` : fallback;
  } catch {
    return fallback;
  }
}
