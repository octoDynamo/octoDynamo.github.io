import QRCode from "qrcode";
import { profile } from "@/content/profile";

/** Contact card as rows of 0 and 1. Built once, at build time. No phone number. */
export function contactQr(): string[] {
  const [first, last] = profile.name.split(" ");
  const card = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${last};${first}`,
    `FN:${profile.name}`,
    `EMAIL:${profile.email}`,
    ...profile.links.slice(0, 2).map((l) => `URL:${l.url}`),
    "END:VCARD",
  ].join("\r\n");
  const { data, size } = QRCode.create(card, { errorCorrectionLevel: "L" }).modules;
  return Array.from({ length: size }, (_, y) =>
    Array.from({ length: size }, (_, x) => (data[y * size + x] ? "1" : "0")).join(""),
  );
}
