import { runDomainTool } from "./tools.logic";

describe("ZenVoice business logic", () => {
  it("returns a valid result for the demo input", () => {
    const result = runDomainTool("invoice_balance", {invoiceTotal:100,amountPaid:40,daysPastDue:5});
    expect(result).toBeDefined();
  });

  it("rejects invalid input", () => {
    expect(runDomainTool("invoice_balance",{invoiceTotal:100,amountPaid:120,daysPastDue:5})).toThrow();
  });

  it("rejects unknown tool keys", () => {
    expect(() => runDomainTool("unknown_tool", {})).toThrow("Unknown tool.");
  });
});
