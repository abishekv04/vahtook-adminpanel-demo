import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()
    
    console.log('Test login attempt:', { email, password })
    
    const response = await fetch(`${process.env.BACKEND_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    })

    const data = await response.json()
    
    console.log('Backend response:', { status: response.status, data })

    return NextResponse.json({
      backendUrl: process.env.BACKEND_URL,
      responseStatus: response.status,
      responseData: data
    })

  } catch (error) {
    console.error('Test login error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
