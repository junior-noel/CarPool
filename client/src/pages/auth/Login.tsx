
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
        <span className="text-sm font-medium text-muted">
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
    <section className="mx-auto grid min-h-[calc(100dvh-9rem)] w-full max-w-6xl items-center gap-10 py-8 lg:grid-cols-[1fr_0.9fr] lg:gap-16 lg:py-12">

      {/* Desktop introduction */}
      <div className="hidden lg:block">
        <div className="mb-8 inline-flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-pop">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="size-7"
            >
              <path
                d="M5 15.5 6.6 9.8A2.5 2.5 0 0 1 9 8h6a2.5 2.5 0 0 1 2.4 1.8l1.6 5.7M4 15.5h16v3a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-3ZM7 15.5h.01M17 15.5h.01M7 8l1-2h8l1 2"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>

          <span className="text-2xl font-extrabold tracking-tight text-foreground">
            CarPool
          </span>
        </div>

        <p className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-primary">
          Your journey starts here
        </p>

        <h1 className="max-w-xl text-5xl font-extrabold leading-[1.12] tracking-tight text-foreground xl:text-6xl">
          Better trips happen <span className="text-primary">together.</span>
        </h1>

        <p className="mt-6 max-w-lg text-lg leading-8 text-muted">
          Get back on the road with CarPool. Sign in to connect with your
          ride-sharing community.
        </p>

        {/* Highlight some of the benefits of using the CarPool platform. */}
        <div className="mt-10 grid max-w-lg grid-cols-2 gap-3">
          <div className="rounded-2xl border border-border bg-surface p-4">
            <span className="mb-3 flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="size-5"
              >
                <path
                  d="M12 3 19 6v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
                <path
                  d="m9 12 2 2 4-4"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>

            <p className="font-bold text-foreground">Ride with confidence</p>
            <p className="mt-1 text-sm text-muted">
              A community built around shared journeys.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-4">
            <span className="mb-3 flex size-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="size-5"
              >
                <path
                  d="M4 16.5 8.5 12l3 3L20 6.5M14 6.5h6v6"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>

            <p className="font-bold text-foreground">Make every trip count</p>
            <p className="mt-1 text-sm text-muted">
              Share the journey and the cost.
            </p>
          </div>
        </div>
      </div>

      {/* Login form */}
      <div className="mx-auto w-full max-w-md">

        {/* Mobile branding: shown only when the desktop introduction is hidden. */}
        <div className="mb-8 text-center lg:hidden">
          <div className="mb-4 inline-flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-pop">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="size-8"
            >
              <path
                d="M5 15.5 6.6 9.8A2.5 2.5 0 0 1 9 8h6a2.5 2.5 0 0 1 2.4 1.8l1.6 5.7M4 15.5h16v3a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-3ZM7 15.5h.01M17 15.5h.01M7 8l1-2h8l1 2"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <p className="text-xl font-extrabold tracking-tight text-foreground">
            CarPool
          </p>
        </div>

        <div className="rounded-3xl border border-border bg-surface p-6 shadow-card sm:p-9">
          <div className="mb-8">
            <p className="mb-2 text-sm font-bold uppercase tracking-[0.14em] text-primary">
              Welcome back
            </p>

            <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
              Log in to CarPool
            </h2>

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
                  className="input min-h-12"
                  aria-invalid={Boolean(errorMessage)}
                  aria-describedby={
                    errorMessage ? 'login-error' : undefined
                  }
                />
              </div>

              {/* Password field with a visibility toggle. */}
              <div>
                <label
                  htmlFor="login-password"
                  className="mb-2 block text-sm font-semibold text-foreground"
                >
                  Password
                </label>

                <div className="relative">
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
                    className="input min-h-12 pr-20"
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
                    className="absolute inset-y-0 right-3 my-auto min-h-10 rounded-lg px-2 text-xs font-bold text-muted hover:text-foreground"
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                    aria-pressed={showPassword}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>

                {/* Give users a route to request a password-reset OTP. */}
                <div className="mt-2 flex justify-end">
                  <Link
                    to="/forgot-password"
                    className="text-sm font-semibold text-primary hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
              </div>
            </div>

            {/* Display authentication errors without removing the form. */}
            {errorMessage && (
              <div
                id="login-error"
                role="alert"
                aria-live="assertive"
                className="mt-5 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm leading-6 text-danger"
              >
                {errorMessage}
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
          </form>

          <p className="mt-6 text-center text-xs leading-5 text-muted">
            By continuing, you agree to use CarPool responsibly and respect
            everyone sharing the road.
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-muted">
          A smoother way to get where you are going.
        </p>
      </div>
    </section>
  )
}
