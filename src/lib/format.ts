import { format } from "date-fns";
import { id as localeID } from "date-fns/locale";

export function formatDate(date: Date | string) {
  return format(new Date(date), "dd MMM yyyy", { locale: localeID });
}

export function formatDateLong(date: Date | string) {
  return format(new Date(date), "EEEE, dd MMMM yyyy", { locale: localeID });
}

export function formatTime(date: Date | string) {
  return format(new Date(date), "HH:mm", { locale: localeID });
}

export function formatDateTime(date: Date | string) {
  return format(new Date(date), "dd MMM yyyy, HH:mm", { locale: localeID });
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("");
}

/** Generate a strong random password for admin "reset password". */
export function generatePassword(length = 12) {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnpqrstuvwxyz";
  const digits = "23456789";
  const symbols = "!@#$%&*";
  const all = upper + lower + digits + symbols;

  const pick = (set: string) =>
    set[Math.floor(Math.random() * set.length)];

  // Guarantee at least one of each class
  let pwd = pick(upper) + pick(lower) + pick(digits) + pick(symbols);
  for (let i = pwd.length; i < length; i++) pwd += pick(all);

  // Shuffle
  return pwd
    .split("")
    .sort(() => Math.random() - 0.5)
    .join("");
}
