export type NavLink = { title: string; href: string };
export type NavGroup = { title?: string; items: NavLink[] };
export type NavSection = { title: string; groups: NavGroup[] };

/** Static navigation for this site. No catalog, registry or kit routes. */
export const nav: NavSection[] = [
  {
    title: "Method",
    groups: [
      {
        items: [
          { title: "How it works", href: "/method" },
          { title: "Working rules", href: "/docs" },
          { title: "Installation", href: "/docs/installation" },
          { title: "Use with AI", href: "/docs/ai" },
        ],
      },
    ],
  },
  {
    title: "Proof",
    groups: [
      {
        items: [
          { title: "Release proof", href: "/proof" },
          { title: "Limits", href: "/limits" },
          { title: "Dark console fixture", href: "/proof/ledger-console/" },
          { title: "Editorial fixture", href: "/proof/field-notes/" },
        ],
      },
    ],
  },
];

export const flatNav: NavLink[] = nav.flatMap((section) => section.groups.flatMap((group) => group.items));

export function pager(href: string): { prev?: NavLink; next?: NavLink } {
  const i = flatNav.findIndex((link) => link.href === href);
  return {
    prev: i > 0 ? flatNav[i - 1] : undefined,
    next: i >= 0 && i < flatNav.length - 1 ? flatNav[i + 1] : undefined,
  };
}
