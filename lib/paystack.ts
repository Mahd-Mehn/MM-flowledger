import axios from 'axios'
import CryptoJS from 'crypto-js'

const PAYSTACK_BASE_URL = 'https://api.paystack.co'

// Encrypt Paystack secret key
export function encryptPaystackKey(secretKey: string): string {
  const encryptionKey = process.env.JWT_SECRET || 'fallback-key'
  return CryptoJS.AES.encrypt(secretKey, encryptionKey).toString()
}

// Decrypt Paystack secret key
export function decryptPaystackKey(encryptedKey: string): string {
  const encryptionKey = process.env.JWT_SECRET || 'fallback-key'
  const bytes = CryptoJS.AES.decrypt(encryptedKey, encryptionKey)
  return bytes.toString(CryptoJS.enc.Utf8)
}

// Validate Paystack secret key
export async function validatePaystackKey(secretKey: string): Promise<boolean> {
  try {
    const response = await axios.get(`${PAYSTACK_BASE_URL}/transaction`, {
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
      params: {
        perPage: 1,
      },
    })
    return response.status === 200
  } catch (error) {
    return false
  }
}

// Fetch Paystack transactions
export async function fetchPaystackTransactions(
  secretKey: string,
  startDate?: Date,
  endDate?: Date,
  page = 1,
  perPage = 50
) {
  try {
    const params: any = {
      page,
      perPage,
      status: 'success',
    }

    if (startDate) {
      params.from = startDate.toISOString().split('T')[0]
    }
    if (endDate) {
      params.to = endDate.toISOString().split('T')[0]
    }

    const response = await axios.get(`${PAYSTACK_BASE_URL}/transaction`, {
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
      params,
    })

    return response.data
  } catch (error) {
    console.error('Error fetching Paystack transactions:', error)
    throw error
  }
}

// Transform Paystack transaction to our format
export function transformPaystackTransaction(transaction: any) {
  return {
    sourceId: transaction.reference,
    amount: transaction.amount / 100, // Paystack amounts are in kobo
    currency: transaction.currency,
    description: transaction.metadata?.description || `Payment from ${transaction.customer?.email}`,
    status: transaction.status === 'success' ? 'SUCCESS' : 'FAILED',
    transactionDate: new Date(transaction.paid_at || transaction.created_at),
  }
}

// Get Paystack balance
export async function getPaystackBalance(secretKey: string) {
  try {
    const response = await axios.get(`${PAYSTACK_BASE_URL}/balance`, {
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
    })
    return response.data.data
  } catch (error) {
    console.error('Error fetching Paystack balance:', error)
    throw error
  }
}

// Create payment page
export async function createPaymentPage(secretKey: string, pageData: any) {
  try {
    const response = await axios.post(`${PAYSTACK_BASE_URL}/page`, pageData, {
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json',
      },
    })
    return response.data.data
  } catch (error) {
    console.error('Error creating payment page:', error)
    throw error
  }
}

// Send money (requires Transfer API access)
export async function sendMoney(secretKey: string, transferData: any) {
  try {
    const response = await axios.post(`${PAYSTACK_BASE_URL}/transfer`, transferData, {
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json',
      },
    })
    return response.data.data
  } catch (error) {
    console.error('Error sending money:', error)
    throw error
  }
}