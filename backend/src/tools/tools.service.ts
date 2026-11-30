import { BadRequestException, Injectable, ServiceUnavailableException } from "@nestjs/common";
import { tools } from "./tools.config";

@Injectable()
export class ToolsService {
  catalog() { return tools; }

  async execute(tool: string, input: Record<string, unknown>) {
    const result = await this.callPython("/api/v1/tools/execute", { tool, input });
    return { tool, result, executedAt: new Date().toISOString(), engine: "python" };
  }

  async executeAnalytics(action: string, data: Record<string, unknown>) {
    const result = await this.callPython(`/api/v1/analytics/${encodeURIComponent(action)}`, { data });
    return { action, result, executedAt: new Date().toISOString(), engine: "python" };
  }


  async retrieveStripeInvoice(invoiceId: string, expectedCustomerEmail: string) {
    if (!expectedCustomerEmail?.trim()) throw new BadRequestException("Your account must have a verified email address to access invoices.");
    const baseUrl = (process.env.PYTHON_SERVICE_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");
    let response: Response;
    try {
      response = await fetch(`${baseUrl}/api/v1/stripe/invoices/${encodeURIComponent(invoiceId)}?expected_customer_email=${encodeURIComponent(expectedCustomerEmail.trim())}`, { signal: AbortSignal.timeout(15_000) });
    } catch {
      throw new ServiceUnavailableException("Python service is unavailable. Start python-service and check PYTHON_SERVICE_URL.");
    }
    const payload = await response.json().catch(() => ({})) as { detail?: string; id?: string };
    if (response.status === 400 || response.status === 422) throw new BadRequestException(payload.detail ?? "Invalid invoice ID.");
    if (!response.ok) throw new ServiceUnavailableException(payload.detail ?? `Stripe invoice lookup failed (${response.status}).`);
    return payload;
  }

  private async callPython(path: string, body: Record<string, unknown>) {
    const baseUrl = (process.env.PYTHON_SERVICE_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");
    let response: Response;
    try {
      response = await fetch(`${baseUrl}${path}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(15_000),
      });
    } catch {
      throw new ServiceUnavailableException("Python analytics service is unavailable. Start python-service and check PYTHON_SERVICE_URL.");
    }
    const payload = await response.json().catch(() => ({})) as { result?: unknown; detail?: string };
    if (response.status === 422 || response.status === 400) {
      throw new BadRequestException(payload.detail ?? "Invalid analytics input.");
    }
    if (!response.ok || payload.result === undefined) {
      throw new ServiceUnavailableException(payload.detail ?? `Python service failed (${response.status}).`);
    }
    return payload.result;
  }
}
