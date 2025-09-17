'use client'

import { useState } from 'react'
import { signIn, getSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, LogIn, Shield } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        setError('Invalid credentials. Please check your email and password.')
      } else {
        // Check if user is actually logged in and is admin
        const session = await getSession()
        if (session?.user?.role === 'admin') {
          router.push('/dashboard')
        } else {
          setError('Access denied. Admin privileges required.')
        }
      }
    } catch (error) {
      setError('An error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center" 
         style={{ 
           background: 'linear-gradient(135deg, #FFF4E6 0%, #FAFAFA 50%, #FFB333 100%)'
         }}>
      <div className="max-w-md w-full mx-4">
        {/* Main Login Card */}
        <div className="card">
          <div className="card-header text-center">
            <div className="mx-auto h-16 w-16 flex items-center justify-center rounded-full mb-4"
                 style={{ 
                   background: 'linear-gradient(135deg, #EB9900 0%, #CC8400 100%)',
                   boxShadow: 'var(--shadow-lg)'
                 }}>
              <Shield className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold" style={{ color: 'var(--vahtook-primary-dark)' }}>
              Vahtook Admin Panel
            </h2>
            <p className="text-sm mt-2" style={{ color: 'var(--foreground-muted)' }}>
              Secure access to logistics management
            </p>
          </div>

          <div className="card-body">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email Field */}
              <div>
                <label htmlFor="email" className="form-label">
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="form-input"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              {/* Password Field */}
              <div>
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    className="form-input pr-10"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" style={{ color: 'var(--foreground-muted)' }} />
                    ) : (
                      <Eye className="h-4 w-4" style={{ color: 'var(--foreground-muted)' }} />
                    )}
                  </button>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="rounded-md p-4" 
                     style={{ 
                       background: 'var(--error-light)', 
                       border: '1px solid var(--error)',
                       borderRadius: 'var(--radius-md)'
                     }}>
                  <div className="text-sm" style={{ color: 'var(--error)' }}>
                    {error}
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary w-full flex justify-center items-center py-3 text-base font-semibold"
              >
                {isLoading ? (
                  <>
                    <div className="loading-spinner mr-2"></div>
                    Signing in...
                  </>
                ) : (
                  <>
                    <LogIn className="h-5 w-5 mr-2" />
                    Sign In
                  </>
                )}
              </button>
            </form>

            {/* Demo Credentials */}
            <div className="mt-8 p-4 rounded-md" 
                 style={{ 
                   background: 'var(--vahtook-primary-lighter)',
                   border: '1px solid var(--vahtook-primary-light)'
                 }}>
              <h4 className="text-sm font-semibold mb-2" 
                  style={{ color: 'var(--vahtook-primary-dark)' }}>
                Demo Credentials
              </h4>
              <div className="text-sm space-y-1" 
                   style={{ color: 'var(--foreground-muted)' }}>
                <div><strong>Email:</strong> admin@vahtook.com</div>
                <div><strong>Password:</strong> admin123</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-sm" style={{ color: 'var(--foreground-muted)' }}>
            © 2025 Vahtook. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  )
}
