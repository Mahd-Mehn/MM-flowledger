import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth'

async function handler(request: NextRequest, context: any, user: any) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const source = searchParams.get('source')

    const skip = (page - 1) * limit

    const where: any = {
      userId: user.id,
    }

    if (startDate) {
      where.transactionDate = {
        ...where.transactionDate,
        gte: new Date(startDate),
      }
    }

    if (endDate) {
      where.transactionDate = {
        ...where.transactionDate,
        lte: new Date(endDate),
      }
    }

    if (source && ['PAYSTACK', 'HEDERA'].includes(source)) {
      where.source = source
    }

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        orderBy: { transactionDate: 'desc' },
        skip,
        take: limit,
      }),
      prisma.transaction.count({ where }),
    ])

    // Calculate totals
    const totals = await prisma.transaction.groupBy({
      by: ['currency'],
      where,
      _sum: {
        amount: true,
      },
    })

    const totalsByCurrency = totals.reduce((acc, total) => {
      acc[total.currency] = parseFloat(total._sum.amount?.toString() || '0')
      return acc
    }, {} as Record<string, number>)

    return NextResponse.json({
      success: true,
      data: {
        transactions,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
        totals: totalsByCurrency,
      },
    })
  } catch (error) {
    console.error('Transactions fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch transactions' }, { status: 500 })
  }
}

export const GET = withAuth(handler)