const { 
  Client, 
  AccountId, 
  PrivateKey, 
  TopicCreateTransaction,
  Hbar 
} = require('@hashgraph/sdk')

async function createHCSTopic() {
  try {
    // Use your Hedera credentials
    const operatorId = process.env.HEDERA_OPERATOR_ID || "0.0.7150342"
    const operatorKey = process.env.HEDERA_OPERATOR_KEY || "0xcdcbcfd272286b06de6d3ebd1a5c41216c2f0d515782b07139ffc71beabca1d0"
    
    console.log('Creating HCS topic with operator:', operatorId)
    
    const client = Client.forTestnet()
    client.setOperator(AccountId.fromString(operatorId), PrivateKey.fromStringECDSA(operatorKey))
    
    // Create the topic
    const transaction = new TopicCreateTransaction()
      .setTopicMemo("FlowLedger Income Reports")
      .setMaxTransactionFee(new Hbar(1))
    
    const response = await transaction.execute(client)
    const receipt = await response.getReceipt(client)
    
    const topicId = receipt.topicId.toString()
    
    console.log('✅ HCS Topic created successfully!')
    console.log('Topic ID:', topicId)
    console.log('Update your .env.local file with:')
    console.log(`NEXT_PUBLIC_HCS_TOPIC_ID="${topicId}"`)
    
    return topicId
    
  } catch (error) {
    console.error('❌ Failed to create HCS topic:', error.message)
    console.error('Using fallback topic ID: 0.0.7150343')
  }
}

// Load environment variables
require('dotenv').config({ path: '.env.local' })
createHCSTopic()