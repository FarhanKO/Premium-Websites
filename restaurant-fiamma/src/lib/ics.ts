import { fullAddress, site } from "./site";

const pad = (n: number) => String(n).padStart(2, "0");

function stamp(d: Date) {
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
}

/** Builds a calendar file for a booking and starts the download in the browser. */
export function downloadIcs({ title, start, minutes, description, uid }: { title: string; start: Date; minutes: number; description: string; uid: string }) {
  const end = new Date(start.getTime() + minutes * 60_000);
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${site.name}//Bookings//EN`,
    "BEGIN:VEVENT",
    `UID:${uid}@${location.hostname}`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${title}`,
    `LOCATION:${fullAddress().replace(/,/g, "\\,")}`,
    `DESCRIPTION:${description.replace(/\n/g, "\\n")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([body], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${site.name.toLowerCase()}-${uid}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
