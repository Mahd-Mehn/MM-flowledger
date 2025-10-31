import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateToken, JWTPayload } from '@/lib/auth'
import { evmAddressToAccountId } from '@/lib/hedera'

export async function POST(request: NextRequest) {
  try {
    const { evmAddress } = await request.json()

    if (!evmAddress) {
      return NextResponse.json({ error: 'EVM address is required' }, { status: 400 })
    }

    // Convert EVM address to Hedera account ID
    const hederaAccountId = evmAddressToAccountId(evmAddress)

    // Find or create user
    let user = await prisma.user.findUnique({
      where: { evmAddress: evmAddress.toLowerCase() },
    })

    if (!user) {
      user = await prisma.user.create({
        data: {
          evmAddress: evmAddress.toLowerCase(),
          hederaAccountId,
        },
      })
    }

    // Generate JWT token
    const tokenPayload: JWTPayload = {
      userId: user.id,
      hederaAccountId: user.hederaAccountId,
      evmAddress: user.evmAddress,
    }

    const token = generateToken(tokenPayload)

    return NextResponse.json({
      success: true,
      token,
      user: {
        id: user.id,
        hederaAccountId: user.hederaAccountId,
        evmAddress: user.evmAddress,
        hasPaystackKey: !!user.paystackSecretKey,
      },
    })
  } catch (error) {
    console.error('Auth error:', error)
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 })
  }
}