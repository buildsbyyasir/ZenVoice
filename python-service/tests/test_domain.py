import pytest
from app.domain import run_tool, run_analytics


def test_zenvoice_primary_tool():
    result = run_tool("invoice_balance", {"invoiceTotal":1250,"amountPaid":600,"daysPastDue":8})
    assert isinstance(result, dict)
    assert result


def test_unknown_tool_is_rejected():
    with pytest.raises(ValueError):
        run_tool("unknown-tool", {})


def test_unknown_analytics_is_rejected():
    with pytest.raises(ValueError):
        run_analytics("unknown-action", {})


def test_project_analytics():
    result = run_analytics("invoice-aging", {"invoices":[{"total":100,"paid":60,"daysPastDue":0},{"total":200,"paid":0,"daysPastDue":45}]})
    assert result["totalOutstanding"] == 240


def test_pdf_document_generation():
    from fastapi.testclient import TestClient
    from app.main import app
    response = TestClient(app).post("/api/v1/documents/invoice-pdf", json={"invoiceNumber":"INV-001","title":"Demo workbook","employeeName":"Alex","items":[{"description":"Service","quantity":1,"unitPrice":100}],"questions":[{"prompt":"What is 2 + 2?"}]})
    assert response.status_code == 200
    assert response.json()["contentBase64"]


def test_stripe_invoice_lookup_requires_secret(monkeypatch):
    from fastapi.testclient import TestClient
    from app.main import app
    monkeypatch.delenv("STRIPE_SECRET_KEY", raising=False)
    response = TestClient(app).get("/api/v1/stripe/invoices/in_test123", params={"expected_customer_email":"buyer@example.com"})
    assert response.status_code == 503


def test_stripe_invoice_lookup_rejects_bad_id(monkeypatch):
    from fastapi.testclient import TestClient
    from app.main import app
    monkeypatch.setenv("STRIPE_SECRET_KEY", "sk_test_placeholder")
    response = TestClient(app).get("/api/v1/stripe/invoices/https://example.com", params={"expected_customer_email":"buyer@example.com"})
    assert response.status_code == 404 or response.status_code == 422


def test_stripe_invoice_lookup_enforces_customer_email(monkeypatch):
    import asyncio
    from fastapi.testclient import TestClient
    from app.main import app
    import httpx

    monkeypatch.setenv("STRIPE_SECRET_KEY", "sk_test_placeholder")

    class MockResponse:
        status_code = 200
        def raise_for_status(self):
            return None
        def json(self):
            return {"id": "in_test123", "customer_email": "buyer@example.com", "lines": {"data": []}}

    class MockAsyncClient:
        def __init__(self, *args, **kwargs):
            pass
        async def __aenter__(self):
            return self
        async def __aexit__(self, *args):
            return None
        async def get(self, *args, **kwargs):
            return MockResponse()

    monkeypatch.setattr(httpx, "AsyncClient", MockAsyncClient)
    client = TestClient(app)
    allowed = client.get("/api/v1/stripe/invoices/in_test123", params={"expected_customer_email": "buyer@example.com"})
    denied = client.get("/api/v1/stripe/invoices/in_test123", params={"expected_customer_email": "someone-else@example.com"})
    assert allowed.status_code == 200
    assert denied.status_code == 403
