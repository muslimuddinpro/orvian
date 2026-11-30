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

export function IconWallet({ size = 24 }: IconProps) {
  return (
    <svg {...svgProps(size)}>
      <path d="M3 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
      <path d="M16 12h.01" />
      <path d="M3 9h18" />
    </svg>
  );
}

// Orvian লোগো মার্ক (inline SVG) — কালো শপিং ব্যাগ, কমলা হাতলসহ।
// রঙ সাইটের থিমে: ব্যাগ কালো #111111, হাতল কমলা অ্যাকসেন্ট #c2410c।
// PNG নয়, তাই GitHub-এ পুশ করা যায়.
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
      <path d="M12 18h36l-4 32a4 4 0 0 1-4 3.6H20A4 4 0 0 1 16 50L12 18Z" fill="#111111" />
      <path d="M21 18v-3a9 9 0 0 1 18 0v3" fill="none" stroke="#c2410c" strokeWidth="4" strokeLinecap="round" />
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
