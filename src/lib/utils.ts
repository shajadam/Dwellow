export function formatPrice(price: number, unit: "lakh" | "crore"): string {
  if (unit === "crore") {
    return `₹${price} Cr`;
  }
  return `₹${price} L`;
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}
