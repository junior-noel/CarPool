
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
        response.message || 'If the account exists, a reset code will be sent to your email.',
      )

      // Give the user a moment to read the confirmation.
      setTimeout(() => {
        navigate('/reset-password', {
          state: { email: cleanedEmail },
        })
      }, 1500)
    } catch (error: unknown) {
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
    <div className=" flex items-center justify-center bg-[#f7f9fc] px-5 py-12">
      <div className="w-full max-w-md">

  

        {/* Form card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-9 ">
          
               {/* Brand */}
        <Link to="/" className="flex items-center justify-center gap-3 mb-4 ml-8">
          <div className="w-11 h-11 rounded-xl bg-[#102c3b] flex items-center justify-center text-[#f3a712] font-bold text-xl">
            C
          </div>
          <span className="text-2xl font-bold text-[#102c3b]">
            CarPool
          </span>
          <div className="w-13 h-13 rounded-2xl bg-[#fff6df] flex items-center justify-center text-3xl mx-auto mb-6 mt-6">
            🔐
          </div>
        </Link>

          <div className=" mb-8">
            <p className="text-sm font-semibold tracking-widest text-[#d18b00] mb-3">
              ACCOUNT RECOVERY
            </p>

            <h1 className="text-2xl sm:text-3xl font-bold text-[#102c3b] mb-3">
              Forgot your password?
            </h1>

            <p className="text-gray-500 leading-6 text-sm">
             Enter the email address associated with your
              CarPool account and we'll send you a password-reset code.
            </p>
          </div>

          {/* Error */}
          {errorMessage && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {errorMessage}
            </div>
          )}

          {/* Success */}
          {successMessage && (
            <div
              role="status"
              className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
            >
              {successMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-gray-700 mb-2"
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
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-[#d18b00] focus:ring-2 focus:ring-[#f3a712]/20 disabled:opacity-60"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-[#f3a712] px-5 py-3.5 font-bold text-[#102c3b] transition hover:bg-[#e5a00f] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Sending reset code...' : 'Send reset code'}
            </button>
          </form>

          <div className="border-t border-gray-100 mt-7 pt-6 text-center">
            <Link
              to="/login"
              className="text-sm font-semibold text-[#102c3b] hover:text-[#d18b00]"
            >
              ← Back to login
            </Link>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-7">
          © {new Date().getFullYear()} CarPool. All rights reserved.
        </p>
      </div>
    </div>
  )
}

export default ForgotPassword
