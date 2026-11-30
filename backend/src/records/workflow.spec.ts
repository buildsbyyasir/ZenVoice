import { resolveAction } from "./workflow";
describe("workflow actions", () => {
  it("maps valid actions to a status", () => { expect(resolveAction(Object.keys({"send": "sent", "record_payment": "partially_paid", "mark_paid": "paid", "mark_overdue": "overdue", "void": "void"})[0])).toBe(Object.values({"send": "sent", "record_payment": "partially_paid", "mark_paid": "paid", "mark_overdue": "overdue", "void": "void"})[0]); });
  it("rejects unsupported actions", () => { expect(() => resolveAction("not-a-real-action")).toThrow("Unsupported workflow action"); });
});
