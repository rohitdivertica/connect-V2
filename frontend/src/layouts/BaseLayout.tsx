import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface BaseLayoutProps {
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function BaseLayout({
  header,
  footer,
  children,
  className,
}: BaseLayoutProps) {
  return (
    <div
      className={cn(
        "flex min-h-dvh flex-col bg-background text-foreground",
        "pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]",
        className,
      )}
    >
      {header && (
        <header className="border-b border-border px-6 py-4">
          <div className="mx-auto max-w-5xl">{header}</div>
        </header>
      )}
      <main className="flex-1 px-6 py-8">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
      {footer && (
        <footer className="border-t border-border px-6 py-4">
          <div className="mx-auto max-w-5xl">{footer}</div>
        </footer>
      )}
    </div>
  );
}
