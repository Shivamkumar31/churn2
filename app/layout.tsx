import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Customer Churn Predictor",
  description: "ML-powered churn prediction dashboard",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
