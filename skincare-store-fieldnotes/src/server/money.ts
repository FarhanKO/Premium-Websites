import { app } from "./app";

export const toMinor = (major: number) => Math.round(major * 100);
export const toMajor = (minor: number) => (minor / 100).toFixed(2);

export function money(minor: number, currency = app.currency) {
  return new Intl.NumberFormat(app.locale, { style: "currency", currency }).format(minor / 100);
}
