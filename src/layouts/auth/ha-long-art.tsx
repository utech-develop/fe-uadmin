import { useId } from "react";

// Hill outlines from the prototype drawing.
const FAR_HILLS =
  "M15 640C10.5 596 28.2 566.4 55.2 560C75 557.6 106.5 569.6 108.6 600L105 640ZM115 640C111.5 576.8 112.6 534.2 133.6 525C149 521.6 173.5 538.8 187.8 582.5L185 640ZM180 640C174.5 590.5 198.8 557.2 231.8 550C256 547.3 294.5 560.8 294.4 595L290 640ZM430 640C426 557.5 440.4 502 464.4 490C482 485.5 510 508 513.2 565L510 640ZM510 640C506.5 587.8 509.6 552.6 530.6 545C546 542.2 570.5 556.4 582.8 592.5L580 640ZM565 640C560.5 565.8 580.2 515.8 607.2 505C627 501 658.5 521.2 658.6 572.5L655 640Z";
const MIDDLE_HILLS =
  "M-30 646C-36 574.5 -8.4 526.4 27.6 516C54 512.1 96 531.6 94.8 581L90 646ZM85 646C81 591 81.4 554 105.4 546C123 543 151 558 168.2 596L165 646ZM455 646C450 519.5 449 434.4 479 416C501 409.1 536 443.6 559 531L555 646ZM540 646C534 547 555.6 480.4 591.6 466C618 460.6 660 487.6 664.8 556L660 646Z";
const NEAR_HILLS =
  "M-115 654C-123.5 549.5 -83.4 479.2 -32.4 464C5 458.3 64.5 486.8 61.8 559L55 654ZM20 654C15.5 590.8 21.2 548.2 48.2 539C68 535.6 99.5 552.8 113.6 596.5L110 654ZM565 654C555.5 445 560.2 304.4 617.2 274C659 262.6 725.5 319.6 762.6 464L755 654ZM530 654C526 566 544.4 506.8 568.4 494C586 489.2 614 513.2 613.2 574L610 654Z";
const BIRDS = "M291 250q5-6 9 0q4-6 9 0M316 270q5-6 9 0q4-6 9 0M339 242q5-6 9 0q4-6 9 0M511 300q5-6 9 0q4-6 9 0";

/** Ha Long bay illustration of the sign-in pages. Inline SVG: the CSP allows no outside images. */
export function HaLongArt({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg aria-hidden="true" viewBox="0 0 640 960" preserveAspectRatio="xMidYMax slice" className={className}>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E6F4EA" />
          <stop offset=".55" stopColor="#F4F1DC" />
          <stop offset="1" stopColor="#F8E9C9" />
        </linearGradient>
        <linearGradient id={`${id}-sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A9D8BE" />
          <stop offset="1" stopColor="#4F9A76" />
        </linearGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stopColor="#FFF7DE" />
          <stop offset=".6" stopColor="#FCE7B4" stopOpacity=".9" />
          <stop offset="1" stopColor="#FCE7B4" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="960" fill={`url(#${id}-sky)`} />
      <circle cx="430" cy="540" r="120" fill={`url(#${id}-sun)`} />
      <path d={BIRDS} fill="none" stroke="#2F5D47" strokeWidth="2" strokeLinecap="round" />
      <path d={FAR_HILLS} fill="#B9DCC4" />
      <path d={MIDDLE_HILLS} fill="#7DB898" />
      <rect y="640" width="640" height="320" fill={`url(#${id}-sea)`} />
      <g transform="translate(0 1280) scale(1 -1)" opacity=".35">
        <path d={MIDDLE_HILLS} fill="#7DB898" />
        <path d={NEAR_HILLS} fill="#2F6E50" />
      </g>
      <path d={NEAR_HILLS} fill="#2F6E50" />
      <path
        d="M150 680h90M330 702h140M210 738h60M380 770h110M120 800h70"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".55"
      />
      {/* Junk boat */}
      <g transform="translate(300 658)">
        <path d="M-70 0H70L52 22H-56Z" fill="#3A2A1F" />
        <path d="M-58-4H58L70 0H-70Z" fill="#5A3E2B" />
        <path d="M-34-4V-120M6-4V-150M42-4V-104" stroke="#3A2A1F" strokeWidth="3" />
        <path d="M-34-116Q-62-70-36-12H-6Q-14-62-34-116Z" fill="#C2703D" />
        <path d="M6-146Q-28-86 4-14H40Q30-84 6-146Z" fill="#D07F45" />
        <path d="M42-100Q22-62 42-14H66Q60-58 42-100Z" fill="#C2703D" />
        <path
          d="M-48-88h24M-52-60h34M-50-34h36M-8-116h26M-14-86h40M-12-56h46M-10-30h46M34-74h18M30-48h28"
          stroke="#9A5528"
          strokeWidth="1.5"
          opacity=".7"
        />
        <ellipse cy="32" rx="80" ry="6" fill="#2F6E50" opacity=".35" />
      </g>
    </svg>
  );
}
