
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  Search,
} from 'lucide-react'

const steps = [
  {
    number: '01',
    title: 'Find your ride',
    description:
      'Enter where you are going and explore rides that match your travel plans.',
    icon: Search,
    accent: 'primary',
  },
  {
    number: '02',
    title: 'Request to join',
    description:
      'Choose a suitable ride and send the driver a booking request.',
    icon: ClipboardCheck,
    accent: 'accent',
  },
  {
    number: '03',
    title: 'Enjoy the journey',
    description:
      'Once your request is approved, get ready to travel together.',
    icon: MapPin,
    accent: 'success',
  },
]

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative mx-auto max-w-[1600px] px-4 py-20 sm:px-6 sm:py-24 lg:px-12"
    >
      <div className="mx-auto max-w-3xl text-center">
        <span className="badge">Simple by design</span>

        <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          Your next journey,
          <span className="text-primary"> made simple.</span>
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
          Getting where you need to go doesn't have to be complicated.
          Find a ride, connect with a driver and share the journey.
        </p>
      </div>

      <div className="relative mx-auto mt-14 grid max-w-6xl gap-6 md:grid-cols-3 md:gap-5">
        {/* The connecting line is decorative and appears only on desktop. */}
        <div
          aria-hidden="true"
          className="absolute left-[17%] right-[17%] top-[54px] hidden border-t-2 border-dashed border-primary/20 md:block"
        />

        {steps.map((step, index) => {
          const Icon = step.icon

          return (
            <article
              key={step.number}
              className="group relative rounded-3xl border border-border bg-surface p-7 shadow-card transition-all duration-300 hover:-translate-y-2 hover:border-primary/40 hover:shadow-pop sm:p-8"
              style={{ animationDelay: `${index * 120}ms` }}
            >
              <div className="relative z-10 flex items-center justify-between">
                <div
                  className={`flex size-16 items-center justify-center rounded-2xl ${
                    step.accent === 'primary'
                      ? 'bg-primary/10 text-primary'
                      : step.accent === 'accent'
                        ? 'bg-accent/15 text-accent'
                        : 'bg-success/10 text-success'
                  } transition-transform duration-300 group-hover:scale-110`}
                >
                  <Icon size={29} strokeWidth={1.8} />
                </div>

                <span className="text-3xl font-extrabold tracking-tight text-border">
                  {step.number}
                </span>
              </div>

              <h3 className="mt-7 text-xl font-bold text-foreground">
                {step.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-muted sm:text-base">
                {step.description}
              </p>

              {index < steps.length - 1 && (
                <div className="mt-7 hidden items-center gap-2 text-xs font-semibold text-primary md:flex">
                  <span>Next step</span>
                  <ArrowRight size={15} />
                </div>
              )}

              {index === steps.length - 1 && (
                <div className="mt-7 flex items-center gap-2 text-xs font-semibold text-success">
                  <CheckCircle2 size={15} />
                  <span>Ready for the journey</span>
                </div>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}
