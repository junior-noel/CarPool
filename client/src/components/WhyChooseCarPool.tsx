
import {
  Coins,
  HeartHandshake,
  Leaf,
  Route,
} from 'lucide-react'

const benefits = [
  {
    title: 'Share travel costs',
    description:
      'Travel with others heading in the same direction and share the cost of the journey.',
    icon: Coins,
    color: 'primary',
  },
  {
    title: 'More journey options',
    description:
      'Explore available rides and find an option that fits your route and plans.',
    icon: Route,
    color: 'accent',
  },
  {
    title: 'Build connections',
    description:
      'Meet fellow travellers and make shared journeys more social and connected.',
    icon: HeartHandshake,
    color: 'success',
  },
  {
    title: 'A more sustainable choice',
    description:
      'Sharing vehicle journeys can help reduce the number of separate trips on the road.',
    icon: Leaf,
    color: 'primary',
  },
]

export default function WhyChooseCarPool() {
  return (
    <section className="relative overflow-hidden border-y border-border bg-surface-muted/50">
      {/* Soft decorative background accents. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-0 size-80 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-[1600px] px-4 py-20 sm:px-6 sm:py-24 lg:px-12">
        <div className="grid items-start gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div className="max-w-xl">
            <span className="badge">The CarPool difference</span>

            <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              More than a ride.
              <span className="block text-primary">
                It's a better way to travel.
              </span>
            </h2>

            <p className="mt-6 text-base leading-8 text-muted sm:text-lg">
              CarPool brings drivers and passengers together around a
              shared destination. Less travelling alone, more journeys
              shared with others.
            </p>

            <div className="mt-8 flex items-center gap-3 rounded-2xl border border-primary/15 bg-primary/5 p-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <HeartHandshake size={23} />
              </div>

              <p className="text-sm font-semibold leading-6 text-foreground">
                Every journey is an opportunity to connect.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon

              return (
                <article
                  key={benefit.title}
                  className="group rounded-3xl border border-border bg-surface p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-pop sm:p-7"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div
                    className={`flex size-13 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 ${
                      benefit.color === 'primary'
                        ? 'bg-primary/10 text-primary'
                        : benefit.color === 'accent'
                          ? 'bg-accent/15 text-accent'
                          : 'bg-success/10 text-success'
                    }`}
                  >
                    <Icon size={25} strokeWidth={1.8} />
                  </div>

                  <h3 className="mt-6 text-lg font-bold text-foreground">
                    {benefit.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-muted">
                    {benefit.description}
                  </p>
                </article>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
