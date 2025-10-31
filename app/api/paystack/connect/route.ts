import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth'
import { validatePaystackKey, encryptPaystackKey } from '@/lib/paystack'

async function handler(request: NextRequest, context: any, user: any) {
  try {
    const { secretKey } = await request.json()

    if (!secretKey) {
      return NextResponse.json({ error: 'Paystack secret key is required' }, { status: 400 })
    }

    // Validate the secret key
    const isValid = await validatePaystackKey(secretKey)
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid Paystack secret key' }, { status: 400 })
    }

    // Encrypt and store the key
    const encryptedKey = encryptPaystackKey(secretKey)
    
    await prisma.user.update({
      where: { id: user.id },
      data: { paystackSecretKey: encryptedKey },
    })

    return NextResponse.json({ success: true, message: 'Paystack account connected successfully' })
  } catch (error) {
    console.error('Paystack connection error:', error)
    return NextResponse.json({ error: 'Failed to connect Paystack account' }, { status: 500 })
  }
}

export const POST = withAuth(handler)