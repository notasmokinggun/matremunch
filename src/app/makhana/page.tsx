import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = {
  title: "Makhana | Matre Munch",
  description: "Matre Munch makhana, puffed fox nuts. No maida, no palm oil, no preservatives. Coming soon.",
};

export default function Page() {
  return <ComingSoon slug="makhana" />;
}
