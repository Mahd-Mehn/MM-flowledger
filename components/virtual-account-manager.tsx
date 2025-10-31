"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { 
  Building2, 
  Copy, 
  Plus, 
  CheckCircle,
  AlertCircle,
  CreditCard,
  Banknote
} from 'lucide-react'
import { toast } from 'sonner'

interface VirtualAccount {
  id: string
  bankName: string
  accountNumber: string
  accountName: string
  isActive: boolean
  createdAt: string
}

interface VirtualAccountManagerProps {
  hasPaystackKey: boolean
}

export default function VirtualAccountManager({ hasPaystackKey }: VirtualAccountManagerProps) {
  const [virtualAccounts, setVirtualAccounts] = useState<VirtualAccount[]>([])
  const [loading, setLoading] = useState(false)
  const [creating, setCreating] = useState(false)
  const [showCreateForm, setShowCreateForm] = useState(false)
  
  const [createForm, setCreateForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  })

  useEffect(() => {
    if (hasPaystackKey) {
      loadVirtualAccounts()
    }
  }, [hasPaystackKey])

  const loadVirtualAccounts = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/paystack/payment-links', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('flowledger_token')}`,
        },
      })

      const data = await response.json()
      if (data.success) {
        setVirtualAccounts(data.data.virtualAccounts || [])
      }
    } catch (error) {
      toast.error('Failed to load virtual accounts')
    } finally {
      setLoading(false)
    }
  }

  const createVirtualAccount = async () => {
    if (!createForm.firstName || !createForm.lastName || !createForm.email) {
      toast.error('Please fill in all required fields')
      return
    }

    try {
      setCreating(true)
      const response = await fetch('/api/paystack/create-virtual-account', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('flowledger_token')}`,
        },
        body: JSON.stringify(createForm),
      })

      const data = await response.json()
      if (data.success) {
        toast.success('Virtual account created successfully!')
        setShowCreateForm(false)
        setCreateForm({ firstName: '', lastName: '', email: '', phone: '' })
        loadVirtualAccounts()
      } else {
        toast.error(data.error || 'Failed to create virtual account')
      }
    } catch (error) {
      toast.error('Failed to create virtual account')
    } finally {
      setCreating(false)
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

  if (!hasPaystackKey) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Virtual Bank Accounts
          </CardTitle>
          <CardDescription>
            Create dedicated bank accounts for receiving NGN payments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              Connect your Paystack account first to create virtual bank accounts
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Virtual Bank Accounts
              </CardTitle>
              <CardDescription>
                Dedicated bank accounts for receiving NGN payments automatically
              </CardDescription>
            </div>
            {!showCreateForm && (
              <Button onClick={() => setShowCreateForm(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Account
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Create Form */}
          {showCreateForm && (
            <div className="p-4 border rounded-lg space-y-4">
              <h3 className="font-medium">Create Virtual Account</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    value={createForm.firstName}
                    onChange={(e) => setCreateForm({ ...createForm, firstName: e.target.value })}
                    placeholder="John"
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input
                    id="lastName"
                    value={createForm.lastName}
                    onChange={(e) => setCreateForm({ ...createForm, lastName: e.target.value })}
                    placeholder="Doe"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={createForm.email}
                    onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone (Optional)</Label>
                  <Input
                    id="phone"
                    value={createForm.phone}
                    onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                    placeholder="+234..."
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={createVirtualAccount} disabled={creating}>
                  {creating ? 'Creating...' : 'Create Account'}
                </Button>
                <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Virtual Accounts List */}
          {loading ? (
            <div className="text-center py-4">
              <p className="text-muted-foreground">Loading virtual accounts...</p>
            </div>
          ) : virtualAccounts.length > 0 ? (
            <div className="space-y-4">
              {virtualAccounts.map((account) => (
                <div key={account.id} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Banknote className="h-4 w-4 text-primary" />
                      <span className="font-medium">{account.bankName}</span>
                      <Badge variant={account.isActive ? "default" : "secondary"}>
                        {account.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm text-muted-foreground">Account Number</Label>
                      <div className="flex items-center gap-2 mt-1">
                        <Input 
                          value={account.accountNumber} 
                          readOnly 
                          className="font-mono"
                        />
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => copyToClipboard(account.accountNumber, 'Account number')}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    
                    <div>
                      <Label className="text-sm text-muted-foreground">Account Name</Label>
                      <div className="flex items-center gap-2 mt-1">
                        <Input 
                          value={account.accountName} 
                          readOnly 
                        />
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => copyToClipboard(account.accountName, 'Account name')}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-green-800">
                          Ready to Receive Payments
                        </p>
                        <p className="text-xs text-green-700 mt-1">
                          Share these details with clients. All payments will automatically 
                          appear in your FlowLedger dashboard and create HCS proofs.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Building2 className="h-8 w-8 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground mb-2">No virtual accounts yet</p>
              <p className="text-sm text-muted-foreground">
                Create a virtual account to receive NGN payments automatically
              </p>
            </div>
          )}

          {/* Benefits */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Virtual Account Benefits:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Instant payment notifications</li>
              <li>• Automatic FlowLedger tracking</li>
              <li>• HCS blockchain proof generation</li>
              <li>• No manual transaction entry needed</li>
              <li>• Professional bank account for clients</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}