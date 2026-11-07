"use client";
import React, { useState } from "react";
import { getPaddle } from "../utils/libs/paddle";
import { supabase } from "../utils/supabase/client";
import { redirect } from "next/navigation";

type BillingPeriod = "monthly" | "yearly";

const PLAN_IDS: Record<BillingPeriod, string> = {
  monthly: process.env.NEXT_PUBLIC_MONTHLY_SUBSCRIPTION_PLAN_ID!,
  yearly: process.env.NEXT_PUBLIC_YEARLY_SUBSCRIPTION_PLAN_ID!,
};

function UpgradeButton({
  billingPeriod,
  children,
}: {
  billingPeriod: BillingPeriod;
  children?: React.ReactNode;
}) {
  const handle = async (e: React.MouseEvent) => {
    e.preventDefault();
    const { data } = await supabase.auth.getUser();
    const userId = data.user?.id;

    if (!userId) {
      redirect("/login");
    }

    const paddle = await getPaddle();

    paddle?.Checkout.open({
      items: [{ priceId: PLAN_IDS[billingPeriod], quantity: 1 }],
      customData: { userId },
    });
  };

  return (
    <button
      onClick={handle}
      className="w-full rounded-xl bg-primary-color px-6 py-3.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(124,92,255,0.35)] transition-transform hover:scale-[1.02] active:scale-[0.98]"
    >
      {children ?? "Upgrade to Premium"}
    </button>
  );
}

export default function PremiumPage() {
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>("monthly");

  const premiumFeatures = [
    "Unlimited submissions",
    "Special verdict reactions",
    "No ads, ever",
  ];

  const freeFeatures = [
    "5 submissions a day",
    "Standard verdict reactions",
    "Ads between rounds",
  ];

  const price = billingPeriod === "monthly" ? "1.99" : "14.99";
  const period = billingPeriod === "monthly" ? "month" : "year";
  const monthlyEquivalent = billingPeriod === "yearly" ? "1.25" : null;

  return (
    <main className="flex min-h-screen justify-center px-6 py-20">
      <div className="flex w-full max-w-6xl flex-col gap-16">
        <header className="flex flex-col items-center gap-5 text-center">
          <h1 className="font-baloo2 text-5xl font-bold text-primary sm:text-6xl">
            Everyone deserves a good defense
          </h1>
          <p className="max-w-xl text-lg text-tertiary">
            The free tier gets you a public defender. Premium gets you a lawyer
            who actually returns your calls.
          </p>
        </header>

        {/* Billing toggle */}
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-1 rounded-full border border-card-border bg-card-bg p-1.5">
            <button
              onClick={() => setBillingPeriod("monthly")}
              className={`rounded-full px-6 py-2.5 text-sm font-medium transition-colors ${
                billingPeriod === "monthly"
                  ? "bg-primary-color text-white"
                  : "text-tertiary"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingPeriod("yearly")}
              className={`flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium transition-colors ${
                billingPeriod === "yearly"
                  ? "bg-primary-color text-white"
                  : "text-tertiary"
              }`}
            >
              Yearly
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                  billingPeriod === "yearly"
                    ? "bg-white/20 text-white"
                    : "bg-primary-color/10 text-primary-color"
                }`}
              >
                Save 37%
              </span>
            </button>
          </div>
        </div>

        <section className="grid gap-8 md:grid-cols-2">
          {/* Free */}
          <article className="flex flex-col gap-10 rounded-3xl border border-card-border bg-card-bg p-10 sm:p-12">
            <div className="flex flex-col gap-3">
              <p className="text-base font-medium text-tertiary">
                Public Defender
              </p>
              <p className="font-baloo2 text-5xl font-bold text-primary sm:text-6xl">
                Free
              </p>
              <p className="min-h-5 text-sm text-tertiary">Always free</p>
            </div>

            <ul className="flex grow flex-col gap-4 border-t border-card-border pt-8">
              {freeFeatures.map((f) => (
                <li
                  key={f}
                  className="flex items-start gap-4 text-base text-secondary"
                >
                  <span className="text-tertiary">–</span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <button
              disabled
              className="w-full rounded-xl border border-card-border px-6 py-4 text-base font-medium text-tertiary"
            >
              Your current plan
            </button>
          </article>

          {/* Premium */}
          <article className="relative flex flex-col gap-10 overflow-hidden rounded-3xl border border-primary-color/30 bg-card-bg p-10 shadow-glow sm:p-12">
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.07]"
              style={{
                background:
                  "linear-gradient(135deg, var(--primary-color), var(--accent-color))",
              }}
            />

            <div className="relative flex flex-col gap-3">
              <p className="text-base font-medium text-primary-color">
                Retained Counsel
              </p>
              <p className="flex items-baseline gap-2 font-baloo2 text-5xl font-bold text-primary sm:text-6xl">
                ${price}
                <span className="text-lg font-normal text-tertiary">
                  / {period}
                </span>
              </p>
              <p className="min-h-5 text-sm text-tertiary">
                {monthlyEquivalent
                  ? `Works out to $${monthlyEquivalent}/month`
                  : "Billed monthly"}
              </p>
            </div>

            <ul className="relative flex grow flex-col gap-4 border-t border-primary-color/20 pt-8">
              {premiumFeatures.map((f) => (
                <li
                  key={f}
                  className="flex items-start gap-4 text-base text-primary"
                >
                  <span className="text-primary-color">✓</span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <div className="relative flex flex-col">
              <UpgradeButton billingPeriod={billingPeriod}>
                Hire your lawyer
              </UpgradeButton>
            </div>
          </article>
        </section>
      </div>
    </main>
  );
}
