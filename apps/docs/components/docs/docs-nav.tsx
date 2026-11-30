"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { nav } from "@/lib/docs";
import { cn } from "./ui";

export function DocsNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Documentation" className="space-y-6 pb-10 text-sm">
      {nav.map((section) => (
        <div key={section.title} className="space-y-2">
          <p className="px-3 font-mono text-xs tracking-wide text-muted-foreground">{section.title}</p>
          {section.groups.map((group, index) => (
            <div key={group.title ?? index} className="space-y-0.5">
              {group.title ? <p className="px-3 pt-2 pb-1 text-xs text-muted-foreground">{group.title}</p> : null}
              {group.items.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={pathname === link.href ? "page" : undefined}
                  onClick={onNavigate}
                  className={cn(
                    "block truncate rounded-lg px-3 py-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
                    pathname === link.href && "bg-accent font-medium text-accent-foreground"
                  )}
                >
                  {link.title}
                </Link>
              ))}
            </div>
          ))}
        </div>
      ))}
    </nav>
  );
}
