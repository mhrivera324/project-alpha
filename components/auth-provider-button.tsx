"use client";

import { Chrome, MoveRight } from "lucide-react";
import { signIn } from "next-auth/react";

type SupportedAuthProviderId = "apple" | "google";

interface AuthProviderButtonProps {
  readonly isConfigured: boolean;
  readonly label: string;
  readonly providerId: SupportedAuthProviderId;
}

/**
 * The auth button mirrors the eventual Auth.js interaction pattern while still
 * communicating setup readiness before provider secrets are installed.
 */
export function AuthProviderButton({
  isConfigured,
  label,
  providerId,
}: AuthProviderButtonProps) {
  const providerIcon =
    providerId === "google" ? (
      <Chrome className="h-5 w-5" />
    ) : (
      <span className="text-lg font-semibold">A</span>
    );

  return (
    <button
      className="flex w-full items-center justify-between rounded-2xl border border-[var(--color-grid)] bg-white px-4 py-4 text-left transition duration-200 hover:border-[var(--color-accent)] disabled:cursor-not-allowed disabled:bg-neutral-100"
      disabled={!isConfigured}
      onClick={() => {
        if (isConfigured) {
          void signIn(providerId);
        }
      }}
      type="button"
    >
      <span className="flex items-center gap-3">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--color-panel)] text-white">
          {providerIcon}
        </span>
        <span>
          <span className="block text-sm font-semibold text-[var(--color-ink)]">
            {label}
          </span>
          <span className="block text-xs uppercase tracking-[0.2em] text-[var(--color-muted)]">
            {isConfigured ? "Auth.js ready" : "Pending credentials"}
          </span>
        </span>
      </span>

      <MoveRight className="h-4 w-4 text-[var(--color-muted)]" />
    </button>
  );
}
