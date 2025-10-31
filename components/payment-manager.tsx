"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Send, 
  Link, 
  Copy, 
  ExternalLink, 
  CreditCard, 
  Wallet,
  AlertCircle,
  CheckCircle,
  DollarSign,
  Plus,
  Building2
} from 'lucide-react'
import { toast } from 'sonner'
import VirtualAccountManager from './virtual-account-manager'

interface PaymentLink {
  id: string
  url: string
  amount: number
  description: string
  isActive: boolean
  createdAt: string
}

interface PaymentManagerProps {
  hasPaystackKey: boolean
  hederaAccountId: string
  evmAddress: string
}

export default function PaymentManager({ 
  hasPaystackKey, 
  hederaAccountId, 
  evmAddress 
}: PaymentManagerProps) {
  const [activeTab, setActiveTab] = useState('receive')
  
  // Payment Link Creation State
  const [linkForm, setLinkForm] = useState({
    amount: '',
    description: '',
    customerEmail: '',
    customerName: '',
  })
  const [creatingLink, setCreatingLink] = useState(false)
  const [createdLink, setCreatedLink] = useState<string | null>(null)
  const [paymentLinks, setPaymentLinks] = useState<PaymentLink[]>([])

  // USDC Send State
  const [sendForm, setSendForm] = useState({
    recipientAccountId: '',
    amount: '',
    memo: '',
  })
  const [sendingUSDC, setSendingUSDC] = useState(false)

  const createPaymentLink = async () => {
    if (!hasPaystackKey) {
      toast.error('Please connect your Paystack account first')
      return
    }

    if (!linkForm.amount || !linkForm.description) {
      toast.error('Amount and description are required')
      return
    }

    try {
      setCreatingLink(true)
      const response = await fetch('/api/paystack/create-link', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('flowledger_token')}`,
        },
        body: JSON.stringify(linkForm),
      })

      const data = await response.json()
      if (data.success) {
        setCreatedLink(data.data.paymentUrl)
        toast.success('Payment link created successfully!')
        loadPaymentLinks() // Refresh the list
      } else {
        toast.error(data.error || 'Failed to create payment link')
      }
    } catch (error) {
      toast.error('Failed to create payment link')
    } finally {
      setCreatingLink(false)
    }
  }

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(`${label} copied to clipboard`)
    } catch (error) {
      toast.error('Failed to copy to clipboard')
    }
  }

  const loadPaymentLinks = async () => {
    if (!hasPaystackKey) return
    
    try {
      const response = await fetch('/api/paystack/payment-links', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('flowledger_token')}`,
        },
      })

      const data = await response.json()
      if (data.success) {
        setPaymentLinks(data.data.paymentLinks || [])
      }
    } catch (error) {
      console.error('Failed to load payment links:', error)
    }
  }

  // Load payment links on component mount
  React.useEffect(() => {
    loadPaymentLinks()
  }, [hasPaystackKey])

  const sendUSDC = async () => {
    if (!sendForm.recipientAccountId || !sendForm.amount) {
      toast.error('Recipient and amount are required')
      return
    }

    toast.info('For security, USDC sending should be done through your connected wallet directly')
    
    // In a real implementation, this would trigger a wallet transaction
    // For now, we'll show instructions
  }

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="receive">Receive</TabsTrigger>
          <TabsTrigger value="virtual">Virtual Accounts</TabsTrigger>
          <TabsTrigger value="send">Send</TabsTrigger>
          <TabsTrigger value="links">Payment Links</TabsTrigger>
        </TabsList>

        {/* Receive Payments Tab */}
        <TabsContent value="receive" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Your Payment Addresses
              </CardTitle>
              <CardDescription>
                Share these with clients to receive payments
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* NGN Payments */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-primary" />
                  <h3 className="font-medium">Nigerian Clients (NGN)</h3>
                  <Badge variant={hasPaystackKey ? "default" : "secondary"}>
                    {hasPaystackKey ? "Ready" : "Setup Required"}
                  </Badge>
                </div>
                
                {hasPaystackKey ? (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-800 mb-2">
                      ✅ Paystack connected! Clients can pay you via:
                    </p>
                    <ul className="text-sm text-green-700 space-y-1">
                      <li>• Bank Transfer (Free)</li>
                      <li>• Debit/Credit Cards</li>
                      <li>• USSD (*737#)</li>
                      <li>• Mobile Money</li>
                    </ul>
                  </div>
                ) : (
                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800">
                      Connect your Paystack account in Settings to receive NGN payments
                    </p>
                  </div>
                )}
              </div>

              {/* USDC Payments */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Wallet className="h-4 w-4 text-primary" />
                  <h3 className="font-medium">Global Clients (USDC)</h3>
                  <Badge variant="default">Ready</Badge>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <Label className="text-sm font-medium">Hedera Account ID</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Input value={hederaAccountId} readOnly className="font-mono" />
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => copyToClipboard(hederaAccountId, 'Account ID')}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm font-medium">EVM Address</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Input value={evmAddress} readOnly className="font-mono text-xs" />
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => copyToClipboard(evmAddress, 'EVM Address')}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800">
                      💡 Global clients can send USDC to either address above. 
                      Payments appear instantly in your dashboard.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Virtual Accounts Tab */}
        <TabsContent value="virtual">
          <VirtualAccountManager hasPaystackKey={hasPaystackKey} />
        </TabsContent>

        {/* Send Payments Tab */}
        <TabsContent value="send" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Send NGN */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Send NGN
                </CardTitle>
                <CardDescription>
                  Send Naira to Nigerian bank accounts
                </CardDescription>
              </CardHeader>
              <CardContent>
                {hasPaystackKey ? (
                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-yellow-800">
                          NGN Sending Coming Soon
                        </p>
                        <p className="text-xs text-yellow-700 mt-1">
                          This feature requires Paystack Transfer API integration and 
                          proper business verification for sending money.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <p className="text-sm text-gray-600">
                      Connect your Paystack account first to enable NGN sending
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Send USDC */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="h-5 w-5" />
                  Send USDC
                </CardTitle>
                <CardDescription>
                  Send USDC to any Hedera account
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="recipient">Recipient Account ID</Label>
                  <Input
                    id="recipient"
                    placeholder="0.0.123456"
                    value={sendForm.recipientAccountId}
                    onChange={(e) => setSendForm({ ...sendForm, recipientAccountId: e.target.value })}
                  />
                </div>
                
                <div>
                  <Label htmlFor="amount">Amount (USDC)</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="0.00"
                    value={sendForm.amount}
                    onChange={(e) => setSendForm({ ...sendForm, amount: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="memo">Memo (Optional)</Label>
                  <Input
                    id="memo"
                    placeholder="Payment for services"
                    value={sendForm.memo}
                    onChange={(e) => setSendForm({ ...sendForm, memo: e.target.value })}
                  />
                </div>

                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-xs text-blue-800">
                    💡 For security, USDC sending is done through your connected wallet. 
                    This will open your wallet to confirm the transaction.
                  </p>
                </div>

                <Button onClick={sendUSDC} disabled={sendingUSDC} className="w-full">
                  {sendingUSDC ? (
                    <>Sending...</>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Send USDC
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Payment Links Tab */}
        <TabsContent value="links" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Link className="h-5 w-5" />
                Create Payment Link
              </CardTitle>
              <CardDescription>
                Generate shareable payment links for your clients
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {hasPaystackKey ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="amount">Amount (NGN)</Label>
                      <Input
                        id="amount"
                        type="number"
                        placeholder="5000"
                        value={linkForm.amount}
                        onChange={(e) => setLinkForm({ ...linkForm, amount: e.target.value })}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="customerEmail">Customer Email (Optional)</Label>
                      <Input
                        id="customerEmail"
                        type="email"
                        placeholder="client@example.com"
                        value={linkForm.customerEmail}
                        onChange={(e) => setLinkForm({ ...linkForm, customerEmail: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Input
                      id="description"
                      placeholder="Website design project"
                      value={linkForm.description}
                      onChange={(e) => setLinkForm({ ...linkForm, description: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="customerName">Customer Name (Optional)</Label>
                    <Input
                      id="customerName"
                      placeholder="John Doe"
                      value={linkForm.customerName}
                      onChange={(e) => setLinkForm({ ...linkForm, customerName: e.target.value })}
                    />
                  </div>

                  <Button onClick={createPaymentLink} disabled={creatingLink} className="w-full">
                    {creatingLink ? (
                      <>Creating...</>
                    ) : (
                      <>
                        <Plus className="h-4 w-4 mr-2" />
                        Create Payment Link
                      </>
                    )}
                  </Button>

                  {createdLink && (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span className="font-medium text-green-800">Payment Link Created!</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Input value={createdLink} readOnly className="text-sm" />
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => copyToClipboard(createdLink, 'Payment link')}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => window.open(createdLink, '_blank')}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Existing Payment Links */}
                  {paymentLinks.length > 0 && (
                    <div className="mt-6">
                      <h3 className="font-medium mb-4">Your Payment Links</h3>
                      <div className="space-y-3">
                        {paymentLinks.map((link) => (
                          <div key={link.id} className="p-4 border rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <div>
                                <p className="font-medium">{link.description}</p>
                                <p className="text-sm text-muted-foreground">
                                  ₦{link.amount.toLocaleString()} • Created {new Date(link.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                              <Badge variant={link.isActive ? "default" : "secondary"}>
                                {link.isActive ? "Active" : "Inactive"}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-2">
                              <Input value={link.url} readOnly className="text-sm" />
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => copyToClipboard(link.url, 'Payment link')}
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => window.open(link.url, '_blank')}
                              >
                                <ExternalLink className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    Connect your Paystack account in Settings to create payment links
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}