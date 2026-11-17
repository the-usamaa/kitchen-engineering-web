import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 18, children, ...rest }: P) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="square"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const ArrowIcon = (p: P) => (
  <Svg {...p}>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </Svg>
);
export const SearchIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-4-4" />
  </Svg>
);
export const ChevronIcon = ({ dir = "down", ...p }: P & { dir?: "down" | "left" | "right" }) => (
  <Svg size={14} {...p}>
    <path
      d={dir === "down" ? "M6 9l6 6 6-6" : dir === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}
    />
  </Svg>
);
export const BackIcon = (p: P) => (
  <Svg size={14} {...p}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </Svg>
);
export const MenuIcon = (p: P) => (
  <Svg size={24} {...p}>
    <path d="M3 7h18M3 12h18M3 17h18" />
  </Svg>
);
export const CloseIcon = (p: P) => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);
export const PhoneIcon = (p: P) => (
  <Svg size={15} {...p}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
  </Svg>
);
export const WhatsAppIcon = (p: P) => (
  <Svg size={20} {...p}>
    <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" />
    <path
      d="M9 8.6c.2-.4.4-.6.7-.6h.5c.2 0 .4 0 .5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.1-.1.3 0 .5.6 1 1.4 1.8 2.4 2.4.2.1.4.1.5 0l.6-.6c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3-.2.6-.5.8-.6.4-1.4.5-2.1.3-2.6-.8-4.6-2.8-5.4-5.4-.2-.6-.1-1.4.2-1.9z"
      fill="currentColor"
      stroke="none"
    />
  </Svg>
);

export function SocialIcon({ network }: { network: string }) {
  switch (network) {
    case "instagram":
      return (
        <Svg size={17}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.3" cy="6.7" r=".6" fill="currentColor" />
        </Svg>
      );
    case "facebook":
      return (
        <Svg size={17}>
          <path d="M14 21v-8h3l.5-3.5H14V7.6c0-1 .3-1.7 1.8-1.7h1.8V2.8a24 24 0 0 0-2.6-.1c-2.6 0-4.4 1.6-4.4 4.5v2.3H7.6V13h3v8" />
        </Svg>
      );
    case "linkedin":
      return (
        <Svg size={17}>
          <rect x="3.5" y="3.5" width="17" height="17" />
          <path d="M8 10.5V17M8 7.2v.1M11.5 17v-6.5M11.5 13.2c0-1.6 1-2.7 2.4-2.7s2.1 1 2.1 2.6V17" />
        </Svg>
      );
    case "youtube":
      return (
        <Svg size={17}>
          <rect x="2.5" y="5.5" width="19" height="13" rx="3" />
          <path d="M10 9.2l5 2.8-5 2.8z" fill="currentColor" />
        </Svg>
      );
    default:
      return (
        <Svg size={17}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17" />
        </Svg>
      );
  }
}
