import Link from "next/link";

import { BookText, FileCheck2, Scale, Settings2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";

const navItems = [
  { href: "/", label: "New Review", icon: BookText },
  { href: "/settings/rubric", label: "Rubrics", icon: Settings2 },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text)]">
      <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-white/92 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[1500px] items-center justify-between gap-6 px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--color-primary)] text-white shadow-sm">
              <FileCheck2 className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="truncate text-base font-semibold tracking-tight text-[var(--color-text)]">
                Academic Review Assistant
              </div>
              <div className="truncate text-xs text-[var(--color-text-muted)]">
                AI first-pass review for university English writing
              </div>
            </div>
          </Link>
          <nav className="hidden items-center gap-2 md:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-alt)] hover:text-[var(--color-text)]"
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            <Badge className="border-transparent bg-[color-mix(in_srgb,var(--color-accent)_12%,white)] text-[var(--color-accent)]">
              Simulated academic review
            </Badge>
            <Badge>Teacher demo account</Badge>
            <Link
              href="/settings/rubric"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-border)] px-3 py-2 text-sm font-medium text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface-alt)]"
            >
              <Scale className="h-4 w-4" />
              Scoring rules
            </Link>
          </div>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
