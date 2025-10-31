import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth'

async function handler(request: NextRequest, context: any, user: any) {
  try {
    const paymentLinks = await prisma.paymentLink.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    })

    const virtualAccounts = await prisma.virtualAccount.findMany({
      where: { userId: user.id, isActive: true },
    })

    return NextResponse.json({
      success: true,
      data: {
        paymentLinks,
        virtualAccounts,
      },
    })
  } catch (error) {
    console.error('Error fetching payment links:', error)
    return NextResponse.json({ error: 'Failed to fetch payment links' }, { status: 500 })
  }
}

export const GET = withAuth(handler)