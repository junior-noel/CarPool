
import { CheckCircle2, MoveRight } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import HeroIllustration from '../components/home/HeroIllustration'
import HowItWorks from '../components/HowItWorks'
import WhyChooseCarPool from '../components/WhyChooseCarPool'
import RideSearchForm from '../components/RideSearchForm'
import RideSearchSummary from '../components/rides/RideSearchSummary'
import {
  hasRideSearch,
  parseRideSearchParams,
} from '../utils/rideSearchParams'

const highlights = [
  'Find journeys that match your plans',
  'Share travel costs with fellow passengers',
  'Connect with people heading your way',
]

export default function Home() {
  const [searchParams] = useSearchParams()
  const showResults = hasRideSearch(parseRideSearchParams(searchParams))
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null)
  const revealRequested = useRef(false)

  // A submit only flags the request; the effect below runs once the URL change
  // has rendered, so the results section is guaranteed to exist.
  function revealResults() {
    revealRequested.current = true
  }

  useEffect(() => {
    if (!revealRequested.current || !showResults) return
    revealRequested.current = false

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    document.getElementById('ride-results')?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    })
    resultsHeadingRef.current?.focus({ preventScroll: true })
  }, [searchParams, showResults])

  return (
    <div className="ambient-background overflow-hidden">
      <section className="relative mx-auto grid min-h-[calc(100svh-5rem)] max-w-[1600px] items-center gap-9 px-4 py-9 sm:gap-10 sm:px-6 sm:py-12 lg:grid-cols-2 lg:gap-8 lg:px-12 lg:py-10">
        {/* Decorative background glow; hidden from assistive technology. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-40 top-10 size-80 rounded-full bg-primary/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 bottom-0 size-96 rounded-full bg-accent/10 blur-3xl"
        />

        <div className="relative z-10 mx-auto w-full max-w-2xl animate-fade-up">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-2 text-xs font-bold text-primary sm:mb-6 sm:text-sm">
            <span className="size-2 rounded-full bg-primary" />
            A smarter way to share your journey
          </div>

         
{/* Main headline with a two-line layout and gradient underline. */}
<h1 className="text-4xl font-extrabold leading-[1.12] tracking-[-0.045em] text-foreground sm:text-5xl md:text-6xl lg:text-[4rem] xl:text-[4.25rem]">
  <span className="block whitespace-nowrap">Your journey is</span>

  <span className="relative inline-block">
    <span className="text-primary">better</span>
    <span className="text-accent"> together</span>

    {/* Decorative underline blends the brand's primary and accent colours. */}
    <svg
      aria-hidden="true"
      viewBox="0 0 250 12"
      className="absolute -bottom-3 left-0 w-full"
      fill="none"
    >
      <defs>
        <linearGradient
          id="headline-underline-gradient"
          x1="0"
          y1="0"
          x2="250"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="var(--primary)" />
          <stop offset="55%" stopColor="var(--accent)" />
          <stop offset="100%" stopColor="var(--accent)" />
        </linearGradient>
      </defs>

      <path
        d="M3 8C61 1 173 1 247 7"
        stroke="url(#headline-underline-gradient)"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  </span>
</h1>


          <p className="mt-6 max-w-xl text-base leading-7 text-muted sm:mt-7 sm:text-lg sm:leading-8">
            Find people heading your way, share the ride, and make every trip
            more connected. With CarPool, getting there can be better together.
          </p>

          <RideSearchForm onSearch={revealResults} />

          <div className="mt-4">
            <Link
              to="/register"
              className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline"
            >
              Offering a ride? Become a driver
              <MoveRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>
          </div>

          <ul className="mt-7 grid gap-2.5 sm:grid-cols-2 sm:gap-3">
            {highlights.map((highlight) => (
              <li
                key={highlight}
                className="flex items-start gap-2.5 text-sm leading-6 text-muted"
              >
                <CheckCircle2
                  size={18}
                  className="mt-0.5 shrink-0 text-success"
                  aria-hidden="true"
                />
                {highlight}
              </li>
            ))}
          </ul>

        </div>

        <div className="relative z-10 w-full animate-fade-up [animation-delay:180ms]">
          <HeroIllustration />
        </div>
      </section>

      {showResults && <RideSearchSummary ref={resultsHeadingRef} />}

        <HowItWorks />
        <WhyChooseCarPool />

    </div>
  )
}
