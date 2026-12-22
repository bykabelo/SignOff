"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/dashboard", label: "Reviews" },
  { href: "/dashboard/clients", label: "Clients" },
  { href: "/dashboard/record", label: "Record" },
] as const;

/** The shared header's nav — a client component only so the active tab can
 *  read the current path; everything else in the header stays server-side. */
export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="flex items-center gap-1 overflow-x-auto">
      {LINKS.map((link) => {
        const active =
          link.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className="rounded-soft px-3 py-1.5 text-sm font-medium transition-colors"
            style={{
              background: active ? "rgba(11,35,64,0.06)" : "transparent",
              color: active ? "#0B2340" : "#566A87",
            }}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
