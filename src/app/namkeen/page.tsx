import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = {
  title: "Namkeen | Matre Munch",
  description: "Matre Munch namkeen. No maida, no palm oil, no preservatives. Coming soon.",
};

export default function Page() {
  return <ComingSoon slug="namkeen" />;
}
