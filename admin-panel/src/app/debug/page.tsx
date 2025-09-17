'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function SessionDebug() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'loading') return // Still loading

    console.log('Session status:', status)
    console.log('Session data:', session)
    
    if (session?.user) {
      console.log('User role:', session.user.role)
      console.log('Is admin?', session.user.role === 'admin')
    }
  }, [session, status])

  if (status === 'loading') {
    return <div>Loading...</div>
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl mb-4">Session Debug</h1>
      
      <div className="bg-gray-100 p-4 rounded">
        <h2 className="text-lg mb-2">Status: {status}</h2>
        
        {session ? (
          <div>
            <h3 className="font-bold">Session Data:</h3>
            <pre className="bg-white p-2 rounded mt-2 text-sm">
              {JSON.stringify(session, null, 2)}
            </pre>
            
            <div className="mt-4">
              <p><strong>User Role:</strong> {session.user?.role || 'No role'}</p>
              <p><strong>Is Admin:</strong> {session.user?.role === 'admin' ? 'Yes' : 'No'}</p>
            </div>
          </div>
        ) : (
          <p>No session found</p>
        )}
        
        <button
          onClick={() => router.push('/login')}
          className="mt-4 bg-blue-500 text-white px-4 py-2 rounded"
        >
          Go to Login
        </button>
        
        <button
          onClick={() => router.push('/dashboard')}
          className="mt-4 ml-2 bg-green-500 text-white px-4 py-2 rounded"
        >
          Try Dashboard
        </button>
      </div>
    </div>
  )
}
