import { useId } from "react"
import Link from "next/link"

import { SplashArt } from "@/components/motion"
import css from "@/components/tier-gap.module.css"
import TierLetter, { TIER_COLORS } from "@/components/tier-letter"
import { TIERS, type Tier } from "@/lib/tiers"
import { cn } from "@/lib/utils"

export interface Gap {
  id: string
  name: string
  slug: string
  soloq: Tier
  pro: Tier
  /** Share of pro games they were picked in the jungle or banned, in % */
  drafted: number
  /** Win rate in solo queue, in % */
  wins: number
}

/** How far down a strip each tier sits, in %: S near the top, D near the bottom. */
const level = (tier: Tier) => 20 + (TIERS.indexOf(tier) * 60) / (TIERS.length - 1)

/** From the pros' tier to solo queue's: the line falls when solo queue rates them lower and climbs when it rates them higher. */
function Slope({ from, to }: { from: Tier; to: Tier }) {
  const id = useId()
  const [a, b] = [level(from), level(to)]
  const line = `M0 ${a}C46 ${a} 54 ${b} 100 ${b}`
  return (
    <span className="relative h-full w-24 shrink-0 xl:w-28">
      <span className="absolute inset-x-7 inset-y-0">
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          <defs>
            {/* In the strip's own units: a box around the line would have no height if both tiers were the same. */}
            <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="0">
              <stop offset="0" className={TIER_COLORS[from]} stopColor="var(--t2)" />
              <stop offset="1" className={TIER_COLORS[to]} stopColor="var(--t2)" />
            </linearGradient>
          </defs>
          {TIERS.map((t) => (
            <path key={t} d={`M0 ${level(t)}H100`} vectorEffect="non-scaling-stroke" strokeDasharray="1 5" strokeLinecap="round" className="stroke-gray-300 dark:stroke-white/15" />
          ))}
          <path d={line} fill="none" stroke={`url(#${id})`} strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" className={css.line} />
        </svg>
      </span>
      {[
        { tier: from, side: "left-0" },
        { tier: to, side: "right-0" },
      ].map(({ tier, side }) => (
        <span key={side} className={cn("absolute flex w-5 -translate-y-1/2 justify-center", side)} style={{ top: `${level(tier)}%` }}>
          <TierLetter tier={tier} className="text-2xl leading-none" />
        </span>
      ))}
    </span>
  )
}

/** Who rates them, and the number behind it. */
function Side({ who, why, className }: { who: string; why: string; className?: string }) {
  return (
    <span className={cn("shrink-0 whitespace-nowrap text-sm font-medium leading-tight text-gray-900 dark:text-white", className)}>
      {who}
      <span className="mt-0.5 block text-xs font-normal text-gray-600 dark:text-white/75 lg:max-xl:hidden">{why}</span>
    </span>
  )
}

/** Champions one side rates higher, each a strip of its art with the drop or climb between the two tiers. */
export default function TierGap({ title, gaps }: { title: string; gaps: Gap[] }) {
  return (
    <div>
      <h3 className="text-lg">{title}</h3>
      <ul className="mt-4 space-y-3">
        {gaps.map((g) => (
          <li key={g.id}>
            <Link
              href={`/champions/${g.slug}`}
              className="group relative flex h-28 items-center overflow-hidden rounded-xl bg-white text-gray-900 ring-1 ring-inset ring-gray-200 transition-shadow duration-300 hover:ring-gray-400 dark:bg-[#0e1210] dark:text-white dark:ring-white/10 dark:hover:ring-white/45"
            >
              <span aria-hidden className="relative h-full w-[22%] shrink-0 [clip-path:polygon(0_0,100%_0,calc(100%-1.25rem)_100%,0_100%)]">
                <SplashArt id={g.id} sizes="560px" className="object-[50%_16%]" />
              </span>
              <span className="min-w-0 flex-1 truncate pl-3 font-display text-lg font-semibold leading-tight tracking-tight">{g.name}</span>
              <span className="flex h-full shrink-0 items-center gap-3 pr-4 xl:pr-5">
                <Side who="Pros" why={`${g.drafted.toFixed(0)}% of drafts`} className="text-right xl:w-[4.75rem]" />
                <Slope from={g.pro} to={g.soloq} />
                <Side who="Solo queue" why={`${g.wins.toFixed(1)}% wins`} className="w-[4.75rem]" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
