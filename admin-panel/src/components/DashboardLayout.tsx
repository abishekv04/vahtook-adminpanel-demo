'use client'

import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { ReactNode, useEffect } from 'react'
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  TrendingUp, 
  LogOut,
  Menu,
  X
} from 'lucide-react'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface DashboardLayoutProps {
  children: ReactNode
}

const navigation = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    name: 'Orders',
    href: '/dashboard/orders',
    icon: Package,
  },
  {
    name: 'Drivers',
    href: '/dashboard/drivers',
    icon: Users,
  },
  {
    name: 'Analytics',
    href: '/dashboard/analytics',
    icon: TrendingUp,
  },
]

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    if (status === 'loading') return // Still loading

    if (!session) {
      router.push('/login')
      return
    }

    if (session.user.role !== 'admin') {
      router.push('/login')
      return
    }
  }, [session, status, router])

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--background)' }}>
        <div className="loading-spinner" style={{ width: '2rem', height: '2rem' }}></div>
      </div>
    )
  }

  if (!session || session.user.role !== 'admin') {
    return null
  }

  const handleSignOut = () => {
    signOut({ callbackUrl: '/login' })
  }

  return (
    <div className="h-screen grid lg:grid-cols-[256px_1fr]" style={{ background: 'var(--background)' }}>
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-40 lg:hidden ${sidebarOpen ? '' : 'hidden'}`}>
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
        
        <div className="relative flex-1 flex flex-col max-w-xs w-full" style={{ background: 'var(--background-card)' }}>
          <div className="absolute top-0 right-0 -mr-12 pt-2">
            <button
              className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-6 w-6 text-white" />
            </button>
          </div>
          
          <div className="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
            <div className="flex-shrink-0 flex items-center px-4">
              <h1 className="text-xl font-bold" style={{ color: 'var(--vahtook-primary-dark)' }}>
                Vahtook Admin
              </h1>
            </div>
            <nav className="mt-5 px-2 space-y-1">
              {navigation.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ${
                      isActive
                        ? 'text-white'
                        : 'hover:bg-gray-50'
                    }`}
                    style={isActive ? {
                      background: 'linear-gradient(135deg, var(--vahtook-primary) 0%, var(--vahtook-primary-dark) 100%)'
                    } : {
                      color: 'var(--foreground-muted)'
                    }}
                  >
                    <item.icon className="mr-3 h-5 w-5" />
                    {item.name}
                  </Link>
                )
              })}
            </nav>
          </div>
          
          <div className="flex-shrink-0 flex border-t p-4" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center">
              <div className="ml-3">
                <p className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>
                  {session.user.name}
                </p>
                <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
                  {session.user.email}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:flex-col">
        <div className="flex flex-col h-full border-r" 
             style={{ 
               background: 'var(--background-card)', 
               borderColor: 'var(--border)'
             }}>
          <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
            <div className="flex items-center flex-shrink-0 px-4">
              <h1 className="text-xl font-bold" style={{ color: 'var(--vahtook-primary-dark)' }}>
                Vahtook Admin
              </h1>
            </div>
            <nav className="mt-5 flex-1 px-2 space-y-1">
                {navigation.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ${
                        isActive
                          ? 'text-white'
                          : 'hover:bg-gray-50'
                      }`}
                      style={isActive ? {
                        background: 'linear-gradient(135deg, var(--vahtook-primary) 0%, var(--vahtook-primary-dark) 100%)'
                      } : {
                        color: 'var(--foreground-muted)'
                      }}
                    >
                      <item.icon className="mr-3 h-5 w-5" />
                      {item.name}
                    </Link>
                  )
                })}
              </nav>
            </div>
            
            <div className="flex-shrink-0 flex border-t p-4" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center w-full">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: 'var(--foreground)' }}>
                    {session.user.name}
                  </p>
                  <p className="text-xs truncate" style={{ color: 'var(--foreground-muted)' }}>
                    {session.user.email}
                  </p>
                </div>
                <button
                  onClick={handleSignOut}
                  className="ml-3 inline-flex items-center p-2 border border-transparent rounded-md transition-colors hover:bg-gray-100"
                  style={{ color: 'var(--foreground-muted)' }}
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

      {/* Main content */}
      <div className="flex flex-col">
        {/* Top bar */}
        <div className="relative z-10 flex-shrink-0 flex h-16 shadow" 
             style={{ 
               background: 'var(--background-card)',
               borderBottom: '1px solid var(--border)'
             }}>
          <button
            className="px-4 border-r focus:outline-none focus:ring-2 focus:ring-inset lg:hidden focus:ring-orange-500"
            style={{ 
              borderColor: 'var(--border)',
              color: 'var(--foreground-muted)'
            }}
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>
          
          <div className="flex-1 px-6 flex justify-between items-center">
            <h2 className="text-lg font-semibold" style={{ color: 'var(--foreground)' }}>
              {navigation.find(item => item.href === pathname)?.name || 'Dashboard'}
            </h2>
            
            <div className="lg:hidden">
              <button
                onClick={handleSignOut}
                className="inline-flex items-center p-2 border border-transparent rounded-md transition-colors hover:bg-gray-100"
                style={{ color: 'var(--foreground-muted)' }}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1">
          {children}
        </main>
      </div>
    </div>
  )
}
