import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth'
import { submitIncomeReportToHCS } from '@/lib/hedera'

async function handler(request: NextRequest, context: any, user: any) {
  if (request.method !== 'POST') {
    return NextResponse.json({ error: 'Method not allowed' }, { status: 405 })
  }

  try {
    const { reportId } = await request.json()

    if (!reportId) {
      return NextResponse.json({ error: 'Report ID is required' }, { status: 400 })
    }

    // Find the report
    const report = await prisma.incomeReport.findUnique({
      where: { 
        id: reportId,
        userId: user.id // Ensure user owns the report
      }
    })

    if (!report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 })
    }

    // Check if already verified
    if (report.hcsTransactionId) {
      return NextResponse.json({ 
        error: 'Report is already verified on HCS',
        hcsTransactionId: report.hcsTransactionId 
      }, { status: 400 })
    }

    // Submit to HCS
    const hcsResult = await submitIncomeReportToHCS(report.reportHash, user.id)

    // Update the report with HCS transaction ID
    const updatedReport = await prisma.incomeReport.update({
      where: { id: reportId },
      data: {
        hcsTransactionId: hcsResult.transactionId,
        hcsTopicId: process.env.NEXT_PUBLIC_HCS_TOPIC_ID,
        updatedAt: new Date()
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Report successfully verified on Hedera Consensus Service',
      hcsTransactionId: hcsResult.transactionId,
      hcsTopicId: process.env.NEXT_PUBLIC_HCS_TOPIC_ID,
      report: updatedReport
    })

  } catch (error) {
    console.error('Error verifying report on HCS:', error)
    return NextResponse.json({ 
      error: 'Failed to verify report on HCS',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

export const POST = withAuth(handler)