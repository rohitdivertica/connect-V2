import type { ReactNode } from "react";
import { APP_NAME, APP_DESCRIPTION } from "@/constants";
import { cn } from "@/utils/cn";

interface HomeViewProps {
  healthSlot?: ReactNode;
}

export function HomeView({ healthSlot }: HomeViewProps) {
  return (
    <main className="min-h-dvh bg-background text-foreground">
      <div className="mx-auto max-w-3xl px-6 py-12">
        <header className="mb-10">
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            VerifyYou
          </p>
          <h1 className="mt-1 text-4xl font-semibold tracking-tight">{APP_NAME}</h1>
          <p className="mt-2 text-muted-foreground">{APP_DESCRIPTION}</p>
        </header>

        {healthSlot}

        <Card className={cn(healthSlot && "mt-6")}>
          <CardTitle>Start hacking</CardTitle>
          <ol className="mt-3 space-y-2 text-sm">
            <Step num={1}>
              Edit <Code>features/Home/HomeView.tsx</Code> — this page hot-reloads.
            </Step>
            <Step num={2}>
              Add a component: <Code>make ui-add COMPONENT=button</Code>
            </Step>
            <Step num={3}>
              Add a feature: copy <Code>features/Health/</Code>, rename, register
              its route in <Code>features/Routing/router.tsx</Code>.
            </Step>
            <Step num={4}>
              Add an API hook: <Code>features/&lt;X&gt;/api/use&lt;Action&gt;.ts</Code>
              {" "}wraps <Code>api.get/post/...</Code>.
            </Step>
          </ol>
        </Card>
      </div>
    </main>
  );
}

function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section
      className={cn(
        "rounded-xl border border-border bg-card p-6 shadow-sm",
        className,
      )}
    >
      {children}
    </section>
  );
}

function CardTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-lg font-semibold tracking-tight">{children}</h2>;
}

function Step({ num, children }: { num: number; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
        {num}
      </span>
      <span className="text-muted-foreground">{children}</span>
    </li>
  );
}

function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">
      {children}
    </code>
  );
}
