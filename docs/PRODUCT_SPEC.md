# Product specification — ZenVoice

A billing workspace for customer records, invoice lifecycles, line items, payment tracking, subscriptions, and customer self-service.

## Core modules
- Invoice workspace and its status lifecycle.
- Customers, Invoice lines, Payments, Subscriptions.
- Dashboard counts, recent records, activity history.
- Search, status filtering, pagination, detail view.
- Related record creation/deletion and status actions.

## Initial statuses
draft, sent, partially_paid, paid, overdue, void

## Custom fields
invoiceNumber: Invoice number (text), customerName: Customer (text), customerEmail: Customer email (email), amount: Amount (number), currency: Currency (text), dueDate: Due date (date)
