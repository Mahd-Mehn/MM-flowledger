import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth'
import { submitIncomeReportToHCS } from '@/lib/hedera'
import CryptoJS from 'crypto-js'

async function handler(request: NextRequest, context: any, user: any) {
  try {
    const { startDate, endDate } = await request.json()

    if (!startDate || !endDate) {
      return NextResponse.json({ error: 'Start date and end date are required' }, { status: 400 })
    }

    const start = new Date(startDate)
    const end = new Date(endDate)

    // Fetch transactions for the period
    const transactions = await prisma.transaction.findMany({
      where: {
        userId: user.id,
        transactionDate: {
          gte: start,
          lte: end,
        },
        status: 'SUCCESS',
      },
      orderBy: { transactionDate: 'desc' },
    })

    // Calculate totals by currency
    const totals = transactions.reduce((acc, tx) => {
      const currency = tx.currency
      if (!acc[currency]) {
        acc[currency] = 0
      }
      acc[currency] += parseFloat(tx.amount.toString())
      return acc
    }, {} as Record<string, number>)

    // Create report data
    const reportData = {
      userId: user.id,
      hederaAccountId: user.hederaAccountId,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      totalNGN: totals.NGN || 0,
      totalUSD: (totals.USD || 0) + (totals.USDC || 0),
      transactionCount: transactions.length,
      transactions: transactions.map(tx => ({
        id: tx.id,
        source: tx.source,
        amount: parseFloat(tx.amount.toString()),
        currency: tx.currency,
        description: tx.description,
        transactionDate: tx.transactionDate.toISOString(),
      })),
      generatedAt: new Date().toISOString(),
    }

    // Generate hash of report data
    const reportHash = CryptoJS.SHA256(JSON.stringify(reportData)).toString()

    // Generate shareable link ID
    const shareableLink = CryptoJS.lib.WordArray.random(16).toString()

    try {
      // Submit to HCS
      const hcsResult = await submitIncomeReportToHCS(reportHash, user.id)

      // Save report to database
      const report = await prisma.incomeReport.create({
        data: {
          userId: user.id,
          startDate: start,
          endDate: end,
          totalNGN: totals.NGN || 0,
          totalUSD: (totals.USD || 0) + (totals.USDC || 0),
          transactionCount: transactions.length,
          reportHash,
          hcsTransactionId: hcsResult.transactionId,
          hcsTopicId: process.env.NEXT_PUBLIC_HCS_TOPIC_ID || '',
          shareableLink,
        },
      })

      return NextResponse.json({
        success: true,
        data: {
          reportId: report.id,
          reportHash,
          shareableLink: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/report/${shareableLink}`,
          hcsTransactionId: hcsResult.transactionId,
          hcsExplorerUrl: `https://hashscan.io/${process.env.NEXT_PUBLIC_HEDERA_NETWORK}/transaction/${hcsResult.transactionId}`,
          reportData,
        },
      })
    } catch (hcsError) {
      console.error('HCS submission failed:', hcsError)
      
      // Save report without HCS data
      const report = await prisma.incomeReport.create({
        data: {
          userId: user.id,
          startDate: start,
          endDate: end,
          totalNGN: totals.NGN || 0,
          totalUSD: (totals.USD || 0) + (totals.USDC || 0),
          transactionCount: transactions.length,
          reportHash,
          shareableLink,
        },
      })

      return NextResponse.json({
        success: true,
        data: {
          reportId: report.id,
          reportHash,
          shareableLink: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/report/${shareableLink}`,
          reportData,
          warning: 'Report generated but HCS submission failed',
        },
      })
    }
  } catch (error) {
    console.error('Report generation error:', error)
    return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 })
  }
}

export const POST = withAuth(handler)