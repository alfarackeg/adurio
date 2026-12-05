import { useId } from "react";

/**
 * Small hand-drawn fruit and ingredient illustrations that float around the bottles.
 * `fruitsFor` picks the ones that match a flavour.
 */
export type FruitKind =
  | "strawberry" | "raspberry" | "blueberry" | "cherry" | "kiwi" | "citrus" | "watermelon" | "apple" | "coconut"
  | "round" | "bean" | "mint" | "almond" | "choco" | "drop" | "cinnamon" | "vanilla" | "marshmallow" | "cube" | "sparkle";

export function fruitsFor(slug: string, line?: string): FruitKind[] {
  const s = slug.toLowerCase();
  const has = (...k: string[]) => k.some((x) => s.includes(x));
  if (has("strawberr")) return ["strawberry", "strawberry", "mint", "drop", "sparkle", "strawberry"];
  if (has("raspberr")) return ["raspberry", "raspberry", "mint", "drop", "sparkle", "raspberry"];
  if (has("blueberr")) return ["blueberry", "blueberry", "mint", "blueberry", "sparkle", "drop"];
  if (has("mixberr", "berry")) return ["raspberry", "blueberry", "strawberry", "mint", "sparkle", "drop"];
  if (has("cherr")) return ["cherry", "cherry", "mint", "drop", "sparkle", "cherry"];
  if (has("kiwi")) return ["kiwi", "kiwi", "mint", "drop", "sparkle", "kiwi"];
  if (has("watermelon")) return ["watermelon", "watermelon", "mint", "drop", "sparkle", "watermelon"];
  if (has("apple")) return ["apple", "apple", "mint", "drop", "sparkle", "citrus"];
  if (has("coconut")) return ["coconut", "coconut", "drop", "sparkle", "coconut", "mint"];
  if (has("lemon", "lime", "orange", "citrus", "passion", "mango", "peach", "pineapple", "curacao", "curaçao", "grenadine", "pomegranate"))
    return ["citrus", "round", "mint", "drop", "sparkle", "citrus"];
  if (has("mint", "mojito")) return ["mint", "mint", "citrus", "drop", "sparkle", "mint"];
  if (has("coffee", "espresso", "mocha")) return ["bean", "bean", "choco", "bean", "sparkle", "cube"];
  if (has("chocolate", "cocoa")) return ["choco", "choco", "bean", "drop", "sparkle", "choco"];
  if (has("caramel", "toffee", "butterscotch")) return ["drop", "cube", "drop", "sparkle", "cube", "drop"];
  if (has("cinnamon", "biscuit")) return ["cinnamon", "cinnamon", "cube", "sparkle", "drop", "cinnamon"];
  if (has("vanilla")) return ["vanilla", "vanilla", "drop", "sparkle", "cube", "vanilla"];
  if (has("almond", "hazelnut", "pistachio", "nut")) return ["almond", "almond", "drop", "sparkle", "almond", "cube"];
  if (has("marshmallow")) return ["marshmallow", "marshmallow", "cube", "sparkle", "marshmallow", "drop"];
  if (has("sugar")) return ["cube", "cube", "drop", "sparkle", "mint", "cube"];
  if (line === "frappe-mix") return ["bean", "cube", "choco", "sparkle", "drop", "bean"];
  return ["drop", "sparkle", "drop", "mint", "sparkle", "drop"];
}

export function Fruit({ kind, size, color = "#EB5435" }: { kind: FruitKind; size: number; color?: string }) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, "");
  const s = { width: size, height: size, viewBox: "0 0 40 40" };
  switch (kind) {
    case "strawberry":
      return (
        <svg {...s}>
          <defs><radialGradient id={u + "fs"} cx=".35" cy=".35"><stop offset="0" stopColor="#FF6B6B" /><stop offset="1" stopColor="#B71C1C" /></radialGradient></defs>
          <path d="M20 38C9 32 4 22 6 14c2-6 8-7 14-5 6-2 12-1 14 5 2 8-3 18-14 24Z" fill={`url(#${u}fs)`} />
          <path d="M11 7c4 2 6 3 9 3s5-1 9-3l-3 6h-12Z" fill="#2E7D32" />
          {[[14, 18], [22, 16], [18, 25], [26, 23], [12, 26], [21, 31], [28, 16]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="0.9" ry="1.3" fill="#FFE082" />)}
          <path d="M11 15c1-3 3-4 6-4" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".5" fill="none" />
        </svg>
      );
    case "raspberry":
      return (
        <svg {...s}>
          {[[14, 14], [20, 12], [26, 14], [11, 20], [17, 19], [23, 19], [29, 20], [14, 26], [20, 25], [26, 26], [17, 32], [23, 32]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="4.2" fill={i % 3 ? "#D81B60" : "#AD1457"} />
          ))}
          <path d="M14 8c3 1 4 2 6 2s3-1 6-2l-2 4h-8Z" fill="#2E7D32" />
        </svg>
      );
    case "blueberry":
      return (
        <svg {...s}>
          <defs><radialGradient id={u + "fb"} cx=".35" cy=".3"><stop offset="0" stopColor="#7986CB" /><stop offset="1" stopColor="#1A237E" /></radialGradient></defs>
          <circle cx="20" cy="21" r="16" fill={`url(#${u}fb)`} />
          <path d="M15 9l5 4 5-4-1 6h-8Z" fill="#283593" />
          <circle cx="14" cy="15" r="3" fill="#fff" opacity=".25" />
        </svg>
      );
    case "cherry":
      return (
        <svg {...s}>
          <path d="M14 26C16 14 20 6 30 3M26 27c-1-10 0-18 4-24" stroke="#5D4037" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <path d="M30 3c4 0 7 3 7 6-4 0-7-2-7-6Z" fill="#43A047" />
          <circle cx="13" cy="29" r="9" fill="#C62828" />
          <circle cx="27" cy="30" r="8" fill="#B71C1C" />
          <circle cx="10" cy="26" r="2.4" fill="#fff" opacity=".35" />
        </svg>
      );
    case "kiwi":
      return (
        <svg {...s}>
          <circle cx="20" cy="20" r="18" fill="#8D6E63" />
          <circle cx="20" cy="20" r="15.5" fill="#9CCC65" />
          <circle cx="20" cy="20" r="5" fill="#F1F8E9" />
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            const x = 20 + Math.cos(a) * 8.5, y = 20 + Math.sin(a) * 8.5;
            return <ellipse key={i} cx={x} cy={y} rx="0.9" ry="1.8" transform={`rotate(${(a * 180) / Math.PI + 90} ${x} ${y})`} fill="#33691E" />;
          })}
        </svg>
      );
    case "citrus":
      return (
        <svg {...s}>
          <circle cx="20" cy="20" r="18" fill={color} />
          <circle cx="20" cy="20" r="15" fill="#FFF8E1" />
          {Array.from({ length: 8 }).map((_, i) => (
            <path key={i} d="M20 20 L20 7 A13 13 0 0 1 29.2 10.8 Z" fill={color} opacity=".75" transform={`rotate(${i * 45} 20 20)`} />
          ))}
          <circle cx="20" cy="20" r="2" fill="#FFF8E1" />
        </svg>
      );
    case "watermelon":
      return (
        <svg {...s}>
          <path d="M2 14a18 18 0 0 0 36 0Z" fill="#2E7D32" />
          <path d="M5 14a15 15 0 0 0 30 0Z" fill="#F1F8E9" />
          <path d="M7 14a13 13 0 0 0 26 0Z" fill="#EF5350" />
          {[[14, 19], [20, 22], [26, 19], [17, 16], [23, 16]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="0.9" ry="1.6" fill="#1B1B1B" />)}
        </svg>
      );
    case "apple":
      return (
        <svg {...s}>
          <path d="M20 12c-6-4-15-1-15 10 0 9 6 16 11 16 2 0 3-1 4-1s2 1 4 1c5 0 11-7 11-16 0-11-9-14-15-10Z" fill="#7CB342" />
          <path d="M20 12c0-4 1-7 4-9" stroke="#5D4037" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <path d="M22 8c3-3 8-3 10 0-3 2-7 2-10 0Z" fill="#43A047" />
          <ellipse cx="12" cy="20" rx="2.5" ry="4" fill="#fff" opacity=".3" />
        </svg>
      );
    case "coconut":
      return (
        <svg {...s}>
          <circle cx="20" cy="20" r="18" fill="#6D4C41" />
          <circle cx="20" cy="20" r="14.5" fill="#FAFAFA" />
          <circle cx="20" cy="20" r="11" fill="#F5F5F5" stroke="#E0E0E0" />
        </svg>
      );
    case "round":
      return (
        <svg {...s}>
          <defs><radialGradient id={u + "fr"} cx=".35" cy=".3"><stop offset="0" stopColor="#FFE082" /><stop offset="1" stopColor={color} /></radialGradient></defs>
          <circle cx="20" cy="22" r="16" fill={`url(#${u}fr)`} />
          <path d="M20 6c2-3 6-4 9-3-1 3-5 5-9 3Z" fill="#43A047" />
        </svg>
      );
    case "bean":
      return (
        <svg {...s}>
          <ellipse cx="20" cy="20" rx="12" ry="17" fill="#5D4037" transform="rotate(25 20 20)" />
          <path d="M14 8c6 6 6 18 12 24" stroke="#2D1B14" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <ellipse cx="15" cy="14" rx="2.5" ry="5" fill="#fff" opacity=".18" transform="rotate(25 15 14)" />
        </svg>
      );
    case "mint":
      return (
        <svg {...s}>
          <path d="M6 34C6 16 18 6 34 6c0 16-10 28-28 28Z" fill="#43A047" />
          <path d="M8 32 30 10" stroke="#1B5E20" strokeWidth="2" strokeLinecap="round" />
          {[14, 19, 24].map((x, i) => <path key={i} d={`M${x} ${40 - x - 2}l6 2`} stroke="#1B5E20" strokeWidth="1.2" strokeLinecap="round" />)}
        </svg>
      );
    case "almond":
      return (
        <svg {...s}>
          <path d="M20 3C10 12 9 30 20 37 31 30 30 12 20 3Z" fill="#B07A4A" />
          <path d="M20 6c-4 8-4 20 0 28" stroke="#8D5A31" strokeWidth="1.2" fill="none" />
        </svg>
      );
    case "choco":
      return (
        <svg {...s}>
          <path d="M5 10l24-5 6 22-24 8Z" fill="#4E2A1E" />
          <path d="M9 12l18-4 4 16-18 6Z" fill="#6D3B26" />
          <path d="M17 10l4 16M11 20l18-6" stroke="#3E2017" strokeWidth="1.4" />
        </svg>
      );
    case "drop":
      return (
        <svg {...s}>
          <defs><linearGradient id={u + "fd"} x1="0" x2="1"><stop offset="0" stopColor={color} /><stop offset="1" stopColor={`color-mix(in oklab, ${color} 55%, black)`} /></linearGradient></defs>
          <path d="M20 3C14 13 8 19 8 26a12 12 0 0 0 24 0c0-7-6-13-12-23Z" fill={`url(#${u}fd)`} />
          <path d="M14 24c0-3 2-6 4-8" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".55" fill="none" />
        </svg>
      );
    case "cinnamon":
      return (
        <svg {...s}>
          <rect x="4" y="15" width="32" height="10" rx="5" fill="#8D4E2A" transform="rotate(-30 20 20)" />
          <rect x="4" y="15" width="32" height="4" rx="2" fill="#A86438" transform="rotate(-30 20 20)" />
        </svg>
      );
    case "vanilla":
      return (
        <svg {...s}>
          <path d="M20 20c-2-8 2-14 6-15 1 6-2 11-6 15Zm0 0c-8-2-14 2-15 6 6 1 11-2 15-6Zm0 0c2 8-2 14-6 15-1-6 2-11 6-15Zm0 0c8 2 14-2 15-6-6-1-11 2-15 6Z" fill="#FFF3D6" />
          <circle cx="20" cy="20" r="3" fill="#E6B34A" />
        </svg>
      );
    case "marshmallow":
      return (
        <svg {...s}>
          <rect x="7" y="9" width="26" height="22" rx="8" fill="#FFF7EE" />
          <rect x="7" y="9" width="26" height="8" rx="6" fill="#F3C892" />
        </svg>
      );
    case "cube":
      return (
        <svg {...s}>
          <path d="M20 4 35 12v16L20 36 5 28V12Z" fill="#FFFDF8" />
          <path d="M20 20 35 12M20 20 5 12M20 20v16" stroke="#E8DCCB" strokeWidth="1.2" />
        </svg>
      );
    default:
      return (
        <svg {...s}>
          <path d="M20 2c1.5 10 8 16.5 18 18-10 1.5-16.5 8-18 18-1.5-10-8-16.5-18-18 10-1.5 16.5-8 18-18Z" fill="#F3D9A4" />
        </svg>
      );
  }
}
