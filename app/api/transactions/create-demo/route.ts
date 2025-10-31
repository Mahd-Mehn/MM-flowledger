import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth'

async function handler(request: NextRequest, context: any, user: any) {
  try {
    // Create demo transactions for testing
    const demoTransactions = [
      {
        sourceId: `demo_${Date.now()}_1`,
        source: 'HEDERA' as const,
        amount: 250,
        currency: 'USDC',
        description: 'Freelance Project Payment - Global Tech Ltd',
        status: 'SUCCESS' as const,
        transactionDate: new Date('2024-01-15T09:15:00Z'),
      },
      {
        sourceId: `demo_${Date.now()}_2`,
        source: 'HEDERA' as const,
        amount: 180,
        currency: 'USDC',
        description: 'NFT Sale - Crypto Collector',
        status: 'SUCCESS' as const,
        transactionDate: new Date('2024-01-13T11:20:00Z'),
      },
      {
        sourceId: `demo_${Date.now()}_3`,
        source: 'HEDERA' as const,
        amount: 500,
        currency: 'USDC',
        description: 'Smart Contract Payment - DeFi Protocol',
        status: 'SUCCESS' as const,
        transactionDate: new Date('2024-01-11T13:30:00Z'),
      },
      {
        sourceId: `demo_${Date.now()}_4`,
        source: 'PAYSTACK' as const,
        amount: 75000,
        currency: 'NGN',
        description: 'Website Design - Lagos Startup',
        status: 'SUCCESS' as const,
        transactionDate: new Date('2024-01-10T14:45:00Z'),
      },
      {
        sourceId: `demo_${Date.now()}_5`,
        source: 'PAYSTACK' as const,
        amount: 120000,
        currency: 'NGN',
        description: 'Mobile App Development - Fintech Company',
        status: 'SUCCESS' as const,
        transactionDate: new Date('2024-01-08T16:20:00Z'),
      },
    ]

    const createdTransactions = []

    for (const txData of demoTransactions) {
      const transaction = await prisma.transaction.create({
        data: {
          userId: user.id,
          ...txData,
        },
      })
      createdTransactions.push(transaction)
    }

    return NextResponse.json({
      success: true,
      message: `Created ${createdTransactions.length} demo transactions`,
      data: createdTransactions,
    })
  } catch (error) {
    console.error('Demo transaction creation error:', error)
    return NextResponse.json({ error: 'Failed to create demo transactions' }, { status: 500 })
  }
}

export const POST = withAuth(handler)