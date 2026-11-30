import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

import { signup } from '../../services/auth.service'

// Extract a useful error message from the backend response.
// This keeps backend errors readable instead of displaying a generic failure.
const getSignupError = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const backendMessage = error.response?.data?.message

    if (Array.isArray(backendMessage)) {
      return backendMessage.join(', ')
    }

    if (typeof backendMessage === 'string') {
      return backendMessage
    }

    if (!error.response) {
      return 'Unable to connect to the server. Please check your internet connection.'
    }
  }

  return 'Something went wrong while creating your account. Please try again.'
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

/** Eye icon used by the password visibility toggles (presentational only). */
function EyeIcon({ open }: { open: boolean }) {
  return open ? (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
      <path
        d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.8" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
      <path
        d="M4 4l16 16M10.6 6.2A9.6 9.6 0 0 1 12 6c5.5 0 9 6 9 6a15 15 0 0 1-3 3.7M6.4 7.8A15 15 0 0 0 3 12s3.5 6 9 6c1.4 0 2.7-.4 3.8-.9"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function Register() {
  const navigate = useNavigate()

  // Store each form field separately so every input remains controlled by React.
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  // Controls whether password characters are visible to the user.
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // These states provide feedback while the request is being processed.
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    // Prevent the browser from reloading the page when the form is submitted.
    event.preventDefault()

    setErrorMessage('')

    // Normalize fields that should not contain accidental spaces.
    // Email is converted to lowercase to avoid case-related inconsistencies.
    const cleanedFirstName = firstName.trim()
    const cleanedLastName = lastName.trim()
    const cleanedEmail = email.trim().toLowerCase()
    const cleanedPhoneNumber = phoneNumber.trim()

    // Check required fields before making an API request.
    if (
      !cleanedFirstName ||
      !cleanedLastName ||
      !cleanedEmail ||
      !cleanedPhoneNumber ||
      !password ||
      !confirmPassword
    ) {
      setErrorMessage('Please complete all fields before continuing.')
      return
    }

    // Ensure the user enters the same password in both password fields.
    if (password !== confirmPassword) {
      setErrorMessage('Your passwords do not match.')
      return
    }

    // Apply the same password requirements used by the registration form.
    // These checks improve the user experience; the backend must still
    // enforce its own password policy.
    const passwordIsValid =
      password.length >= 8 &&
      password.length <= 128 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /[0-9]/.test(password) &&
      /[^A-Za-z0-9]/.test(password)

    if (!passwordIsValid) {
      setErrorMessage(
        'Password must contain 8–128 characters, including uppercase and lowercase letters, a number, and a special character.',
      )
      return
    }

    try {
      // Disable the submit button while the registration request is running.
      // This prevents accidental multiple submissions.
      setIsSubmitting(true)

      // Send the user's registration details to the backend.
      // The signup service handles the POST request to /auth/signup.
      const response = await signup({
        firstName: cleanedFirstName,
        lastName: cleanedLastName,
        email: cleanedEmail,
        phoneNumber: cleanedPhoneNumber,
        password,
      })

      // Registration does not automatically log the user in.
      // The backend sends an email verification OTP to the supplied address.
      // Pass the registered email to the verification page through router state.
      navigate('/verify-email', {
        state: {
          email: response.user.email,
        },
      })
    } catch (error: unknown) {
      // Display the backend's message when available, such as an existing
      // email address or phone number. Otherwise show a connection error.
      setErrorMessage(getSignupError(error))
    } finally {
      // Re-enable the form whether the request succeeds or fails.
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen max-w-5xl items-center px-4 py-8 sm:px-6">
        <div className="animate-fade-up grid w-full overflow-hidden rounded-3xl border border-border bg-surface shadow-card lg:grid-cols-[0.9fr_1.1fr]">

          {/* ---------- Brand panel (desktop only) ---------- */}
          <aside className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex xl:p-12">
            {/* Decorative rings */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full border border-primary-foreground/15"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 size-44 rounded-full border border-primary-foreground/15"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-28 -left-20 size-80 rounded-full border border-primary-foreground/10"
            />

            <Link
              to="/"
              className="relative inline-flex w-fit items-center gap-3 rounded-xl"
            >
              <BrandMark
                tile="bg-primary-foreground text-primary"
                cutout="fill-primary-foreground"
                className="size-11"
              />
              <span className="text-2xl font-extrabold tracking-tight">
                CarPool
              </span>
            </Link>

            <div className="relative my-10">
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] opacity-80">
                Your journey starts here
              </p>

              <p className="max-w-xs text-4xl font-extrabold leading-[1.1] tracking-tight xl:text-5xl">
                Share rides.
                <br />
                Connect with people.
                <br />
                Travel smarter.
              </p>

              <p className="mt-5 max-w-sm text-base leading-7 opacity-80">
                Create your CarPool account and make travelling easier by
                connecting with drivers and passengers heading in the same
                direction.
              </p>

              {/* Route illustration */}
              <svg
                aria-hidden="true"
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
                <circle
                  cx="190"
                  cy="50"
                  r="6"
                  fill="currentColor"
                  opacity=".6"
                />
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
                <p className="text-sm font-bold">Save more</p>
                <p className="mt-1 text-xs leading-5 opacity-80">
                  Share travel costs with people going your way.
                </p>
              </li>
              <li className="rounded-2xl bg-primary-foreground/10 p-4">
                <p className="text-sm font-bold">Travel together</p>
                <p className="mt-1 text-xs leading-5 opacity-80">
                  Discover convenient rides and new connections.
                </p>
              </li>
            </ul>
          </aside>

          {/* ---------- Registration form ---------- */}
          <div className="flex flex-col justify-center p-6 sm:p-10 xl:p-12">

            {/* Mobile brand header; the desktop version appears in the brand panel. */}
            <Link
              to="/"
              className="mb-8 inline-flex w-fit items-center gap-3 rounded-xl lg:hidden"
            >
              <BrandMark
                tile="bg-primary text-primary-foreground"
                cutout="fill-primary"
                className="size-11"
              />
              <span className="text-xl font-extrabold tracking-tight text-foreground">
                CarPool
              </span>
            </Link>

            <div className="mb-8">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-primary">
                Get started
              </p>

              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                Create your account
              </h1>

              {/* <p className="mt-2 text-sm leading-6 text-muted">
                Enter your details to get started with CarPool.
              </p> */}
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
              aria-busy={isSubmitting}
            >
              {/* First and last name are arranged side by side on wider screens. */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="firstName"
                    className="mb-2 block text-sm font-semibold text-foreground"
                  >
                    First name
                  </label>
                  <input
                    id="firstName"
                    type="text"
                    autoComplete="given-name"
                    placeholder="Enter first name"
                    value={firstName}
                    onChange={(event) => setFirstName(event.target.value)}
                    className="input min-h-12 w-full"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="lastName"
                    className="mb-2 block text-sm font-semibold text-foreground"
                  >
                    Last name
                  </label>
                  <input
                    id="lastName"
                    type="text"
                    autoComplete="family-name"
                    placeholder="Enter last name"
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                    className="input min-h-12 w-full"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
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
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="input min-h-12 w-full pl-11"
                    required
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label
                  htmlFor="phoneNumber"
                  className="mb-2 block text-sm font-semibold text-foreground"
                >
                  Phone number
                </label>

                <div className="relative">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted"
                  >
                    <path
                      d="M6.5 3.5h3l1.5 4-2 1.3a11 11 0 0 0 5.2 5.2l1.3-2 4 1.5v3a2 2 0 0 1-2.1 2A15.5 15.5 0 0 1 4.5 5.6a2 2 0 0 1 2-2.1Z"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinejoin="round"
                    />
                  </svg>

                  <input
                    id="phoneNumber"
                    type="tel"
                    autoComplete="tel"
                    placeholder="Enter phone number"
                    value={phoneNumber}
                    onChange={(event) => setPhoneNumber(event.target.value)}
                    className="input min-h-12 w-full pl-11"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-foreground"
                >
                  Password
                </label>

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
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Create a strong password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="input min-h-12 w-full pl-11 pr-12"
                    minLength={8}
                    maxLength={128}
                    aria-describedby="password-hint"
                    required
                  />

                  {/* Toggle password visibility without changing the field value. */}
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute right-1.5 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                  >
                    <EyeIcon open={showPassword} />
                  </button>
                </div>

                <p
                  id="password-hint"
                  className="mt-2 text-xs leading-5 text-muted"
                >
                  {/* Use 8–128 characters with uppercase and lowercase letters,
                  a number, and a special character. */}
                </p>
              </div>

              {/* Confirm password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-semibold text-foreground"
                >
                  Confirm password
                </label>

                <div className="relative">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted"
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

                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    className="input min-h-12 w-full pl-11 pr-12"
                    required
                  />

                  {/* Give the user an independent visibility control for confirmation. */}
                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((current) => !current)
                    }
                    className="absolute right-1.5 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
                    aria-label={
                      showConfirmPassword
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                  >
                    <EyeIcon open={showConfirmPassword} />
                  </button>
                </div>
              </div>

              {/* Keep validation and server errors close to the form submission action. */}
              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm leading-6 text-danger"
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

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary min-h-12 w-full text-sm shadow-pop disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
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
                    Creating account...
                  </>
                ) : (
                  <>
                    Create account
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

            <p className="mt-6 text-center text-sm text-muted">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-primary hover:underline"
              >
                Sign in
              </Link>
            </p>

            <p className="mt-4 text-center text-xs leading-5 text-muted">
              By creating an account, you agree to use CarPool responsibly and
              provide accurate account information.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}