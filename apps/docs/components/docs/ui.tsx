/** Site-owned primitives. No external UI package, no Radix, no class-variance helper. */

export type ClassValue = string | false | null | undefined;

export function cn(...values: ClassValue[]): string {
  return values.filter(Boolean).join(" ");
}

type ButtonVariant = "primary" | "outline" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md"): string {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-lg border font-medium transition-colors",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    size === "sm" && "px-3 py-1.5 text-sm",
    size === "md" && "px-4 py-2 text-sm",
    size === "lg" && "px-5 py-2.5 text-base",
    variant === "primary" && "border-primary bg-primary text-primary-foreground hover:bg-primary/90",
    variant === "outline" && "border-border bg-card text-foreground hover:bg-accent hover:text-accent-foreground",
    variant === "ghost" && "border-transparent bg-transparent text-muted-foreground hover:bg-accent hover:text-accent-foreground"
  );
}

export function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-md border border-border bg-panel px-2 py-1 font-mono text-xs tracking-wide text-muted-foreground", className)}>
      {children}
    </span>
  );
}

export function Surface({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-xl border border-border bg-panel p-panel", className)}>{children}</div>;
}

export function SectionTitle({ children, className, id }: { children: React.ReactNode; className?: string; id?: string }) {
  return <h2 id={id} className={cn("max-w-prose text-xl font-semibold tracking-tight sm:text-2xl", className)}>{children}</h2>;
}

export function HeroTitle({
  children,
  className,
  as: Tag = "h1",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "h1" | "h2";
}) {
  return <Tag className={cn("max-w-prose text-display-sm font-semibold sm:text-[3.25rem]", className)}>{children}</Tag>;
}
