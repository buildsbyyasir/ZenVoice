import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
export const metadata:Metadata={title:"ZenVoice | Workspace",description:"A billing workspace for customer records, invoice lifecycles, line items, payment tracking, subscriptions, and customer self-service."};
export default function RootLayout({children}:Readonly<{children:ReactNode}>){return <html lang="en"><body>{children}</body></html>}
