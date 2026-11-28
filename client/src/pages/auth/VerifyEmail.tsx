
import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'

import {
  resendVerification,
  verifyEmail,
} from '../../services/auth.service'

// Extract a useful error message from the backend response.
// NestJS may return validation messages as an array, so handle both formats.
const getVerificationError = (error: unknown): string => {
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

  return 'Something went wrong. Please try again.'
}

export default function VerifyEmail() {
  const location = useLocation()
  const navigate = useNavigate()

  // The registration page passes the user's email through router state.
  // This avoids asking the user to enter the same email address again.
  const email = location.state?.email as string | undefined

  // Store the OTP as a string because users enter digits, not a number.
  // This also preserves leading zeroes if the backend generates them.
  const [otp, setOtp] = useState('')

  // Separate loading states allow verification and resend actions
  // to display their own progress indicators.
  const [isVerifying, setIsVerifying] = useState(false)
  const [isResending, setIsResending] = useState(false)

  // Keep feedback messages separate so success and failure are clear.
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // If the user opens this route directly without coming from registration,
  // the email will be unavailable. Show a recovery link instead of submitting
  // a verification request with an undefined email address.
  if (!email) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-card">
          <h1 className="text-2xl font-bold text-foreground">
            Email address missing
          </h1>

          <p className="mt-3 text-sm leading-6 text-muted">
            We could not find the email address associated with this
            verification request. Please return to registration and try again.
          </p>

          <Link
            to="/register"
            className="btn-primary mt-6 inline-flex w-full justify-center"
          >
            Back to registration
          </Link>
        </div>
      </div>
    )
  }

  const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
    // Stop the browser's default form submission and page reload.
    event.preventDefault()

    setErrorMessage('')
    setSuccessMessage('')

    // Remove accidental spaces and make sure the user entered six digits.
    const cleanedOtp = otp.trim()

    if (!/^\d{6}$/.test(cleanedOtp)) {
      setErrorMessage('Please enter the complete six-digit verification code.')
      return
    }

    try {
      setIsVerifying(true)

      // Send the email and OTP to the backend.
      // The backend is responsible for checking whether the code is valid
      // and whether it has expired.
      const response = await verifyEmail({
        email,
        otp: cleanedOtp,
      })

      setSuccessMessage(
        response.message || 'Your email has been verified successfully.',
      )

      // Give the user time to read the confirmation before returning to login.
      // replace prevents the verification page from remaining in browser history.
      setTimeout(() => {
        navigate('/login', {
          replace: true,
          state: { email },
        })
      }, 1500)
    } catch (error: unknown) {
      // Display the backend's message when available, for example an invalid
      // or expired OTP. The user can then try again or request another code.
      setErrorMessage(getVerificationError(error))
    } finally {
      setIsVerifying(false)
    }
  }

  const handleResend = async () => {
    setErrorMessage('')
    setSuccessMessage('')

    try {
      setIsResending(true)

      // Request a new verification OTP for the same registered email.
      // The backend handles generating and sending the new code.
      const response = await resendVerification({ email })

      // Clear the old code so the user does not accidentally submit it.
      setOtp('')

      setSuccessMessage(
        response.message || 'A new verification code has been sent to your email.',
      )
    } catch (error: unknown) {
      setErrorMessage(getVerificationError(error))
    } finally {
      setIsResending(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 py-12">
      <div className="w-full max-w-md">

        {/* Brand header keeps the verification page consistent with auth pages. */}
        <Link to="/" className="mb-8 flex items-center justify-center gap-2">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-xl font-bold text-white">
            C
          </span>
          <span className="text-2xl font-bold text-foreground">
            CarPool
          </span>
        </Link>

        <div className="rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
          {/* Explain why the user needs the OTP and where it was sent. */}
          <div className="mb-7 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-2xl text-primary">
              <span aria-hidden="true">@</span>
            </div>

            <h1 className="text-2xl font-bold text-foreground">
              Verify your email
            </h1>

            <p className="mt-3 text-sm leading-6 text-muted">
              We have sent a six-digit verification code to
            </p>

            <p className="mt-1 break-all font-semibold text-foreground">
              {email}
            </p>
          </div>

          <form onSubmit={handleVerify} className="space-y-5">
            <div>
              <label
                htmlFor="otp"
                className="mb-2 block text-sm font-medium text-foreground"
              >
                Verification code
              </label>

              <input
                id="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="Enter 6-digit code"
                value={otp}
                onChange={(event) => {
                  // Keep only numeric characters and limit the input to six digits.
                  // This prevents letters and extra digits from reaching the API.
                  const numericValue = event.target.value
                    .replace(/\D/g, '')
                    .slice(0, 6)

                  setOtp(numericValue)
                }}
                className="input w-full text-center text-xl tracking-[0.5em]"
                maxLength={6}
                required
              />

              <p className="mt-2 text-xs text-muted">
                Enter the six-digit code sent to your email address.
              </p>
            </div>

            {/* Show server feedback directly above the verification action. */}
            {errorMessage && (
              <div
                role="alert"
                className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
              >
                {errorMessage}
              </div>
            )}

            {successMessage && (
              <div
                role="status"
                className="rounded-lg border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-600"
              >
                {successMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isVerifying || isResending || otp.length !== 6}
              className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isVerifying ? 'Verifying...' : 'Verify email'}
            </button>
          </form>

          {/* Resending is a separate action because it makes another API request. */}
          <div className="mt-6 text-center">
            <p className="text-sm text-muted">
              Didn't receive the code?
            </p>

            <button
              type="button"
              onClick={handleResend}
              disabled={isResending || isVerifying}
              className="mt-2 text-sm font-semibold text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isResending ? 'Sending new code...' : 'Resend verification code'}
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          Already verified?{' '}
          <Link
            to="/login"
            state={{ email }}
            className="font-semibold text-primary hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
