import type { Metadata } from "next";
import { AdminApp } from "@/components/admin/AdminApp";
import "./admin.css";

export const metadata: Metadata = {
  title: "Orders | Matre Munch",
  robots: { index: false, follow: false },
};

export default function Admin() {
  return <AdminApp />;
}
