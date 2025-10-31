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

    const { firstName, lastName, email, phone } = await request.json()

    if (!firstName || !lastName || !email) {
      return NextResponse.json({ error: 'First name, last name, and email are required' }, { status: 400 })
    }

    const secretKey = decryptPaystackKey(user.paystackSecretKey)

    // Step 1: Create customer
    const customerResponse = await axios.post(
      'https://api.paystack.co/customer',
      {
        email,
        first_name: firstName,
        last_name: lastName,
        phone: phone || '',
        metadata: {
          flowledger_user_id: user.id,
          hedera_account_id: user.hederaAccountId,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json',
        },
      }
    )

    const customerId = customerResponse.data.data.id
    const customerCode = customerResponse.data.data.customer_code

    // Step 2: Create dedicated virtual account
    const virtualAccountResponse = await axios.post(
      'https://api.paystack.co/dedicated_account',
      {
        customer: customerCode,
        preferred_bank: 'wema-bank', // You can make this configurable
        subaccount: '', // Optional: if you have subaccounts
      },
      {
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json',
        },
      }
    )

    const virtualAccountData = virtualAccountResponse.data.data

    // Step 3: Save to database
    const virtualAccount = await prisma.virtualAccount.create({
      data: {
        userId: user.id,
        bankName: virtualAccountData.bank.name,
        accountNumber: virtualAccountData.account_number,
        accountName: virtualAccountData.account_name,
        paystackCustomerId: customerId,
      },
    })

    return NextResponse.json({
      success: true,
      data: {
        id: virtualAccount.id,
        bankName: virtualAccount.bankName,
        accountNumber: virtualAccount.accountNumber,
        accountName: virtualAccount.accountName,
        customerId,
        customerCode,
      },
    })
  } catch (error: any) {
    console.error('Virtual account creation error:', error.response?.data || error.message)
    return NextResponse.json(
      { error: error.response?.data?.message || 'Failed to create virtual account' },
      { status: 500 }
    )
  }
}

export const POST = withAuth(handler)