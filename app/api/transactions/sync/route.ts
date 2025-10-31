import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth'
import { 
  fetchPaystackTransactions, 
  decryptPaystackKey, 
  transformPaystackTransaction 
} from '@/lib/paystack'
import { 
  fetchHederaUSDCTransactions, 
  transformHederaTransaction 
} from '@/lib/mirror-node'

async function handler(request: NextRequest, context: any, user: any) {
  try {
    const { startDate, endDate } = await request.json()
    
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // 30 days ago
    const end = endDate ? new Date(endDate) : new Date()

    const syncResults = {
      paystack: { synced: 0, errors: 0 },
      hedera: { synced: 0, errors: 0 },
    }

    // Sync Paystack transactions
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

    // Sync Hedera transactions
    try {
      const hederaTransactions = await fetchHederaUSDCTransactions(
        user.hederaAccountId,
        start,
        end
      )
      
      for (const transaction of hederaTransactions) {
        try {
          const transformedTx = transformHederaTransaction(transaction, user.hederaAccountId)
          
          if (transformedTx) {
            await prisma.transaction.upsert({
              where: {
                sourceId_source: {
                  sourceId: transformedTx.sourceId,
                  source: 'HEDERA',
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
                source: 'HEDERA',
                ...transformedTx,
              },
            })
            
            syncResults.hedera.synced++
          }
        } catch (error) {
          console.error('Error syncing Hedera transaction:', error)
          syncResults.hedera.errors++
        }
      }
    } catch (error) {
      console.error('Error fetching Hedera transactions:', error)
      syncResults.hedera.errors++
    }

    return NextResponse.json({
      success: true,
      syncResults,
      message: `Synced ${syncResults.paystack.synced + syncResults.hedera.synced} transactions`,
    })
  } catch (error) {
    console.error('Transaction sync error:', error)
    return NextResponse.json({ error: 'Failed to sync transactions' }, { status: 500 })
  }
}

export const POST = withAuth(handler)