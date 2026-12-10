import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn, formatINR } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "brass";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 font-medium tracking-[0.01em] transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-3 disabled:cursor-not-allowed disabled:opacity-45";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-ivory hover:bg-graphite",
  secondary: "border border-ink/25 bg-transparent text-ink hover:border-ink hover:bg-ink/5",
  ghost: "text-ink hover:bg-ink/5",
  danger: "border border-clay/40 bg-clay/10 text-clay hover:bg-clay/20",
  brass: "bg-brass text-white hover:bg-brass-deep",
};

const sizes: Record<Size, string> = {
  sm: "min-h-11 px-4 text-[0.75rem] uppercase tracking-[0.14em]",
  md: "min-h-12 px-6 text-[0.78rem] uppercase tracking-[0.16em]",
  lg: "min-h-14 px-8 text-[0.82rem] uppercase tracking-[0.18em]",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra?: string) {
  return cn(base, variants[variant], sizes[size], extra);
}

export function Button({ variant = "primary", size = "md", className, ...props }: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return <button className={cn(buttonClass(variant, size), className)} {...props} />;
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  ...rest
}: { href: string; variant?: Variant; size?: Size; className?: string; children: ReactNode } & Omit<ComponentProps<typeof Link>, "href" | "className" | "children">) {
  return (
    <Link href={href} className={cn(buttonClass(variant, size), className)} {...rest}>
      {children}
    </Link>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  required,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className="block text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-graphite">
        {label}
        {required ? <span className="ml-1 text-clay">*</span> : null}
      </label>
      {children}
      {hint ? <p className="text-xs text-graphite/70">{hint}</p> : null}
      {error ? (
        <p role="alert" className="text-xs font-medium text-clay">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const control =
  "w-full min-h-12 rounded-none border border-ink/20 bg-paper px-3.5 py-2.5 text-[0.95rem] text-ink placeholder:text-ink/35 focus:border-brass focus:outline-none focus-visible:outline-2 focus-visible:outline-brass focus-visible:outline-offset-0 disabled:bg-stone-soft/60";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(control, className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(control, "min-h-28 resize-y", className)} {...props} />;
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <select className={cn(control, "appearance-none bg-[length:14px] pr-9", className)} {...props}>
      {children}
    </select>
  );
}

export function Checkbox({ label, className, ...props }: ComponentProps<"input"> & { label?: ReactNode }) {
  return (
    <label className={cn("flex min-h-11 cursor-pointer items-start gap-3 text-sm text-graphite", className)}>
      <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-brass-deep)]" {...props} />
      {label ? <span>{label}</span> : null}
    </label>
  );
}

export function Badge({ children, tone = "default", className }: { children: ReactNode; tone?: "default" | "brass" | "olive" | "clay" | "ink"; className?: string }) {
  const tones = {
    default: "border-ink/15 bg-paper text-graphite",
    brass: "border-brass/30 bg-brass/10 text-brass-deep",
    olive: "border-olive/30 bg-olive/10 text-olive",
    clay: "border-clay/30 bg-clay/10 text-clay",
    ink: "border-ink bg-ink text-ivory",
  } as const;
  return (
    <span className={cn("inline-flex items-center gap-1 border px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.16em]", tones[tone], className)}>
      {children}
    </span>
  );
}

export function Price({
  price,
  compareAt,
  pricingOnRequest,
  size = "md",
  className,
}: {
  price?: number | string | null;
  compareAt?: number | string | null;
  pricingOnRequest: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizes = { sm: "text-sm", md: "text-base", lg: "text-2xl" };
  if (pricingOnRequest) {
    return <span className={cn(sizes[size], "font-medium text-graphite", className)}>Pricing on request</span>;
  }
  const formatted = formatINR(price);
  return (
    <span className={cn("flex flex-wrap items-baseline gap-2", className)}>
      <span className={cn(sizes[size], "font-medium tabular-nums text-ink")}>{formatted ?? "Pricing on request"}</span>
      {compareAt ? <span className="text-xs text-graphite/60 line-through tabular-nums">{formatINR(compareAt)}</span> : null}
    </span>
  );
}

export function RatingStars({ rating, count, className }: { rating: number; count?: number; className?: string }) {
  const rounded = Math.round(rating);
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-sm text-graphite", className)}>
      <span aria-hidden className="tracking-[0.15em] text-brass">
        {"★".repeat(rounded)}
        <span className="text-ink/20">{"★".repeat(Math.max(0, 5 - rounded))}</span>
      </span>
      <span className="tabular-nums">{rating.toFixed(1)}</span>
      {count !== undefined ? <span className="text-graphite/70">({count})</span> : null}
      <span className="sr-only">{rating} out of 5 stars</span>
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("skeleton", className)} />;
}

export function ProductCardSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="aspect-[4/5] w-full" />
      <Skeleton className="h-3 w-2/3" />
      <Skeleton className="h-3 w-1/3" />
    </div>
  );
}

export function EmptyState({ title, body, action, className }: { title: string; body?: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("border border-dashed border-ink/20 bg-paper/60 px-6 py-16 text-center", className)}>
      <p className="font-display text-2xl">{title}</p>
      {body ? <p className="mx-auto mt-2 max-w-md text-sm text-graphite">{body}</p> : null}
      {action ? <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ title = "Something went wrong", body, action }: { title?: string; body?: string; action?: ReactNode }) {
  return (
    <div role="alert" className="border border-clay/30 bg-clay/5 px-6 py-12 text-center">
      <p className="font-display text-2xl text-ink">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-graphite">
        {body ?? "We could not load this section. Please try again — or reach us on WhatsApp at +91 80900 40088."}
      </p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-graphite/80">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, i) => (
          <li key={`${item.label}-${i}`} className="flex items-center gap-2">
            {item.href ? (
              <Link href={item.href} className="hover:text-ink hover:underline">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {item.label}
              </span>
            )}
            {i < items.length - 1 ? <span aria-hidden className="text-ink/30">/</span> : null}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  body,
  align = "left",
  action,
}: {
  eyebrow?: string;
  title: string;
  body?: string;
  align?: "left" | "center";
  action?: ReactNode;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-6", align === "center" && "justify-center text-center")}>
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow ? <p className="eyebrow mb-3 text-brass-deep">{eyebrow}</p> : null}
        <h2 className="text-[clamp(1.9rem,4vw,3rem)]">{title}</h2>
        {body ? <p className="mt-4 text-[0.98rem] leading-relaxed text-graphite">{body}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function DemoBadge() {
  return <Badge tone="clay">DEMO</Badge>;
}

export function AwaitingConfiguration({ children }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 border border-brass/30 bg-brass/10 px-2 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-brass-deep">
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brass" />
      AWAITING CONFIGURATION{children ? <span className="normal-case tracking-normal"> — {children}</span> : null}
    </span>
  );
}

export function Pagination({
  page,
  pageCount,
  buildHref,
}: {
  page: number;
  pageCount: number;
  buildHref: (page: number) => string;
}) {
  if (pageCount <= 1) return null;
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === pageCount || Math.abs(p - page) <= 1,
  );
  return (
    <nav aria-label="Pagination" className="mt-14 flex flex-wrap items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={buildHref(page - 1)} className="min-h-11 border border-ink/20 px-4 py-2.5 text-xs uppercase tracking-[0.14em] hover:border-ink">
          Previous
        </Link>
      ) : null}
      {pages.map((p, i) => (
        <span key={p} className="flex items-center gap-2">
          {i > 0 && p - pages[i - 1] > 1 ? <span className="px-1 text-ink/40">…</span> : null}
          <Link
            href={buildHref(p)}
            aria-current={p === page ? "page" : undefined}
            className={cn(
              "flex h-11 w-11 items-center justify-center border text-sm tabular-nums",
              p === page ? "border-ink bg-ink text-ivory" : "border-ink/20 hover:border-ink",
            )}
          >
            {p}
          </Link>
        </span>
      ))}
      {page < pageCount ? (
        <Link href={buildHref(page + 1)} className="min-h-11 border border-ink/20 px-4 py-2.5 text-xs uppercase tracking-[0.14em] hover:border-ink">
          Next
        </Link>
      ) : null}
    </nav>
  );
}
