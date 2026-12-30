/**
 * What a company hands to somebody it invited: `<company id>-<token>`. The
 * backend needs both to accept, and the invited account knows neither.
 */
export const toInviteCode = (companyId: number, token: string) => `${companyId}-${token}`;

export function parseInviteCode(text: string): { companyId: number; token: string } | null {
  const match = /^(\d{1,15})-([0-9a-f]{32})$/i.exec(text.trim());
  return match ? { companyId: Number(match[1]), token: match[2].toLowerCase() } : null;
}
