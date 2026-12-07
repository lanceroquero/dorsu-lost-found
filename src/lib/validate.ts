// Pure helpers: used by BOTH the browser (instant feedback) and the API (real enforcement).

export const LIMITS = {
  name: 80,
  email: 120,
  itemName: 100,
  description: 1000,
  location: 120,
  small: 40, // color, brand
  proof: 1000,
};

const COMMON = new Set([
  "password", "password1", "password123", "12345678", "123456789", "1234567890",
  "qwerty123", "iloveyou1", "admin1234", "welcome123", "letmein123", "dorsu1234",
]);

export const validEmail = (e: string) =>
  e.length <= LIMITS.email && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

export function passwordChecks(pw: string) {
  return [
    { label: "At least 8 characters", ok: pw.length >= 8 },
    { label: "Contains a letter", ok: /[a-z]/i.test(pw) },
    { label: "Contains a number", ok: /\d/.test(pw) },
  ];
}

/** 0 (empty) to 4 (strong) */
export function passwordStrength(pw: string) {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  return Math.max(pw.length < 8 ? 0 : 1, s);
}

export function passwordError(pw: string): string | null {
  if (passwordChecks(pw).some((c) => !c.ok)) {
    return "Password must be at least 8 characters and include a letter and a number.";
  }
  if (COMMON.has(pw.toLowerCase())) return "That password is too common. Choose a harder one.";
  return null;
}

export function nameError(n: string): string | null {
  if (n.trim().length < 2) return "Enter your full name.";
  if (n.length > LIMITS.name) return `Name must be ${LIMITS.name} characters or fewer.`;
  return null;
}

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** Checks the fields of a lost/found report. Returns an error message or null. */
export function reportError(b: Record<string, unknown>): string | null {
  const name = str(b.item_name);
  const desc = str(b.description);
  const loc = str(b.location);
  if (!name) return "Enter an item name.";
  if (name.length > LIMITS.itemName) return `Item name must be ${LIMITS.itemName} characters or fewer.`;
  if (desc.length < 10) return "Describe the item in at least 10 characters (marks, contents, condition).";
  if (desc.length > LIMITS.description) return `Description must be ${LIMITS.description} characters or fewer.`;
  if (!loc) return "Enter the campus location.";
  if (loc.length > LIMITS.location) return `Location must be ${LIMITS.location} characters or fewer.`;
  if (str(b.color).length > LIMITS.small || str(b.brand).length > LIMITS.small) {
    return `Color and brand must be ${LIMITS.small} characters or fewer.`;
  }
  const d = new Date(str(b.date_lost_found));
  if (isNaN(d.getTime())) return "Enter a valid date.";
  if (d.getTime() > Date.now() + 86400000) return "The date cannot be in the future.";
  if (d.getTime() < Date.now() - 366 * 86400000) {
    return "That date is more than a year ago. Please contact the administrator for older items.";
  }
  return null;
}
