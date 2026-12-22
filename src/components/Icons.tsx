/**
 * The Matre Munch icon set: 24px grid, 1.6 stroke, round caps and joins.
 * "Left out" icons share one diagonal strike from top-left to bottom-right.
 */
type Props = { className?: string };

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function WheatIcon({ className }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="M12 21V9" />
      <path d="M12 13c-2.6 0-4-1.6-4-3.6 2.4 0 4 1.2 4 3.6zM12 13c2.6 0 4-1.6 4-3.6-2.4 0-4 1.2-4 3.6z" />
      <path d="M12 9c-2.3 0-3.5-1.5-3.5-3.2 2.1 0 3.5 1.1 3.5 3.2zM12 9c2.3 0 3.5-1.5 3.5-3.2-2.1 0-3.5 1.1-3.5 3.2z" />
      <path d="M12 5.2V3" />
    </svg>
  );
}

export function JaggeryIcon({ className }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="M4.5 9.5 12 5.5l7.5 4v6.2L12 19.8l-7.5-4.1z" />
      <path d="M4.5 9.5 12 13.6l7.5-4.1M12 13.6v6.2" />
    </svg>
  );
}

/** A lota of ghee, with the ghee's level showing. */
export function GheeIcon({ className }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="M7.5 4.5h9M9 4.5v2.7c-2.6 1.3-4.2 3.5-4.2 6.1 0 3.7 3.1 6.2 7.2 6.2s7.2-2.5 7.2-6.2c0-2.6-1.6-4.8-4.2-6.1V4.5" />
      <path d="M5 12.4c1.8 1.3 3.5 1.3 5 .3s3.2-1 4.7 0 2.9 1 4.3-.3" />
    </svg>
  );
}

/** An almond on the slant, with the grain of its skin. */
export function AlmondIcon({ className }: Props) {
  return (
    <svg {...base} className={className}>
      <g transform="rotate(38 12 12)">
        <path d="M12 2.8c3.6 2.9 5.7 6.5 5.7 10.3 0 4.3-2.5 7.6-5.7 7.6s-5.7-3.3-5.7-7.6c0-3.8 2.1-7.4 5.7-10.3z" />
        <path d="M12 8.2v8.6M9.3 11.8c-.2 1.7 0 3.1.7 4.4M14.7 11.8c.2 1.7 0 3.1-.7 4.4" />
      </g>
    </svg>
  );
}

export function NoMaidaIcon({ className }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="M7.5 8.5h9l-.9 11.5H8.4z" />
      <path d="M9 8.5c0-2 1.3-4.5 3-4.5s3 2.5 3 4.5" />
      <path d="M4 4l16 16" />
    </svg>
  );
}

export function NoPalmOilIcon({ className }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="M12 3.5s-5.5 6.2-5.5 10a5.5 5.5 0 0 0 11 0c0-3.8-5.5-10-5.5-10z" />
      <path d="M4 4l16 16" />
    </svg>
  );
}

export function NoPreservativesIcon({ className }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="M8 3.5h8M9 3.5v3L6.5 10v9.5h11V10L15 6.5v-3" />
      <path d="M9.5 14h5" />
      <path d="M4 4l16 16" />
    </svg>
  );
}

export function ArrowIcon({ className }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function MinusIcon({ className }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="M6 12h12" />
    </svg>
  );
}

export function PlusIcon({ className }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="M12 6v12M6 12h12" />
    </svg>
  );
}

export function CloseIcon({ className }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
    </svg>
  );
}

export const promiseIcons = {
  "No maida": NoMaidaIcon,
  "No palm oil": NoPalmOilIcon,
  "No preservatives": NoPreservativesIcon,
} as const;
