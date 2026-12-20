import { Link } from "@tanstack/react-router";
import { BRAND } from "@/lib/site-data";

// Full-screen card shared by the auth pages; it sets its own color tokens so it stays readable under any theme.
export function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4 py-10 text-ink">
      <div className="w-full max-w-md">
        <div className="mb-5">
          <Link to="/" className="inline-flex items-baseline gap-2">
            <span className="font-display text-xl uppercase leading-none tracking-[-0.02em] text-ink">{BRAND.name}</span>
            <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-steel">{BRAND.tagline}</span>
          </Link>
          <div className="mt-4 flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary">
              <Icon className="h-5 w-5 text-primary-foreground" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-xl uppercase leading-tight text-ink">{title}</h1>
              {subtitle && <p className="mt-0.5 text-[13px] leading-snug text-ink/55">{subtitle}</p>}
            </div>
          </div>
        </div>
        <div className="rounded-md border border-border bg-card p-5 text-card-foreground md:p-6">{children}</div>
        {footer && <p className="mt-4 text-center text-[13px] text-ink/55">{footer}</p>}
      </div>
    </div>
  );
}