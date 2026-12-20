export const SLOT_TIMES = ["07:00", "09:00", "12:00", "18:00", "19:30"];
// Le samedi, le studio ouvre de 08h00 à 13h00.
export const SATURDAY_SLOT_TIMES = ["09:00", "12:00"];
export const HORIZON_DAYS = 28;

export function slotTimesFor(date) {
  return date.getUTCDay() === 6 ? SATURDAY_SLOT_TIMES : SLOT_TIMES;
}

export function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

export function isSlotDay(date) {
  return date.getUTCDay() !== 0;
}

export function formatSlotDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

export function formatSlotDateShort(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
}