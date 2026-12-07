export const fmtDate = (d: Date | string) =>
  new Date(d).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric", timeZone: "Asia/Manila" });

export const fmtDateTime = (d: Date | string) =>
  new Date(d).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" });

export const toInputDate = (d: Date) => d.toISOString().slice(0, 10);
