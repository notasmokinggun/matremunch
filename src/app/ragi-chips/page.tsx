import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = {
  title: "Ragi Chips | Matre Munch",
  description: "Matre Munch ragi chips, made with ragi. No maida, no palm oil, no preservatives. Coming soon.",
};

export default function Page() {
  return <ComingSoon slug="ragi-chips" />;
}
