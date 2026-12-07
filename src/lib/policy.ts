// Server-only rules. Set ALLOWED_EMAIL_DOMAIN=dorsu.edu.ph in .env to accept only school emails.
export function emailDomainError(email: string): string | null {
  const domain = process.env.ALLOWED_EMAIL_DOMAIN?.trim().toLowerCase().replace(/^@/, "");
  if (domain && !email.toLowerCase().endsWith("@" + domain)) {
    return `Use your school email (ending in @${domain}).`;
  }
  return null;
}
