
import { CarFront, MapPin, ShieldCheck, Users } from 'lucide-react'

/**
 * A custom route illustration for the homepage hero.
 *
 * The SVG supplies the route itself, while the small floating cards
 * communicate the core CarPool benefits without relying on stock images.
 */
export default function HeroIllustration() {
  return (
    <div
      className="hero-visual relative mx-auto w-full max-w-[580px]"
      aria-label="Illustration of a shared journey connecting two destinations"
      role="img"
    >
      {/* Soft decorative circles behind the route illustration. */}
      <div className="hero-orbit hero-orbit-one" aria-hidden="true" />
      <div className="hero-orbit hero-orbit-two" aria-hidden="true" />

      <div className="relative overflow-hidden rounded-[2rem] border border-border/70 bg-surface/80 p-4 shadow-card backdrop-blur-sm sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Shared journeys
            </p>
            <p className="mt-1 text-lg font-bold text-foreground sm:text-xl">
              Better together.
            </p>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-success/20 bg-success/10 px-3 py-1.5 text-xs font-semibold text-success">
            <span className="size-2 rounded-full bg-success" />
            Connected
          </span>
        </div>

        {/* Route illustration: the dashed path connects the two destinations. */}
        <div className="relative mt-5 min-h-[300px] overflow-hidden rounded-3xl bg-primary/5 sm:min-h-[340px]">
          <svg
            viewBox="0 0 520 340"
            className="absolute inset-0 size-full"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="route-gradient" x1="80" y1="270" x2="430" y2="65">
                <stop stopColor="var(--primary)" />
                <stop offset="1" stopColor="var(--accent)" />
              </linearGradient>
            </defs>

            {/* Decorative road curves. */}
            <path
              d="M-20 260C80 190 115 325 215 245S345 100 540 145"
              stroke="var(--border)"
              strokeWidth="34"
              strokeLinecap="round"
              opacity=".55"
            />
            <path
              d="M-20 260C80 190 115 325 215 245S345 100 540 145"
              stroke="var(--surface)"
              strokeWidth="3"
              strokeDasharray="8 12"
              strokeLinecap="round"
            />

            {/* The highlighted route. */}
            <path
              d="M65 260C135 215 160 290 235 225S345 95 445 105"
              stroke="url(#route-gradient)"
              strokeWidth="5"
              strokeDasharray="10 12"
              strokeLinecap="round"
              className="hero-route-line"
            />

            <circle cx="65" cy="260" r="13" fill="var(--primary)" opacity=".15" />
            <circle cx="65" cy="260" r="6" fill="var(--primary)" />
            <circle cx="445" cy="105" r="13" fill="var(--accent)" opacity=".18" />
            <circle cx="445" cy="105" r="6" fill="var(--accent)" />

            {/* Small decorative location points. */}
            <circle cx="235" cy="225" r="5" fill="var(--primary)" opacity=".55" />
            <circle cx="345" cy="145" r="5" fill="var(--accent)" opacity=".65" />
          </svg>

          {/* Starting point. */}
          <div className="absolute bottom-[14%] left-[7%] flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 shadow-card">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <MapPin size={17} />
            </span>
            <span>
              <span className="block text-[10px] text-muted">Starting point</span>
              <span className="block text-xs font-bold text-foreground">Your location</span>
            </span>
          </div>

          {/* Destination. */}
          <div className="absolute right-[5%] top-[12%] flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 shadow-card">
            <span className="flex size-8 items-center justify-center rounded-lg bg-accent/15 text-accent">
              <MapPin size={17} />
            </span>
            <span>
              <span className="block text-[10px] text-muted">Destination</span>
              <span className="block text-xs font-bold text-foreground">Where you’re going</span>
            </span>
          </div>

          {/* Animated vehicle moving along the route. */}
          <div className="hero-car absolute left-[42%] top-[49%] z-10">
            <div className="flex size-14 items-center justify-center rounded-2xl border border-primary/20 bg-surface text-primary shadow-pop sm:size-16">
              <CarFront size={32} strokeWidth={1.8} />
            </div>
            <span className="absolute -right-1 -top-1 size-3 rounded-full border-2 border-surface bg-success" />
          </div>

          {/* Small route marker. */}
          <div className="absolute left-[47%] top-[13%] flex size-9 items-center justify-center rounded-full border border-accent/20 bg-accent/15 text-accent">
            <Users size={17} />
          </div>
        </div>

        {/* Benefit strip. */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 rounded-2xl bg-surface-muted/70 p-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Users size={18} />
            </span>
            <span className="text-xs font-semibold leading-snug text-foreground">
              Travel together
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-2xl bg-surface-muted/70 p-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
              <ShieldCheck size={18} />
            </span>
            <span className="text-xs font-semibold leading-snug text-foreground">
              Ride with confidence
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
