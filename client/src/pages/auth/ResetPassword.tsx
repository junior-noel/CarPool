
import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'

import { resetPassword } from '../../services/auth.service'

// Extract readable error messages returned by the NestJS backend.
const getResetError = (error: unknown): string => {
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

  return 'Something went wrong while resetting your password. Please try again.'
}

export default function ResetPassword() {
  const location = useLocation()
  const navigate = useNavigate()

  // The Forgot Password page passes the email address through router state.
  // We need this email to identify which account the reset OTP belongs to.
  const email = location.state?.email as string | undefined

  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  // Keep password visibility controls independent for both password fields.
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isResetSuccessful, setIsResetSuccessful] = useState(false)

  // Prevent password-reset requests when the page is opened without an email.
  if (!email) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-card">
          <h1 className="text-2xl font-bold text-foreground">
            Email address missing
          </h1>

          <p className="mt-3 text-sm leading-6 text-muted">
            We could not find the email address associated with this password
            reset request. Please request a new password reset code.
          </p>

          <Link
            to="/forgot-password"
            className="btn-primary mt-6 inline-flex w-full justify-center"
          >
            Request reset code
          </Link>
        </div>
      </div>
    )
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setErrorMessage('')
    setSuccessMessage('')

    // Ensure the OTP contains exactly six digits before contacting the backend.
    const cleanedOtp = otp.trim()

    if (!/^\d{6}$/.test(cleanedOtp)) {
      setErrorMessage('Please enter the complete six-digit reset code.')
      return
    }

    // Confirm both password fields match before submitting the request.
    if (newPassword !== confirmPassword) {
      setErrorMessage('Your passwords do not match.')
      return
    }

    // Apply the same password policy used on the registration page.
    // The backend must also enforce its own password requirements.
    const passwordIsValid =
      newPassword.length >= 8 &&
      newPassword.length <= 128 &&
      /[A-Z]/.test(newPassword) &&
      /[a-z]/.test(newPassword) &&
      /[0-9]/.test(newPassword) &&
      /[^A-Za-z0-9]/.test(newPassword)

    if (!passwordIsValid) {
      setErrorMessage(
        'Password must contain 8–128 characters, including uppercase and lowercase letters, a number, and a special character.',
      )
      return
    }

    try {
      setIsSubmitting(true)

      // Submit the email, reset OTP and new password.
      // The backend validates the OTP and updates the account password.
      const response = await resetPassword({
        email,
        otp: cleanedOtp,
        newPassword,
      })

      setSuccessMessage(
        response.message || 'Your password has been reset successfully.',
      )

      // Prevent another submission after a successful password reset.
      setIsResetSuccessful(true)
    } catch (error: unknown) {
      // Display backend errors such as an invalid or expired reset OTP.
      setErrorMessage(getResetError(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 py-12">
      <div className="w-full max-w-md">

        {/* Keep the branding consistent with the other authentication pages. */}
        <Link to="/" className="mb-8 flex items-center justify-center gap-2">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-xl font-bold text-white">
            C
          </span>

          <span className="text-2xl font-bold text-foreground">
            CarPool
          </span>
        </Link>

        <div className="rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-2xl text-primary">
              <span aria-hidden="true">🔒</span>
            </div>

            <h1 className="text-2xl font-bold text-foreground">
              Reset your password
            </h1>

            <p className="mt-3 text-sm leading-6 text-muted">
              Enter the reset code sent to your email and choose a new password.
            </p>

            <p className="mt-2 break-all text-sm font-semibold text-foreground">
              {email}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="otp"
                className="mb-2 block text-sm font-medium text-foreground"
              >
                Reset verification code
              </label>

              <input
                id="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="Enter 6-digit code"
                value={otp}
                onChange={(event) => {
                  // Accept digits only and prevent entering more than six.
                  const numericValue = event.target.value
                    .replace(/\D/g, '')
                    .slice(0, 6)

                  setOtp(numericValue)
                }}
                className="input w-full text-center text-xl tracking-[0.5em]"
                maxLength={6}
                required
                disabled={isResetSuccessful}
              />
            </div>

            <div>
              <label
                htmlFor="newPassword"
                className="mb-2 block text-sm font-medium text-foreground"
              >
                New password
              </label>

              <div className="relative">
                <input
                  id="newPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Enter your new password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className="input w-full pr-20"
                  minLength={8}
                  maxLength={128}
                  required
                  disabled={isResetSuccessful}
                />

                {/* Allow the user to inspect the password they are creating. */}
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-muted hover:text-foreground"
                  disabled={isResetSuccessful}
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
                Confirm new password
              </label>

              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Re-enter your new password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="input w-full pr-20"
                  required
                  disabled={isResetSuccessful}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword((current) => !current)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-muted hover:text-foreground"
                  disabled={isResetSuccessful}
                >
                  {showConfirmPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {/* Display backend validation and reset errors. */}
            {errorMessage && (
              <div
                role="alert"
                className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
              >
                {errorMessage}
              </div>
            )}

            {/* Display confirmation only after the backend accepts the reset. */}
            {successMessage && (
              <div
                role="status"
                className="rounded-lg border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-600"
              >
                {successMessage}
              </div>
            )}

            {isResetSuccessful ? (
              // The user must authenticate again using the new password.
              <button
                type="button"
                onClick={() => navigate('/login', { replace: true, state: { email } })}
                className="btn-primary w-full"
              >
                Continue to login
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? 'Resetting password...' : 'Reset password'}
              </button>
            )}
          </form>

          {!isResetSuccessful && (
            <p className="mt-6 text-center text-sm text-muted">
              Need another reset code?{' '}
              <Link
                to="/forgot-password"
                state={{ email }}
                className="font-semibold text-primary hover:underline"
              >
                Request a new one
              </Link>
            </p>
          )}
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          Remember your password?{' '}
          <Link
            to="/login"
            className="font-semibold text-primary hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
