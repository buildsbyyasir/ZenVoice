export const transitions: Record<string, string> = {
  "send": "sent",
  "record_payment": "partially_paid",
  "mark_paid": "paid",
  "mark_overdue": "overdue",
  "void": "void"
};
export function resolveAction(action: string): string {
  const next = transitions[action];
  if (!next) throw new Error(`Unsupported workflow action: ${action}`);
  return next;
}
