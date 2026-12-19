
import {
  CheckCircle2,
  MoveRight,
  ShieldCheck,
  Users,
  MapPin,
} from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import HowItWorks from '../components/HowItWorks'
import WhyChooseCarPool from '../components/WhyChooseCarPool'
import RideSearchForm from '../components/RideSearchForm'
import RideSearchSummary from '../components/rides/RideSearchSummary'
import {
  hasRideSearch,
  parseRideSearchParams,
} from '../utils/rideSearchParams'

const highlights = [
  {
    icon: Users,
    title: 'Connect',
    description: 'Meet fellow travellers.',
  },
  {
    icon: ShieldCheck,
    title: 'Travel confidently',
    description: 'Plan your journey with confidence.',
  },
  {
    icon: MapPin,
    title: 'Find your route',
    description: 'Explore matching journeys.',
  },
]

export default function Home() {
  const [searchParams] = useSearchParams()

  const showResults = hasRideSearch(parseRideSearchParams(searchParams))
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null)
  const revealRequested = useRef(false)

  // Wait for the URL to update and the results summary to render
  // before scrolling the visitor to the search results.
  function revealResults() {
    revealRequested.current = true
  }

  useEffect(() => {
    if (!revealRequested.current || !showResults) return

    revealRequested.current = false

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    document.getElementById('ride-results')?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    })

    resultsHeadingRef.current?.focus({ preventScroll: true })
  }, [searchParams, showResults])

  return (
    <main className="ambient-background overflow-hidden">

      {/* HERO SECTION */}
      <section
        className="relative isolate overflow-hidden bg-neutral-950 bg-cover bg-center bg-no-repeat bg-fixed"
        style={{ backgroundImage: "url('/images/highway.jpg')" }}
      >

        {/* Dark overlays maintain readable text on the image. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-neutral-950 via-neutral-950/85 to-neutral-950/45"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-neutral-950 via-transparent to-neutral-950/30"
        />

        {/* Ambient brand lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-40 top-20 -z-10 size-96 rounded-full bg-primary/15 blur-[120px]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 bottom-0 -z-10 size-96 rounded-full bg-accent/10 blur-[120px]"
        />

        <div className="relative mx-auto grid w-full max-w-[1600px] grid-cols-1 items-start gap-y-8 px-4 py-10 sm:gap-y-10 sm:px-6 sm:py-14 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[1.05fr_0.95fr] lg:gap-x-14 lg:gap-y-8 lg:px-12 lg:py-14">

          {/* 1. INTRODUCTION */}
          <div className="w-full max-w-2xl animate-fade-up lg:col-start-1 lg:row-start-1">

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white/90 backdrop-blur-md sm:mb-6 sm:text-sm">
              <span className="size-2 rounded-full bg-primary" />
              Discover a better way to travel
            </div>

            <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.12] tracking-[-0.045em] text-white sm:text-5xl md:text-6xl xl:text-[4.25rem]">
              Every journey
              <span className="block">
                is better{' '}
                <span className="text-primary">together.</span>
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-white/75 sm:mt-6 sm:text-base sm:leading-8 lg:text-lg">
              Discover people travelling your way, share the journey,
              and make every trip more connected. Your next journey
              starts with RideLink.
            </p>
          </div>

          {/* 2. SEARCH FORM
              Its top edge now aligns with the introduction badge.
              On mobile, it remains directly below the introduction. */}
          <div className="w-full animate-fade-up [animation-delay:100ms] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:justify-self-end lg:pl-2">

            <div className="mx-auto w-full max-w-xl rounded-3xl border border-white/20 bg-background/95 p-4 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-6 lg:p-7">

              <div className="mb-5 sm:mb-6">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
                  <MapPin size={14} aria-hidden="true" />
                  FIND YOUR NEXT JOURNEY
                </div>

                <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl lg:text-3xl">
                  Where are you going?
                </h2>

                <p className="mt-2 text-sm leading-6 text-muted">
                  Search available rides and find a journey that works
                  for you.
                </p>
              </div>

              <RideSearchForm onSearch={revealResults} />

              {showResults && (
                <div className="mt-5 border-t border-border pt-5">
                  <RideSearchSummary ref={resultsHeadingRef} />
                </div>
              )}

              <div className="mt-5 flex items-start gap-2.5 border-t border-border pt-4">
                <CheckCircle2
                  size={17}
                  className="mt-0.5 shrink-0 text-success"
                  aria-hidden="true"
                />

                <p className="text-xs leading-5 text-muted">
                  Find available journeys, compare your options, and
                  plan your next trip with ease.
                </p>
              </div>
            </div>

            <p className="mt-3 text-center text-xs text-white/60">
              Every journey, better together.
            </p>
          </div>

          {/* 3. DRIVER CALL TO ACTION */}
          <div className="lg:col-start-1 lg:row-start-2">
            <Link
              to="/register"
              className="group inline-flex min-h-12 items-center gap-3 rounded-xl bg-white px-6 py-3 text-sm font-bold text-neutral-950 shadow-xl transition-all duration-200 hover:-translate-y-1 hover:bg-primary hover:text-white"
            >
              Become a driver
              <MoveRight
                size={18}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>
          </div>

          {/* 4. FULL-WIDTH BENEFITS */}
          <div className="border-t border-white/15 pt-6 lg:col-span-2 lg:col-start-1 lg:row-start-3 lg:pt-8">

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-6 lg:gap-10">

              {highlights.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="flex items-center gap-4"
                >
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-primary backdrop-blur-sm sm:size-12">
                    <Icon size={21} aria-hidden="true" />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold leading-6 text-white sm:text-base">
                      {title}
                    </h3>

                    <p className="mt-0.5 text-xs leading-5 text-white/65 sm:text-sm">
                      {description}
                    </p>
                  </div>
                </div>
              ))}

            </div>
          </div>

        </div>
      </section>

      {/* EXISTING HOMEPAGE SECTIONS */}
      <HowItWorks />
      <WhyChooseCarPool />

    </main>
  )
}
