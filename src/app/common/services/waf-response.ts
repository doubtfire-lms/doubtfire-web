export function extractWafSupportId(response: unknown): string | null {
  if (
    typeof response !== 'string' ||
    !/Request Rejected/i.test(response) ||
    !/requested URL was rejected/i.test(response)
  ) {
    return null;
  }

  return response.match(/Your support ID is\s*([A-Za-z0-9-]+)/i)?.[1] || null;
}
