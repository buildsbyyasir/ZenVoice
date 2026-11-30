# ZenVoice domain tool

Invoice balance: Calculate amount outstanding and flag overdue invoices.

Endpoint: `POST /api/tools/execute` with `{"tool": "invoice_balance", "input": {"invoiceTotal": 1250, "amountPaid": 600, "daysPastDue": 8}}`. Authenticated workspace token required.
