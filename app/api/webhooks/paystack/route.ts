import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { submitIncomeReportToHCS } from '@/lib/hedera'
import crypto from 'crypto'
import CryptoJS from 'crypto-js'

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('x-paystack-signature')

    // Verify webhook signature
    const secret = process.env.PAYSTACK_WEBHOOK_SECRET
    if (!secret) {
      console.error('PAYSTACK_WEBHOOK_SECRET not configured')
      return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 })
    }

    const hash = crypto.createHmac('sha512', secret).update(body).digest('hex')
    if (hash !== signature) {
      console.error('Invalid webhook signature')
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    const event = JSON.parse(body)
    console.log('Paystack webhook event:', event.event, event.data?.reference)

    switch (event.event) {
      case 'charge.success':
        await handleChargeSuccess(event.data)
        break
      case 'dedicatedaccount.assign.success':
        await handleVirtualAccountAssign(event.data)
        break
      case 'dedicatedaccount.assign.failed':
        console.error('Virtual account assignment failed:', event.data)
        break
      default:
        console.log('Unhandled webhook event:', event.event)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Webhook processing error:', error)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}

async function handleChargeSuccess(data: any) {
  try {
    // Find user by customer metadata or email
    let user = null
    
    if (data.metadata?.flowledger_user_id) {
      user = await prisma.user.findUnique({
        where: { id: data.metadata.flowledger_user_id },
      })
    }

    if (!user && data.customer?.email) {
      // Try to find user by virtual account
      const virtualAccount = await prisma.virtualAccount.findFirst({
        where: { paystackCustomerId: data.customer.id.toString() },
        include: { user: true },
      })
      user = virtualAccount?.user
    }

    if (!user) {
      console.log('No FlowLedger user found for payment:', data.reference)
      return
    }

    // Create or update transaction
    const transaction = await prisma.transaction.upsert({
      where: {
        sourceId_source: {
          sourceId: data.reference,
          source: 'PAYSTACK',
        },
      },
      update: {
        amount: data.amount / 100, // Convert from kobo
        currency: data.currency,
        description: data.metadata?.description || `Payment from ${data.customer?.email}`,
        status: 'SUCCESS',
        transactionDate: new Date(data.paid_at || data.created_at),
      },
      create: {
        userId: user.id,
        source: 'PAYSTACK',
        sourceId: data.reference,
        amount: data.amount / 100,
        currency: data.currency,
        description: data.metadata?.description || `Payment from ${data.customer?.email}`,
        status: 'SUCCESS',
        transactionDate: new Date(data.paid_at || data.created_at),
      },
    })

    console.log('Transaction recorded:', transaction.id)

    // Auto-generate HCS proof for significant amounts (optional)
    if (data.amount >= 1000000) { // 10,000 NGN or more
      try {
        const reportHash = CryptoJS.SHA256(JSON.stringify({
          transactionId: transaction.id,
          userId: user.id,
          amount: transaction.amount,
          currency: transaction.currency,
          timestamp: new Date().toISOString(),
        })).toString()

        await submitIncomeReportToHCS(reportHash, user.id)
        console.log('Auto HCS proof created for large payment:', data.reference)
      } catch (hcsError) {
        console.error('Failed to create auto HCS proof:', hcsError)
      }
    }
  } catch (error) {
    console.error('Error handling charge success:', error)
  }
}

async function handleVirtualAccountAssign(data: any) {
  try {
    console.log('Virtual account assigned:', data.account_number)
    
    // Update virtual account status if needed
    await prisma.virtualAccount.updateMany({
      where: { 
        paystackCustomerId: data.customer.id.toString(),
      },
      data: { 
        isActive: true,
        accountNumber: data.account_number,
        accountName: data.account_name,
        bankName: data.bank.name,
      },
    })
  } catch (error) {
    console.error('Error handling virtual account assignment:', error)
  }
}