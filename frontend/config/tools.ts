export const tools = [
  { key: "stripe_invoice_lookup", name: "Retrieve Stripe invoice", description: "Retrieve an invoice from the Stripe account connected on the server.", fields: [ { key: "invoiceId", label: "Stripe invoice ID", type: "text", default: "in_" } ] },
  {
    "key": "invoice_balance",
    "name": "Invoice balance",
    "description": "Calculate amount outstanding and flag overdue invoices.",
    "fields": [
      {
        "key": "invoiceTotal",
        "label": "Invoice total",
        "type": "number",
        "default": 1250
      },
      {
        "key": "amountPaid",
        "label": "Amount paid",
        "type": "number",
        "default": 600
      },
      {
        "key": "daysPastDue",
        "label": "Days past due",
        "type": "number",
        "default": 8
      }
    ]
  }
] as const;
