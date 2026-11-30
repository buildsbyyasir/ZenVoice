from typing import Any
from decimal import Decimal, ROUND_HALF_UP

def _money(v):return Decimal(str(v)).quantize(Decimal("0.01"),rounding=ROUND_HALF_UP)
def run_tool(tool:str,data:dict[str,Any])->dict[str,Any]:
    if tool!="invoice_balance":raise ValueError("Unknown tool.")
    total=_money(data.get("invoiceTotal",0)); paid=_money(data.get("amountPaid",0)); days=int(data.get("daysPastDue",0))
    if total<0 or paid<0 or days<0:raise ValueError("Invoice values cannot be negative.")
    if paid>total:raise ValueError("Amount paid cannot exceed invoice total.")
    return {"invoiceTotal":float(total),"amountPaid":float(paid),"outstanding":float(total-paid),"daysPastDue":days,"status":"OVERDUE" if days>0 and paid<total else "PAID" if paid==total else "OPEN"}

def run_analytics(action:str,data:dict[str,Any])->dict[str,Any]:
    if action!="invoice-aging":raise ValueError("Unknown analytics action.")
    rows=data.get("invoices") or []; buckets={"current":0.0,"1_30":0.0,"31_60":0.0,"61_plus":0.0}
    for r in rows:
        outstanding=float(r.get("total",0))-float(r.get("paid",0)); days=int(r.get("daysPastDue",0))
        if outstanding<0:raise ValueError("Paid amount cannot exceed total.")
        key="current" if days<=0 else "1_30" if days<=30 else "31_60" if days<=60 else "61_plus"; buckets[key]+=outstanding
    return {k:round(v,2) for k,v in buckets.items()} | {"totalOutstanding":round(sum(buckets.values()),2)}
