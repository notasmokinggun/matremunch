import { lockup, seal, wordmark } from "@/components/logo-paths";

type Props = { className?: string; title?: string };

/** The wordmark: Fraunces outlines, in the current text colour. */
export function Wordmark({ className, title = "Matre Munch" }: Props) {
  return (
    <svg viewBox={wordmark.viewBox} className={className} role="img" aria-label={title}>
      <path d={wordmark.d} fill="currentColor" />
    </svg>
  );
}

/** Wordmark over a brass rule and "INDIAN SNACKS". */
export function Lockup({ className, title = "Matre Munch, Indian snacks" }: Props) {
  return (
    <svg viewBox={lockup.viewBox} className={className} role="img" aria-label={title}>
      <path d={lockup.word} fill="currentColor" />
      <path d={lockup.rule} fill="var(--brass)" />
      <path d={lockup.descriptor} fill="var(--lockup-descriptor, currentColor)" />
    </svg>
  );
}

/** The round seal: MM monogram, "MATRE MUNCH" over the top, "INDIAN SNACKS" along the bottom. */
export function Seal({ className, title = "Matre Munch seal" }: Props) {
  return (
    <svg viewBox={seal.viewBox} className={className} role="img" aria-label={title}>
      <path d={seal.rings} fill="currentColor" fillRule="evenodd" />
      <path d={seal.d} fill="currentColor" />
    </svg>
  );
}
