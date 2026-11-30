import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

import { useAuth } from '../../hooks/useAuth'
import { login } from '../../services/auth.service'

/**
 * Converts backend and network errors into messages that users
 * can understand without exposing unnecessary technical details.
 */
function getLoginError(error: unknown): string {
  if (axios.isAxiosError<{ message?: string | string[] }>(error)) {
    const status = error.response?.status
    const responseMessage = error.response?.data?.message

    // The backend may return either a single message or an array of messages.
    const message = Array.isArray(responseMessage)
      ? responseMessage[0]
      : responseMessage

    // A user must verify their email before they can access their account.
    if (
      status === 403 ||
      message?.toLowerCase().includes('verify your email')
    ) {
      return 'Your email address has not been verified yet. Please verify your email before logging in.'
    }

    // A 401 response means the supplied login credentials were rejected.
    if (status === 401) {
      return 'The email or password you entered is incorrect. Please try again.'
    }

    // When there is no response, the request probably failed before reaching the backend.
    if (!error.response) {
      return 'We could not reach the server. Check your internet connection and try again.'
    }
  }

  // Provide a fallback message for unexpected errors.
  return 'Something went wrong while logging you in. Please try again.'
}

/**
 * CarPool logo mark (location pin with two shared-ride dots).
 * Purely presentational. The tile and cut-out colours are passed in so
 * the same mark works on both the brand panel and the form side.
 */
function BrandMark({
  tile,
  cutout,
  className,
}: {
  tile: string
  cutout: string
  className?: string
}) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-2xl ${tile} ${className ?? ''}`}
    >
      <svg aria-hidden="true" viewBox="0 0 64 64" className="size-[72%]">
        <path
          d="M32 54C32 54 17 41.5 17 28a15 15 0 1 1 30 0C47 41.5 32 54 32 54Z"
          fill="currentColor"
        />
        <circle cx="27.5" cy="27" r="6" className={cutout} />
        <circle cx="36.5" cy="27" r="6" className="fill-accent" />
      </svg>
    </span>
  )
}

export default function Login() {
  const navigate = useNavigate()

  // Access the authentication context to check the current session
  // and load the logged-in user's profile after successful authentication.
  const { refreshProfile, isAuthenticated, isLoading } = useAuth()

  // Store the credentials entered by the user.
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // Control password visibility without changing the stored password.
  const [showPassword, setShowPassword] = useState(false)

  // Track the submission process to prevent repeated login requests.
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Store any authentication or profile-loading error for display.
  const [errorMessage, setErrorMessage] = useState('')

  /**
   * Redirect users who already have an authenticated session.
   * This prevents authenticated users from unnecessarily accessing
   * the login page again.
   */
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate('/', { replace: true })
    }
  }, [isAuthenticated, isLoading, navigate])

  /**
   * Wait until the application finishes checking the user's session.
   * Displaying the login form before this check completes could briefly
   * show the form to someone who is already authenticated.
   */
  if (isLoading) {
    return (
      <div
        className="flex min-h-[calc(100dvh-9rem)] items-center justify-center"
        role="status"
      >
        <span className="inline-flex items-center gap-3 text-sm font-medium text-muted">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-5 animate-spin text-primary"
            fill="none"
          >
            <circle
              cx="12"
              cy="12"
              r="9"
              stroke="currentColor"
              strokeOpacity=".25"
              strokeWidth="3"
            />
            <path
              d="M21 12a9 9 0 0 0-9-9"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
          Checking your session…
        </span>
      </div>
    )
  }

  // The redirect effect handles authenticated users, so there is no need
  // to render the login form while navigation is taking place.
  if (isAuthenticated) return null

  /**
   * Handles login form submission.
   *
   * The process has two stages:
   * 1. Authenticate the user with the backend and obtain a session token.
   * 2. Load the user's profile into the authentication context.
   *
   * The user is redirected only after both stages succeed.
   */
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    // Prevent the browser from reloading the page when the form is submitted.
    event.preventDefault()

    // Ignore additional submissions while a login request is already running.
    if (isSubmitting) return

    setErrorMessage('')
    setIsSubmitting(true)

    try {
      // Send the user's credentials to the backend for authentication.
      // The login service stores the returned access token.
      await login({
        email: email.trim(),
        password,
      })

      try {
        // Retrieve the authenticated user's profile and update the
        // authentication context so protected parts of the application
        // can access the current user's information.
        await refreshProfile()
      } catch {
        // Authentication succeeded, but the application could not
        // retrieve the user's profile. Keep the user on this page
        // and explain that the account could not be fully loaded.
        setErrorMessage(
          'Your credentials were accepted, but we could not load your account. Please try again.',
        )
        return
      }

      // Redirect the authenticated user to the application home page.
      // replace prevents returning to the login page using browser history.
      navigate('/', { replace: true })
    } catch (error) {
      // Convert backend and network errors into user-friendly messages.
      setErrorMessage(getLoginError(error))
    } finally {
      // Always re-enable the form after the request finishes,
      // regardless of whether authentication succeeds or fails.
      setIsSubmitting(false)
    }
  }

  return (
    <section className="mx-auto flex min-h-[calc(100dvh-9rem)] w-full max-w-5xl items-center px-4 py-6 lg:py-10">
      <div className="animate-fade-up grid w-full overflow-hidden rounded-3xl border border-border bg-surface shadow-card lg:grid-cols-[1.05fr_1fr]">

        {/* ---------- Brand panel (desktop only) ---------- */}
        <aside
          aria-hidden="true"
          className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex xl:p-12"
        >
          {/* Decorative rings */}
          <span className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full border border-primary-foreground/15" />
          <span className="pointer-events-none absolute -right-10 -top-10 size-44 rounded-full border border-primary-foreground/15" />
          <span className="pointer-events-none absolute -bottom-28 -left-20 size-80 rounded-full border border-primary-foreground/10" />

          <div className="relative flex items-center gap-3">
            <BrandMark
              tile="bg-primary-foreground text-primary"
              cutout="fill-primary-foreground"
              className="size-11"
            />
            <span className="text-2xl font-extrabold tracking-tight">
              CarPool
            </span>
          </div>

          <div className="relative my-10">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] opacity-80">
              Your journey starts here
            </p>

            <p className="max-w-sm text-4xl font-extrabold leading-[1.1] tracking-tight xl:text-5xl">
              Better trips happen together.
            </p>

            <p className="mt-5 max-w-sm text-base leading-7 opacity-80">
              Get back on the road with CarPool. Sign in to connect with your
              ride-sharing community.
            </p>

            {/* Route illustration */}
            <svg
              viewBox="0 0 400 190"
              fill="none"
              className="mt-8 w-full max-w-sm"
            >
              <path
                d="M30 150C110 150 110 50 190 50S290 140 365 40"
                stroke="currentColor"
                strokeOpacity=".55"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="2 10"
              />
              <circle cx="30" cy="150" r="9" fill="currentColor" />
              <circle
                cx="30"
                cy="150"
                r="18"
                stroke="currentColor"
                strokeOpacity=".3"
                strokeWidth="2"
              />
              <circle cx="190" cy="50" r="6" fill="currentColor" opacity=".6" />
              <circle cx="365" cy="40" r="9" className="fill-accent" />
              <circle
                cx="365"
                cy="40"
                r="18"
                className="stroke-accent"
                strokeOpacity=".5"
                strokeWidth="2"
              />
            </svg>
          </div>

          <ul className="relative grid gap-3 sm:grid-cols-2">
            <li className="rounded-2xl bg-primary-foreground/10 p-4">
              <p className="text-sm font-bold">Ride with confidence</p>
              <p className="mt-1 text-xs leading-5 opacity-80">
                A community built around shared journeys.
              </p>
            </li>
            <li className="rounded-2xl bg-primary-foreground/10 p-4">
              <p className="text-sm font-bold">Make every trip count</p>
              <p className="mt-1 text-xs leading-5 opacity-80">
                Share the journey and the cost.
              </p>
            </li>
          </ul>
        </aside>

        {/* ---------- Form side ---------- */}
        <div className="flex flex-col justify-center p-6 sm:p-10 xl:p-14">

          {/* Mobile branding: shown only when the brand panel is hidden. */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <BrandMark
              tile="bg-primary text-primary-foreground"
              cutout="fill-primary"
              className="size-11"
            />
            <span className="text-xl font-extrabold tracking-tight text-foreground">
              CarPool
            </span>
          </div>

          <div className="mb-8">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-primary">
              Welcome back
            </p>

            <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
              Log in to CarPool
            </h1>

            <p className="mt-2 text-sm leading-6 text-muted">
              Enter your account details to continue your journey.
            </p>
          </div>

          <form onSubmit={handleSubmit} aria-busy={isSubmitting}>
            <div className="space-y-5">

              {/* Email field */}
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-2 block text-sm font-semibold text-foreground"
                >
                  Email address
                </label>

                <div className="relative">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted"
                  >
                    <rect
                      x="3"
                      y="5"
                      width="18"
                      height="14"
                      rx="3"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    />
                    <path
                      d="m4 8 8 5.5L20 8"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>

                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    className="input min-h-12 pl-11"
                    aria-invalid={Boolean(errorMessage)}
                    aria-describedby={
                      errorMessage ? 'login-error' : undefined
                    }
                  />
                </div>
              </div>

              {/* Password field with a visibility toggle. */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-semibold text-foreground"
                  >
                    Password
                  </label>

                  {/* Give users a route to request a password-reset OTP. */}
                  <Link
                    to="/forgot-password"
                    className="rounded text-sm font-semibold text-primary hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="relative">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted"
                  >
                    <rect
                      x="4.5"
                      y="10.5"
                      width="15"
                      height="10"
                      rx="3"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    />
                    <path
                      d="M8 10.5V8a4 4 0 0 1 8 0v2.5"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                    />
                  </svg>

                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    minLength={6}
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    className="input min-h-12 pl-11 pr-12"
                    aria-invalid={Boolean(errorMessage)}
                    aria-describedby={
                      errorMessage ? 'login-error' : undefined
                    }
                  />

                  {/* Allow users to check their password without re-entering it. */}
                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((visible) => !visible)
                    }
                    className="absolute right-1.5 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                  >
                    {showPassword ? (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        className="size-5"
                      >
                        <path
                          d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinejoin="round"
                        />
                        <circle
                          cx="12"
                          cy="12"
                          r="2.8"
                          stroke="currentColor"
                          strokeWidth="1.7"
                        />
                      </svg>
                    ) : (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        className="size-5"
                      >
                        <path
                          d="M4 4l16 16M10.6 6.2A9.6 9.6 0 0 1 12 6c5.5 0 9 6 9 6a15 15 0 0 1-3 3.7M6.4 7.8A15 15 0 0 0 3 12s3.5 6 9 6c1.4 0 2.7-.4 3.8-.9"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Display authentication errors without removing the form. */}
            {errorMessage && (
              <div
                id="login-error"
                role="alert"
                aria-live="assertive"
                className="mt-5 flex items-start gap-3 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm leading-6 text-danger"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="mt-0.5 size-5 shrink-0"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="9"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="M12 7.5v5.5M12 16.2h.01"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                  />
                </svg>
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Disable the button during submission to prevent duplicate requests. */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary mt-7 min-h-12 w-full text-sm shadow-pop disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  {/* Animated indicator communicates that authentication is in progress. */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="size-4 animate-spin"
                    fill="none"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      stroke="currentColor"
                      strokeOpacity=".25"
                      strokeWidth="3"
                    />
                    <path
                      d="M21 12a9 9 0 0 0-9-9"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>

                  Signing you in…
                </>
              ) : (
                <>
                  Log in

                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="size-4"
                  >
                    <path
                      d="M5 12h14m-6-6 6 6-6 6"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </>
              )}
            </button>
            <p className="mt-6 text-center text-sm text-muted">
  New to CarPool?{' '}
  <Link
    to="/register"
    className="rounded font-semibold text-primary hover:underline"
  >
    Create an account
  </Link>
</p>
          </form>

          <p className="mt-8 text-center text-xs leading-5 text-muted">
            By continuing, you agree to use CarPool responsibly and respect
            everyone sharing the road.
          </p>
        </div>
      </div>
    </section>
  )
}