import {
  Client,
  AccountId,
  PrivateKey,
  TopicMessageSubmitTransaction,
  TopicId,
  Hbar,
} from '@hashgraph/sdk'

// Hedera client configuration
export function getHederaClient() {
  const network = process.env.NEXT_PUBLIC_HEDERA_NETWORK || 'testnet'
  const operatorId = process.env.HEDERA_OPERATOR_ID
  const operatorKey = process.env.HEDERA_OPERATOR_KEY

  if (!operatorId || !operatorKey) {
    throw new Error('Hedera operator credentials not configured')
  }

  const client = network === 'mainnet' ? Client.forMainnet() : Client.forTestnet()
  client.setOperator(AccountId.fromString(operatorId), PrivateKey.fromStringECDSA(operatorKey))

  return client
}

// Submit income report hash to HCS
export async function submitIncomeReportToHCS(reportHash: string, userId: string) {
  const client = getHederaClient()
  const topicId = process.env.NEXT_PUBLIC_HCS_TOPIC_ID

  if (!topicId) {
    throw new Error('HCS Topic ID not configured')
  }

  const message = JSON.stringify({
    type: 'income_report',
    userId,
    reportHash,
    timestamp: new Date().toISOString(),
  })

  const transaction = new TopicMessageSubmitTransaction()
    .setTopicId(TopicId.fromString(topicId))
    .setMessage(message)
    .setMaxTransactionFee(new Hbar(1))

  const response = await transaction.execute(client)
  const receipt = await response.getReceipt(client)

  return {
    transactionId: response.transactionId.toString(),
    status: receipt.status.toString(),
    topicSequenceNumber: receipt.topicSequenceNumber?.toString(),
  }
}

// Convert EVM address to Hedera account ID (simplified)
export function evmAddressToAccountId(evmAddress: string): string {
  // This is a simplified conversion - in production you'd use the actual mapping
  // For now, we'll use a placeholder format
  const addressNum = parseInt(evmAddress.slice(-8), 16)
  return `0.0.${addressNum}`
}

// Hedera Mirror Node API base URL
export const MIRROR_NODE_URL = process.env.NEXT_PUBLIC_HEDERA_NETWORK === 'mainnet' 
  ? 'https://mainnet-public.mirrornode.hedera.com'
  : 'https://testnet.mirrornode.hedera.com'

// USDC Token ID on Hedera (testnet)
export const HEDERA_USDC_TOKEN_ID = '0.0.429274' // This is testnet USDC