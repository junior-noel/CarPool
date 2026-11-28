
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
      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-12 px-6 py-12 lg:grid-cols-2 lg:px-8">

        {/* Left-side introduction: provides context about the CarPool service. */}
        <section className="hidden lg:block">
          <Link to="/" className="inline-flex items-center gap-2">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-xl font-bold text-white">
              C
            </span>
            <span className="text-2xl font-bold text-foreground">
              CarPool
            </span>
          </Link>

          <div className="mt-16 max-w-md">
            <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-primary">
              Your journey starts here
            </p>

            <h1 className="text-4xl font-bold leading-tight text-foreground">
              Share rides.
              <br />
              Connect with people.
              <br />
              Travel smarter.
            </h1>

            <p className="mt-6 leading-7 text-muted">
              Create your CarPool account and make travelling easier by
              connecting with drivers and passengers heading in the same
              direction.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-border bg-surface p-5 shadow-card">
              <p className="text-lg font-semibold text-foreground">
                Save more
              </p>
              <p className="mt-2 text-sm leading-6 text-muted">
                Share travel costs with people going your way.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-5 shadow-card">
              <p className="text-lg font-semibold text-foreground">
                Travel together
              </p>
              <p className="mt-2 text-sm leading-6 text-muted">
                Discover convenient rides and new connections.
              </p>
            </div>
          </div>
        </section>

        {/* Registration form: displayed on both desktop and mobile screens. */}
        <section className="mx-auto w-full max-w-md">
          {/* Mobile brand header; the desktop version appears in the left column. */}
          <Link to="/" className="mb-8 flex items-center justify-center gap-2 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-lg font-bold text-white">
              C
            </span>
            <span className="text-xl font-bold text-foreground">
              CarPool
            </span>
          </Link>

          <div className="rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
            <div className="mb-7">
              <h2 className="text-2xl font-bold text-foreground">
                Create your account
              </h2>
              <p className="mt-2 text-sm text-muted">
                Enter your details to get started with CarPool.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* First and last name are arranged side by side on wider screens. */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="firstName"
                    className="mb-2 block text-sm font-medium text-foreground"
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
                    className="input w-full"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="lastName"
                    className="mb-2 block text-sm font-medium text-foreground"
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
                    className="input w-full"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-foreground"
                >
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="input w-full"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="phoneNumber"
                  className="mb-2 block text-sm font-medium text-foreground"
                >
                  Phone number
                </label>
                <input
                  id="phoneNumber"
                  type="tel"
                  autoComplete="tel"
                  placeholder="Enter phone number"
                  value={phoneNumber}
                  onChange={(event) => setPhoneNumber(event.target.value)}
                  className="input w-full"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-foreground"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Create a strong password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="input w-full pr-20"
                    minLength={8}
                    maxLength={128}
                    required
                  />

                  {/* Toggle password visibility without changing the field value. */}
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-muted hover:text-foreground"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>

                <p className="mt-2 text-xs leading-5 text-muted">
                  Use 8–128 characters with uppercase and lowercase letters,
                  a number, and a special character.
                </p>
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-medium text-foreground"
                >
                  Confirm password
                </label>

                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    className="input w-full pr-20"
                    required
                  />

                  {/* Give the user an independent visibility control for confirmation. */}
                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((current) => !current)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-muted hover:text-foreground"
                  >
                    {showConfirmPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              {/* Keep validation and server errors close to the form submission action. */}
              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
                >
                  {errorMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? 'Creating account...' : 'Create account'}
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
          </div>

          <p className="mt-6 text-center text-xs leading-5 text-muted">
            By creating an account, you agree to use CarPool responsibly and
            provide accurate account information.
          </p>
        </section>
      </div>
    </div>
  )
}
