import React from 'react';
import { Check, Crown } from 'lucide-react';
import { StudentProfile } from '../../types/skillmesh';

interface MembershipPageProps {
  student: StudentProfile;
  onChangePlan: (plan: 'FREE' | 'PREMIUM') => void;
}

const COMPARISON_ROWS = [
  { feature: 'Student profile & skill inventory', free: 'Included', premium: 'Included' },
  {
    feature: 'Personalized skill recommendations (PPR)',
    free: 'Basic (Top 5)',
    premium: 'Advanced full-network + cross-domain analytics',
  },
  {
    feature: 'Career roadmap visualization',
    free: 'Core path',
    premium: 'Detailed multi-stage roadmaps',
  },
  { feature: 'Learning resources & external links', free: 'Included', premium: 'Included' },
  {
    feature: 'Hands-on practical learning & guided projects',
    free: 'Project ideas only',
    premium: 'Full guided project blueprints & labs',
  },
  {
    feature: 'Progress analytics',
    free: 'Basic tracking',
    premium: 'Advanced progress analytics',
  },
  {
    feature: 'Peer-to-peer marketplace & workshops',
    free: 'Standard access',
    premium: 'Priority access + premium workshops',
  },
];

export function MembershipPage({ student, onChangePlan }: MembershipPageProps) {
  const isPremium = student.membershipPlan === 'PREMIUM';

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#6D4AFF]">
              Membership Comparison · Simulated Subscription Status
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#1A1625]">
              Choose Your SKILLMESH Learning Plan
            </h2>
            <p className="mt-1 text-sm text-[#5E5676]">
              Upgrade or switch plans below to preview Premium capabilities. Subscription status is
              simulated locally until a real payment gateway is integrated.
            </p>
          </div>
          <div className="rounded-xl bg-[#F3EEFF] px-4 py-2 text-xs font-semibold text-[#4C1D95] shrink-0">
            Active Plan: <span className="font-mono">{student.membershipPlan}</span>
          </div>
        </div>
      </section>

      {/* Two Plans */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* FREE Plan */}
        <div
          className={`flex flex-col justify-between rounded-2xl border bg-white p-6 shadow-sm ${
            !isPremium ? 'border-[#6D4AFF]' : 'border-[#E6E1F2]'
          }`}
        >
          <div>
            <div className="text-xs font-semibold text-[#5E5676]">For Exploring Students</div>
            <h3 className="mt-1 font-display text-2xl font-bold text-[#1A1625]">FREE</h3>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="font-mono text-3xl font-bold text-[#1A1625]">$0</span>
              <span className="text-xs text-[#6B6482]">/ month</span>
            </div>

            <ul className="mt-5 space-y-2.5 border-t border-[#EFEBF7] pt-4 text-sm text-[#433C59]">
              {[
                'Student profile',
                'Basic skill recommendations',
                'Career roadmap',
                'Learning resources',
                'Basic progress tracking',
                'Marketplace access',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#059669]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            disabled={!isPremium}
            onClick={() => onChangePlan('FREE')}
            className={`mt-6 w-full rounded-xl py-2.5 text-sm font-semibold transition-colors ${
              !isPremium
                ? 'bg-[#F3F0FA] text-[#5E5676] cursor-default'
                : 'border border-[#DED8EC] bg-white text-[#1A1625] hover:bg-[#FAF9FD]'
            }`}
          >
            {!isPremium ? 'Current Active Plan' : 'Switch to Free Plan'}
          </button>
        </div>

        {/* PREMIUM Plan */}
        <div
          className={`flex flex-col justify-between rounded-2xl border bg-white p-6 shadow-sm ${
            isPremium ? 'border-[#6D4AFF] ring-2 ring-[#6D4AFF]/20' : 'border-[#DCD4F4]'
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#6D4AFF]">
                For Career-Ready Builders
              </span>
              <Crown className="h-5 w-5 text-[#6D4AFF]" />
            </div>
            <h3 className="mt-1 font-display text-2xl font-bold text-[#1A1625]">PREMIUM</h3>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="font-mono text-3xl font-bold text-[#1A1625]">$12</span>
              <span className="text-xs text-[#6B6482]">/ month (Simulated)</span>
            </div>

            <ul className="mt-5 space-y-2.5 border-t border-[#EFEBF7] pt-4 text-sm text-[#433C59]">
              {[
                'Advanced personalized recommendations',
                'Detailed career roadmaps',
                'Hands-on practical learning',
                'Guided projects',
                'Advanced progress analytics',
                'Premium workshops and learning sessions',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#6D4AFF]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            disabled={isPremium}
            onClick={() => onChangePlan('PREMIUM')}
            className={`mt-6 w-full rounded-xl py-2.5 text-sm font-semibold transition-colors ${
              isPremium
                ? 'bg-[#059669] text-white cursor-default'
                : 'bg-[#6D4AFF] text-white hover:bg-[#5B39E8]'
            }`}
          >
            {isPremium ? 'Premium Active (Simulated)' : 'Upgrade to Premium (Simulated)'}
          </button>
        </div>
      </section>

      {/* Feature Comparison Matrix */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm">
        <h3 className="font-display text-base font-bold text-[#1A1625]">
          Plan Feature Comparison
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#EFEBF7] text-xs font-semibold text-[#5E5676]">
                <th className="py-2.5 pr-4">Capability</th>
                <th className="py-2.5 pr-4">FREE Plan</th>
                <th className="py-2.5">PREMIUM Plan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F1FA] text-xs">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.feature}>
                  <td className="py-3 pr-4 font-semibold text-[#1A1625]">{row.feature}</td>
                  <td className="py-3 pr-4 text-[#5E5676]">{row.free}</td>
                  <td className="py-3 font-medium text-[#4C1D95]">{row.premium}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
