import { site } from "./site";

export const validPhone = (v: string) => /^\+?[\d\s-]+$/.test(v) && /^\d{10,13}$/.test(v.replace(/\D/g, ""));
export const validEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v);

/** Emails an enquiry to the sales inbox. Throws when it could not be delivered. */
export async function sendEnquiry(subject: string, fields: Record<string, string>) {
  const res = await fetch(site.formEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ _subject: subject, _template: "table", _captcha: "false", ...fields }),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || String(body?.success) === "false") throw new Error(`Enquiry failed (${res.status})`);
}
