// Orvian — একরকম লাইন আইকন (inline SVG, stroke currentColor, কোনো ডিপেন্ডেন্সি নেই)।
// সব আইকন একই সাইজ (২৪) ও একই stroke (১.৫) — প্যানেল কার্ড আর খালি অবস্থায় একই সেট।

type IconProps = { size?: number };

function svgProps(size: number) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
}

export function IconBuilding({ size = 24 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <path d="M3 21h18" />
      <path d="M5 21V7l7-4 7 4v14" />
      <path d="M9 9h.01M12 9h.01M15 9h.01M9 13h.01M12 13h.01M15 13h.01M9 17h.01M12 17h.01M15 17h.01" />
    </svg>
  );
}

export function IconSchool({ size = 24 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <path d="m3 10.5 9-7.5 9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
      <path d="M9 21v-6h6v6" />
    </svg>
  );
}

export function IconTeacher({ size = 24 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
    </svg>
  );
}

export function IconStudent({ size = 24 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <path d="m2 9 10-5 10 5-10 5L2 9Z" />
      <path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" />
      <path d="M22 9v5" />
    </svg>
  );
}

export function IconInfo({ size = 24 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <path d="M12 8h.01" />
    </svg>
  );
}

export function IconAlert({ size = 24 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <path d="M12 3 2.5 20h19L12 3Z" />
      <path d="M12 10v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

// মেনু আইকন (হ্যামবার্গার) ও বন্ধ আইকন — টেক্সট গ্লিফ (☰ / ✕) নয়, আসল SVG।
// লাইনগুলো যাতে বোতামে হারিয়ে না যায়, এ দুটো আইকন মোটা স্ট্রোকে (২) আর
// ছোট ভিউবক্সে (২০) আঁকা — ডিফল্ট সাইজ ২৬, যাতে লাইন বোতামের বেশিরভাগ জুড়ে থাকে।
function menuSvgProps(size: number) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 20 20",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
}

export function IconMenu({ size = 26 }: IconProps) {
  return (
    <svg {...menuSvgProps(size)}>
      <path d="M2.5 5h15" />
      <path d="M2.5 10h15" />
      <path d="M2.5 15h15" />
    </svg>
  );
}

export function IconClose({ size = 26 }: IconProps) {
  return (
    <svg {...menuSvgProps(size)}>
      <path d="M4 4l12 12" />
      <path d="M16 4 4 16" />
    </svg>
  );
}

export function IconCheck({ size = 24 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <path d="m4 12.5 5 5L20 6.5" />
    </svg>
  );
}

export function IconClock({ size = 24 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </svg>
  );
}

export function IconWallet({ size = 24 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <path d="M3 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
      <path d="M16 12h.01" />
      <path d="M3 9h18" />
    </svg>
  );
}

export function IconShield({ size = 24 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <path d="M12 3 5 6v5c0 4.5 3 8.5 7 10 4-1.5 7-5.5 7-10V6l-7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function IconDevices({ size = 24 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <rect x="2.5" y="4" width="13" height="11" rx="1.5" />
      <path d="M6 18.5h7" />
      <rect x="16.5" y="8.5" width="5" height="10" rx="1.5" />
    </svg>
  );
}

export function IconUsers({ size = 24 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5" />
      <path d="M16 4.6a3.5 3.5 0 0 1 0 6.8" />
      <path d="M17.5 14.7c2.2.6 4 2.2 4 5.3" />
    </svg>
  );
}

export function IconBook({ size = 24 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <path d="M12 6.5C10 5 7 4.5 4 5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5Z" />
      <path d="M12 6.5v14" />
    </svg>
  );
}

export function IconArrowUp({ size = 24 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <path d="M12 19V5" />
      <path d="m5 12 7-7 7 7" />
    </svg>
  );
}

// Orvian লোগো মার্ক (inline SVG) — নীল শপিং ব্যাগ, হাতে ধরা হাতলসহ।
// রঙ সাইটের থিমে: ব্যাগ গাঢ় নীল #1e3a8a, হাতল ব্র্যান্ড নীল #2563eb।
// PNG নয়, তাই GitHub-এ পুশ করা যায়।
export function LogoMark({ size = 34 }: IconProps) {
  const width = Math.round((size * 60) / 56);
  return (
    <svg
      className="logo-mark"
      width={width}
      height={size}
      viewBox="0 0 60 56"
      aria-hidden="true"
    >
      <path d="M12 18h36l-4 32a4 4 0 0 1-4 3.6H20A4 4 0 0 1 16 50L12 18Z" fill="#1e3a8a" />
      <path d="M21 18v-3a9 9 0 0 1 18 0v3" fill="none" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
      <path d="M24 30h12" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
      <path d="M24 38h8" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function IconCart({ size = 24 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <path d="M3 4h2.5l2.2 11.5a2 2 0 0 0 2 1.5h8.6a2 2 0 0 0 2-1.6L22 8H6" />
      <circle cx="10" cy="20.5" r="1.4" />
      <circle cx="18" cy="20.5" r="1.4" />
    </svg>
  );
}

export function IconBox({ size = 24 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
      <path d="M12 12 4 7.5M12 12l8-4.5M12 12v9" />
    </svg>
  );
}

export function IconShop({ size = 24 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <path d="M4 9.5 5.5 4h13L20 9.5" />
      <path d="M4 9.5h16V20a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 20V9.5Z" />
      <path d="M9.5 21.5v-6h5v6" />
    </svg>
  );
}
