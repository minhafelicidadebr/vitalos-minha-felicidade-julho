export const start = () => ({
  chosen: false,
  live: true,
  ingest: true,
  pending: false,
  draft: false,
  corrected: false,
  review: false,
  edition: "",
  from: 0,
  until: 0,
  revision: 0,
});
type State = ReturnType<typeof start>;
export function visible(s: State, profile: string, time: number, library = false) {
  return (
    profile === "alfa" &&
    s.live &&
    (library ||
      (time >= s.from &&
        time < s.until &&
        ((s.edition === "radar" && s.chosen) || (s.edition === "turno" && s.review))))
  );
}
export function change(s: State, role: string, op: string, time: number) {
  if (!s.live) return false;
  switch (role + "/" + op) {
    case "rh/choose":
      s.chosen = true;
      break;
    case "rh/publish":
    case "rh/schedule":
    case "rh/private":
      if (op === "private" ? !s.review : !s.chosen) return false;
      s.edition = op === "private" ? "turno" : "radar";
      s.from = time + (op === "schedule" ? 15000 : 0);
      s.until = s.from + 60000;
      break;
    case "rh/withdraw":
      s.edition = "";
      break;
    case "ift/stop":
      Object.assign(s, { live: false, pending: false, edition: "", draft: false, review: false });
      break;
    case "ift/disable":
      s.ingest = false;
      s.pending = false;
      break;
    case "autor/begin":
      if (!s.ingest || s.pending || s.draft) return false;
      s.pending = true;
      break;
    case "worker/finish":
      if (!s.ingest || !s.pending) return false;
      s.pending = false;
      s.draft = true;
      break;
    case "autor/correct":
      if (!s.draft || s.corrected) return false;
      s.corrected = true;
      break;
    case "revisor/approve":
      if (!s.corrected) return false;
      s.review = true;
      break;
    default:
      return false;
  }
  s.revision++;
  return true;
}
