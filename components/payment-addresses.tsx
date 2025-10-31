"use client"

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Copy, QrCode, Share2, CreditCard, Wallet } from 'lucide-react'
import { toast } from 'sonner'

interface PaymentAddressesProps {
  hederaAccountId: string
  evmAddress: string
  hasPaystackKey: boolean
}

export default function PaymentAddresses({ 
  hederaAccountId, 
  evmAddress, 
  hasPaystackKey 
}: PaymentAddressesProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null)

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedField(field)
      toast.success(`${field} copied to clipboard`)
      setTimeout(() => setCopiedField(null), 2000)
    } catch (error) {
      toast.error('Failed to copy to clipboard')
    }
  }

  const sharePaymentInfo = async () => {
    const shareText = `💰 Send me payments:

🇳🇬 For NGN (Naira):
Use Paystack - Contact me for payment link

🌍 For USDC (Global):
Hedera Address: ${evmAddress}
Account ID: ${hederaAccountId}

Powered by FlowLedger - Track, Prove, Grow Your Income`

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Payment Addresses - FlowLedger',
          text: shareText,
        })
      } catch (error) {
        // Fallback to clipboard
        copyToClipboard(shareText, 'Payment info')
      }
    } else {
      copyToClipboard(shareText, 'Payment info')
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Your Payment Addresses
          </CardTitle>
          <CardDescription>
            Share these addresses with clients to receive payments
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Paystack Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-primary" />
              <h3 className="font-medium">Nigerian Clients (NGN)</h3>
              <Badge variant={hasPaystackKey ? "default" : "secondary"}>
                {hasPaystackKey ? "Connected" : "Setup Required"}
              </Badge>
            </div>
            
            {hasPaystackKey ? (
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground mb-2">
                  Share your existing Paystack payment link with Nigerian clients:
                </p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 p-2 bg-background rounded text-sm">
                    https://paystack.com/pay/your-payment-link
                  </code>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => copyToClipboard('https://paystack.com/pay/your-payment-link', 'Paystack link')}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  💡 Use your actual Paystack payment link from your dashboard
                </p>
              </div>
            ) : (
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800">
                  Connect your Paystack account in Settings to enable NGN payments
                </p>
              </div>
            )}
          </div>

          {/* Hedera Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-primary" />
              <h3 className="font-medium">Global Clients (USDC)</h3>
              <Badge variant="default">Ready</Badge>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Hedera Account ID
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <code className="flex-1 p-2 bg-muted rounded text-sm font-mono">
                    {hederaAccountId}
                  </code>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => copyToClipboard(hederaAccountId, 'Account ID')}
                  >
                    {copiedField === 'Account ID' ? '✓' : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  EVM Address (for wallets)
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <code className="flex-1 p-2 bg-muted rounded text-sm font-mono break-all">
                    {evmAddress}
                  </code>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => copyToClipboard(evmAddress, 'EVM Address')}
                  >
                    {copiedField === 'EVM Address' ? '✓' : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">
                  💡 <strong>For global clients:</strong> They can send USDC to either address above. 
                  Payments will automatically appear in your FlowLedger dashboard.
                </p>
              </div>
            </div>
          </div>

          {/* Share Button */}
          <div className="pt-4 border-t">
            <Button onClick={sharePaymentInfo} className="w-full">
              <Share2 className="h-4 w-4 mr-2" />
              Share Payment Info
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Instructions Card */}
      <Card>
        <CardHeader>
          <CardTitle>How It Works</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-medium flex items-center gap-2">
                <CreditCard className="h-4 w-4" />
                Nigerian Payments
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Clients pay via Paystack (bank transfer, cards)</li>
                <li>• Payments sync automatically to FlowLedger</li>
                <li>• Receive NGN in your bank account</li>
              </ul>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium flex items-center gap-2">
                <Wallet className="h-4 w-4" />
                Global Payments
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Clients send USDC to your Hedera address</li>
                <li>• Payments appear in FlowLedger instantly</li>
                <li>• Access USDC in your connected wallet</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}