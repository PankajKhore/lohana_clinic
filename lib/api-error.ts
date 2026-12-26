function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function getApiErrorMessage(response: Response): Promise<string> {
  const body: unknown = await response.json().catch(() => null);

  if (isRecord(body) && typeof body.error === "string" && body.error.trim()) {
    const issues = Array.isArray(body.issues)
      ? body.issues.filter((issue): issue is string => typeof issue === "string")
      : [];
    return issues.length ? `${body.error}: ${issues.join("; ")}` : body.error;
  }

  return `Request failed with status ${response.status}. Please try again.`;
}
