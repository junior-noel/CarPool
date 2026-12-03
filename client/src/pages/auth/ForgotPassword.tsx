
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { forgotPassword } from '../../services/auth.service'

const ForgotPassword = () => {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setErrorMessage('')
    setSuccessMessage('')

    const cleanedEmail = email.trim().toLowerCase()

    if (!cleanedEmail) {
      setErrorMessage('Please enter your email address.')
      return
    }

    setIsSubmitting(true)

    try {
      const response = await forgotPassword({
        email: cleanedEmail,
      })

      setSuccessMessage(
        response.message ||
          'If the account exists, a reset code will be sent to your email.',
      )

      // Give the user time to read the confirmation before opening the reset page.
      setTimeout(() => {
        navigate('/reset-password', {
          state: { email: cleanedEmail },
        })
      }, 1500)
    } catch (error: unknown) {
      // Display the backend's validation message when available.
      if (axios.isAxiosError(error)) {
        const backendMessage = error.response?.data?.message

        setErrorMessage(
          Array.isArray(backendMessage)
            ? backendMessage.join(' ')
            : backendMessage ||
                'Unable to process your request. Please try again.',
        )
      } else {
        setErrorMessage('Something went wrong. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="ambient-background flex min-h-screen items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">

        {/* Main password recovery card */}
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-9">

          {/* CarPool brand and password recovery illustration */}
          <Link
            to="/"
            className="mb-8 flex flex-col items-center"
          >
            <div className="flex items-center justify-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-xl font-bold text-primary-foreground">
                C
              </div>

              <span className="text-2xl font-bold tracking-tight text-foreground">
                CarPool
              </span>
            </div>

            <div className="mt-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-soft text-3xl">
              🔐
            </div>
          </Link>

          {/* Page heading and recovery instructions */}
          <div className="mb-8">
            <p className="mb-3 text-sm font-semibold tracking-widest text-accent">
              ACCOUNT RECOVERY
            </p>

            <h1 className="mb-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Forgot your password?
            </h1>

            <p className="text-sm leading-6 text-muted">
              Enter the email address associated with your
              CarPool account and we'll send you a password-reset code.
            </p>
          </div>

          {/* Error feedback uses semantic danger colours in both themes. */}
          {errorMessage && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-danger/20 bg-danger/10 px-4 py-3 text-sm text-danger"
            >
              {errorMessage}
            </div>
          )}

          {/* Success feedback uses semantic success colours in both themes. */}
          {successMessage && (
            <div
              role="status"
              className="mb-5 rounded-xl border border-success/20 bg-success/10 px-4 py-3 text-sm text-success"
            >
              {successMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="example@email.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                disabled={isSubmitting}
                className="input disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn w-full bg-accent px-5 py-3.5 font-bold text-accent-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Sending reset code...' : 'Send reset code'}
            </button>
          </form>

          {/* Return navigation to the login page */}
          <div className="mt-7 border-t border-border pt-6 text-center">
            <Link
              to="/login"
              className="text-sm font-semibold text-foreground transition-colors hover:text-primary"
            >
              ← Back to login
            </Link>
          </div>
        </div>

        {/* Copyright information */}
        <p className="mt-7 text-center text-xs text-muted">
          © {new Date().getFullYear()} CarPool. All rights reserved.
        </p>
      </div>
    </div>
  )
}

export default ForgotPassword
