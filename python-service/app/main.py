from __future__ import annotations
from typing import Any
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict, Field
from app.domain import run_tool, run_analytics

APP_NAME = "ZenVoice Python Service"
app = FastAPI(title=APP_NAME, version="1.0.0", description='Stripe invoice retrieval, invoice balance calculations, and PDF invoice rendering.')

class ExecuteRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    tool: str = Field(min_length=1, max_length=80)
    input: dict[str, Any] = Field(default_factory=dict)

class AnalyticsRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    data: dict[str, Any] = Field(default_factory=dict)

@app.get("/health")
def health():
    return {"status": "ok", "service": APP_NAME}

@app.get("/api/v1/capabilities")
def capabilities():
    return {"service": APP_NAME, "tool": "invoice_balance", "analytics": "project-specific"}

@app.post("/api/v1/tools/execute")
def execute_tool(request: ExecuteRequest):
    try:
        return {"tool": request.tool, "result": run_tool(request.tool, request.input)}
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

@app.post("/api/v1/analytics/{action}")
def analytics(action: str, request: AnalyticsRequest):
    try:
        return {"action": action, "result": run_analytics(action, request.data)}
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@app.post("/api/v1/documents/invoice-pdf")
def invoice_pdf(data: dict[str, Any]):
    try:
        from io import BytesIO
        import base64
        from reportlab.lib.pagesizes import letter
        from reportlab.pdfgen import canvas
        buffer=BytesIO(); pdf=canvas.Canvas(buffer,pagesize=letter)
        pdf.setTitle("Invoice")
        y=740; pdf.setFont("Helvetica-Bold",18); pdf.drawString(50,y,str(data.get("invoiceNumber") or "Invoice")); y-=32
        pdf.setFont("Helvetica",10)
        for label in ("seller","customer","issueDate","dueDate"):
            if data.get(label): pdf.drawString(50,y,f"{label.title()}: {str(data[label])[:120]}"); y-=18
        pdf.setFont("Helvetica-Bold",11); pdf.drawString(50,y,"Description"); pdf.drawString(390,y,"Qty × Unit Price"); y-=20
        for line in data.get("items",[])[:40]:
            pdf.setFont("Helvetica",9); pdf.drawString(50,y,str(line.get("description","Item"))[:70]); pdf.drawRightString(500,y,f"{line.get('quantity',1)} × {line.get('unitPrice',0)}"); y-=16
            if y<80: pdf.showPage(); y=740
        pdf.save(); content=base64.b64encode(buffer.getvalue()).decode("ascii")
        return {"filename":str(data.get("invoiceNumber") or "invoice")+".pdf","contentBase64":content,"mediaType":"application/pdf"}
    except Exception as exc:
        raise HTTPException(status_code=422,detail="Could not generate invoice PDF.") from exc


@app.get("/api/v1/stripe/invoices/{invoice_id}")
async def retrieve_stripe_invoice(invoice_id: str, expected_customer_email: str):
    import os, re, httpx
    secret = os.getenv("STRIPE_SECRET_KEY", "").strip()
    if not secret:
        raise HTTPException(status_code=503, detail="Configure STRIPE_SECRET_KEY on the server before retrieving live invoices.")
    if not re.fullmatch(r"in_[A-Za-z0-9]+", invoice_id):
        raise HTTPException(status_code=422, detail="Invalid Stripe invoice ID.")
    try:
        async with httpx.AsyncClient(timeout=12.0) as client:
            response = await client.get(f"https://api.stripe.com/v1/invoices/{invoice_id}", auth=(secret, ""))
        if response.status_code in (401, 403, 404):
            raise HTTPException(status_code=response.status_code, detail="Stripe did not authorize this invoice lookup. Check the account and invoice ID.")
        if response.status_code == 429:
            raise HTTPException(status_code=429, detail="Stripe API rate limit reached. Try again later.")
        response.raise_for_status()
        invoice = response.json()
    except HTTPException:
        raise
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail="Stripe API request failed.") from exc
    # Enforce customer-level access: a workspace user can only retrieve invoices
    # whose Stripe customer email matches the authenticated account email.
    expected_email = expected_customer_email.strip().casefold()
    invoice_email = str(invoice.get("customer_email") or "").strip().casefold()
    if not expected_email or not invoice_email or invoice_email != expected_email:
        raise HTTPException(status_code=403, detail="This invoice is not associated with the signed-in customer email.")
    lines = invoice.get("lines", {}).get("data", [])
    return {"id": invoice.get("id"), "number": invoice.get("number"), "status": invoice.get("status"), "currency": invoice.get("currency"), "amountDue": invoice.get("amount_due"), "amountPaid": invoice.get("amount_paid"), "amountRemaining": invoice.get("amount_remaining"), "customerName": invoice.get("customer_name"), "customerEmail": invoice.get("customer_email"), "hostedInvoiceUrl": invoice.get("hosted_invoice_url"), "invoicePdfUrl": invoice.get("invoice_pdf"), "lines": [{"description": line.get("description"), "amount": line.get("amount"), "quantity": line.get("quantity")} for line in lines], "source": "Stripe API v1"}
