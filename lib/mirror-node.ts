import axios from 'axios'
import { MIRROR_NODE_URL, HEDERA_USDC_TOKEN_ID } from './hedera'

// Fetch USDC transactions for a Hedera account
export async function fetchHederaUSDCTransactions(
  accountId: string,
  startDate?: Date,
  endDate?: Date
) {
  try {
    const params: any = {
      'account.id': accountId,
      'token.id': HEDERA_USDC_TOKEN_ID,
      transactiontype: 'CRYPTOTRANSFER',
      order: 'desc',
      limit: 100,
    }

    if (startDate) {
      params['timestamp'] = `gte:${Math.floor(startDate.getTime() / 1000)}`
    }
    if (endDate) {
      const endTimestamp = Math.floor(endDate.getTime() / 1000)
      params['timestamp'] = startDate 
        ? `${params['timestamp']}&lte:${endTimestamp}`
        : `lte:${endTimestamp}`
    }

    const response = await axios.get(`${MIRROR_NODE_URL}/api/v1/transactions`, {
      params,
    })

    return response.data.transactions || []
  } catch (error) {
    console.error('Error fetching Hedera transactions:', error)
    throw error
  }
}

// Get account balance for USDC
export async function getHederaUSDCBalance(accountId: string) {
  try {
    const response = await axios.get(
      `${MIRROR_NODE_URL}/api/v1/accounts/${accountId}/tokens`,
      {
        params: {
          'token.id': HEDERA_USDC_TOKEN_ID,
        },
      }
    )

    const tokens = response.data.tokens || []
    const usdcToken = tokens.find((token: any) => token.token_id === HEDERA_USDC_TOKEN_ID)
    
    return usdcToken ? parseFloat(usdcToken.balance) / Math.pow(10, usdcToken.decimals || 6) : 0
  } catch (error) {
    console.error('Error fetching USDC balance:', error)
    return 0
  }
}

// Transform Hedera transaction to our format
export function transformHederaTransaction(transaction: any, accountId: string) {
  // Find the token transfer that credits our account
  const tokenTransfers = transaction.token_transfers || []
  const relevantTransfer = tokenTransfers.find(
    (transfer: any) => 
      transfer.account === accountId && 
      transfer.token_id === HEDERA_USDC_TOKEN_ID &&
      transfer.amount > 0
  )

  if (!relevantTransfer) return null

  // Generate more meaningful descriptions based on transaction memo or amount
  let description = 'USDC Payment'
  const amount = Math.abs(relevantTransfer.amount) / Math.pow(10, 6)
  
  // Try to get memo from transaction
  if (transaction.memo_base64) {
    try {
      const memo = Buffer.from(transaction.memo_base64, 'base64').toString('utf8')
      if (memo && memo.trim()) {
        description = memo.trim()
      }
    } catch (error) {
      // Ignore memo decode errors
    }
  }
  
  // If no memo, generate description based on amount patterns
  if (description === 'USDC Payment') {
    if (amount >= 1000) {
      description = 'Large Contract Payment'
    } else if (amount >= 500) {
      description = 'Project Milestone Payment'
    } else if (amount >= 100) {
      description = 'Service Payment'
    } else {
      description = 'USDC Transfer'
    }
  }

  // Add sender info if available
  const senderTransfer = tokenTransfers.find(
    (transfer: any) => 
      transfer.account !== accountId && 
      transfer.token_id === HEDERA_USDC_TOKEN_ID &&
      transfer.amount < 0
  )
  
  if (senderTransfer) {
    description += ` - from ${senderTransfer.account}`
  }

  return {
    sourceId: transaction.transaction_id,
    amount,
    currency: 'USDC',
    description,
    status: transaction.result === 'SUCCESS' ? 'SUCCESS' : 'FAILED',
    transactionDate: new Date(parseFloat(transaction.consensus_timestamp) * 1000),
  }
}