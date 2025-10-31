import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth'
import { decryptPaystackKey } from '@/lib/paystack'
import axios from 'axios'

async function handler(request: NextRequest, context: any, user: any) {
  try {
    if (!user.paystackSecretKey) {
      return NextResponse.json({ error: 'Paystack account not connected' }, { status: 400 })
    }

    const { amount, description, customerEmail, customerName } = await request.json()

    if (!amount || !description) {
      return NextResponse.json({ error: 'Amount and description are required' }, { status: 400 })
    }

    const secretKey = decryptPaystackKey(user.paystackSecretKey)

    // Create payment page
    const response = await axios.post(
      'https://api.paystack.co/page',
      {
        name: description,
        description: description,
        amount: Math.round(amount * 100), // Convert to kobo
        currency: 'NGN',
        redirect_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment-success`,
        custom_fields: [
          {
            display_name: 'Customer Name',
            variable_name: 'customer_name',
            value: customerName || '',
          },
          {
            display_name: 'Customer Email',
            variable_name: 'customer_email',
            value: customerEmail || '',
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json',
        },
      }
    )

    // Save payment link to database
    const paymentLink = await prisma.paymentLink.create({
      data: {
        userId: user.id,
        paystackId: response.data.data.id.toString(),
        slug: response.data.data.slug,
        url: response.data.data.url,
        amount: parseFloat(amount),
        description,
      },
    })

    return NextResponse.json({
      success: true,
      data: {
        id: paymentLink.id,
        paymentUrl: response.data.data.url,
        pageId: response.data.data.id,
        slug: response.data.data.slug,
      },
    })
  } catch (error: any) {
    console.error('Payment link creation error:', error.response?.data || error.message)
    return NextResponse.json(
      { error: error.response?.data?.message || 'Failed to create payment link' },
      { status: 500 }
    )
  }
}

export const POST = withAuth(handler)