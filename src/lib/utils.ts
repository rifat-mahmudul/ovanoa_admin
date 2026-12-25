type ClassInput =
  | string
  | number
  | boolean
  | null
  | undefined
  | ClassInput[]
  | Record<string, boolean | null | undefined>;

export function cn(...inputs: ClassInput[]): string {
  const classes: string[] = [];
  for (const input of inputs) {
    if (!input) continue;
    if (typeof input === "string" || typeof input === "number") {
      classes.push(String(input));
    } else if (Array.isArray(input)) {
      const inner = cn(...input);
      if (inner) classes.push(inner);
    } else if (typeof input === "object") {
      for (const [key, val] of Object.entries(input)) {
        if (val) classes.push(key);
      }
    }
  }
  return classes.join(" ");
}

export function formatCurrency(amount: number) {
  return `$${Number(amount || 0).toLocaleString()}`;
}

export function formatDate(dateStr?: string | null) {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function getDisplayName(
  user?: {
    firstName?: string | null;
    lastName?: string | null;
    email?: string;
  } | null,
) {
  if (!user) return "User";
  const full = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
  return full || user.email?.split("@")[0] || "User";
}

export function getDiscountPercent(
  price: number,
  originalPrice?: number | null,
) {
  if (!originalPrice || originalPrice <= price) return null;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function getYearsActive(dateStr?: string | null) {
  if (!dateStr) return "New";
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const years = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 365));
  if (years < 1) return "< 1 yr";
  return `${years} ${years === 1 ? "year" : "years"}`;
}
