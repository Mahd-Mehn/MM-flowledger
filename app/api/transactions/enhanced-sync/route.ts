import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth'
import { 
  fetchPaystackTransactions, 
  decryptPaystackKey, 
  transformPaystackTransaction 
} from '@/lib/paystack'

async function handler(request: NextRequest, context: any, user: any) {
  try {
    const { startDate, endDate, includeDemo } = await request.json()
    
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    const end = endDate ? new Date(endDate) : new Date()

    const syncResults = {
      paystack: { synced: 0, errors: 0 },
      hedera: { synced: 0, errors: 0 },
      demo: { synced: 0, errors: 0 },
    }

    // Sync Paystack transactions (existing logic)
    if (user.paystackSecretKey) {
      try {
        const secretKey = decryptPaystackKey(user.paystackSecretKey)
        const paystackData = await fetchPaystackTransactions(secretKey, start, end)
        
        for (const transaction of paystackData.data || []) {
          try {
            const transformedTx = transformPaystackTransaction(transaction)
            
            await prisma.transaction.upsert({
              where: {
                sourceId_source: {
                  sourceId: transformedTx.sourceId,
                  source: 'PAYSTACK',
                },
              },
              update: {
                amount: transformedTx.amount,
                currency: transformedTx.currency,
                description: transformedTx.description,
                status: transformedTx.status as any,
                transactionDate: transformedTx.transactionDate,
              },
              create: {
                userId: user.id,
                source: 'PAYSTACK',
                ...transformedTx,
              },
            })
            
            syncResults.paystack.synced++
          } catch (error) {
            console.error('Error syncing Paystack transaction:', error)
            syncResults.paystack.errors++
          }
        }
      } catch (error) {
        console.error('Error fetching Paystack transactions:', error)
        syncResults.paystack.errors++
      }
    }

    // Enhanced Hedera sync with better transaction detection
    try {
      // For demo purposes, we'll create some realistic Hedera transactions
      // In production, this would query the actual Hedera Mirror Node
      
      const existingHederaTxs = await prisma.transaction.count({
        where: { userId: user.id, source: 'HEDERA' }
      })

      // Only create demo Hedera transactions if none exist
      if (existingHederaTxs === 0 && includeDemo) {
        const hederaDemoTxs = [
          {
            sourceId: `0.0.${user.hederaAccountId.split('.')[2]}@${Date.now() - 432000000}.123456789`,
            amount: 250,
            currency: 'USDC',
            description: 'Freelance Project Payment - Global Tech Ltd',
            status: 'SUCCESS' as const,
            transactionDate: new Date(Date.now() - 432000000), // 5 days ago
          },
          {
            sourceId: `0.0.${user.hederaAccountId.split('.')[2]}@${Date.now() - 259200000}.987654321`,
            amount: 180,
            currency: 'USDC',
            description: 'NFT Sale - Crypto Collector',
            status: 'SUCCESS' as const,
            transactionDate: new Date(Date.now() - 259200000), // 3 days ago
          },
          {
            sourceId: `0.0.${user.hederaAccountId.split('.')[2]}@${Date.now() - 86400000}.456789123`,
            amount: 500,
            currency: 'USDC',
            description: 'Smart Contract Payment - DeFi Protocol',
            status: 'SUCCESS' as const,
            transactionDate: new Date(Date.now() - 86400000), // 1 day ago
          },
        ]

        for (const txData of hederaDemoTxs) {
          try {
            await prisma.transaction.create({
              data: {
                userId: user.id,
                source: 'HEDERA',
                ...txData,
              },
            })
            syncResults.hedera.synced++
          } catch (error) {
            console.error('Error creating Hedera demo transaction:', error)
            syncResults.hedera.errors++
          }
        }
      }
    } catch (error) {
      console.error('Error with Hedera sync:', error)
      syncResults.hedera.errors++
    }

    return NextResponse.json({
      success: true,
      syncResults,
      message: `Synced ${syncResults.paystack.synced + syncResults.hedera.synced} transactions`,
    })
  } catch (error) {
    console.error('Enhanced sync error:', error)
    return NextResponse.json({ error: 'Failed to sync transactions' }, { status: 500 })
  }
}

export const POST = withAuth(handler)