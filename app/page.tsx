import {
  ArrowRight,
  Cloud,
  Database,
  LockKeyhole,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { AuthProviderButton } from "@/components/auth-provider-button";
import { SystemStatusBoard } from "@/components/system-status-board";
import { getAuthProviderAvailability } from "@/lib/auth-options";
import { getSystemStatusSnapshot } from "@/lib/system-status-service";

export const dynamic = "force-dynamic";

/**
 * The home page provides a mobile-first operational overview so the project can
 * demonstrate infrastructure readiness before the full product surface exists.
 */
export default async function Home() {
  const initialSystemStatusSnapshot = await getSystemStatusSnapshot();
  const authProviderAvailability = getAuthProviderAvailability();

  return (
    <main className="relative overflow-hidden">
      <section className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-white/50 bg-white/70 p-4 shadow-[0_24px_90px_rgba(16,36,47,0.12)] backdrop-blur md:p-6">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="flex flex-col gap-6">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--color-grid)] bg-white/70 px-3 py-2 text-xs font-medium uppercase tracking-[0.24em] text-[var(--color-muted)]">
                <Cloud className="h-4 w-4 text-[var(--color-accent)]" />
                Side-Hustle Ready Architecture
              </div>

              <div className="space-y-4">
                <h1 className="max-w-xl text-4xl font-semibold tracking-[-0.04em] text-[var(--color-ink)] sm:text-5xl lg:text-6xl">
                  Cloud-Native Dashboard
                </h1>
                <p className="max-w-2xl text-base leading-7 text-[var(--color-muted)] sm:text-lg">
                  Project Alpha ships with a secure Next.js foundation, Prisma-first
                  data access, Redis-backed operational hooks, and a responsive
                  landing surface built to scale from mobile screens to desktop
                  control centers.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-3xl border border-white/50 bg-[var(--color-panel)] p-4 text-white shadow-[0_18px_50px_rgba(16,36,47,0.18)]">
                  <Database className="mb-3 h-5 w-5 text-[var(--color-accent)]" />
                  <p className="text-sm font-semibold">Prisma + PostgreSQL</p>
                  <p className="mt-2 text-sm text-white/70">
                    ORM-only access patterns to keep database operations auditable
                    and SQL injection resistant.
                  </p>
                </div>
                <div className="rounded-3xl border border-white/50 bg-[var(--color-panel)] p-4 text-white shadow-[0_18px_50px_rgba(16,36,47,0.18)]">
                  <ShieldCheck className="mb-3 h-5 w-5 text-[var(--color-accent)]" />
                  <p className="text-sm font-semibold">Validated Endpoints</p>
                  <p className="mt-2 text-sm text-white/70">
                    Zod validation guards every API entry point before any logic
                    runs.
                  </p>
                </div>
                <div className="rounded-3xl border border-white/50 bg-[var(--color-panel)] p-4 text-white shadow-[0_18px_50px_rgba(16,36,47,0.18)]">
                  <Smartphone className="mb-3 h-5 w-5 text-[var(--color-accent)]" />
                  <p className="text-sm font-semibold">Mobile-First UI</p>
                  <p className="mt-2 text-sm text-white/70">
                    Responsive layout with live infrastructure status visible at a
                    glance.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <SystemStatusBoard initialSystemStatusSnapshot={initialSystemStatusSnapshot} />

              <div className="rounded-[1.75rem] border border-[var(--color-grid)] bg-white/85 p-5 shadow-[0_18px_60px_rgba(16,36,47,0.08)]">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-[var(--color-accent-soft)] p-3 text-[var(--color-accent)]">
                    <LockKeyhole className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
                      Authentication
                    </p>
                    <h2 className="text-2xl font-semibold tracking-[-0.03em]">
                      Auth.js Provider Placeholders
                    </h2>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-6 text-[var(--color-muted)]">
                  Google and Apple follow the Auth.js provider flow. Buttons stay
                  visible for product traceability and activate automatically when
                  the corresponding credentials are configured.
                </p>

                <div className="mt-5 grid gap-3">
                  <AuthProviderButton
                    isConfigured={authProviderAvailability.google}
                    label="Login with Google"
                    providerId="google"
                  />
                  <AuthProviderButton
                    isConfigured={authProviderAvailability.apple}
                    label="Login with Apple"
                    providerId="apple"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 rounded-[1.75rem] border border-[var(--color-grid)] bg-white/80 p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--color-muted)]">
                  Delivery Guardrails
                </p>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-muted)]">
                  Prisma controls every database operation, Redis is provisioned for
                  session-scale workloads, and the codebase includes tests,
                  traceability, and containerized services from day one.
                </p>
              </div>
              <a
                className="inline-flex items-center gap-2 self-start rounded-full bg-[var(--color-accent)] px-5 py-3 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
                href="#system-status"
              >
                Inspect Live Status
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
