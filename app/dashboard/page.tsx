"use client"

import { useState, useEffect } from 'react'
import { useAccount, useDisconnect } from 'wagmi'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Wallet, 
  CreditCard, 
  TrendingUp, 
  FileText, 
  RefreshCw, 
  ExternalLink,
  AlertCircle,
  CheckCircle,
  DollarSign,
  Calendar,
  Plus
} from 'lucide-react'
import { toast } from 'sonner'
import PaymentManager from '@/components/payment-manager'

interface Transaction {
  id: string
  source: 'PAYSTACK' | 'HEDERA'
  amount: number
  currency: string
  description: string
  transactionDate: string
  status: string
}

interface DashboardData {
  transactions: Transaction[]
  totals: Record<string, number>
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export default function Dashboard() {
  const { address, isConnected } = useAccount()
  const { disconnect } = useDisconnect()
  
  const [authToken, setAuthToken] = useState<string | null>(null)
  const [user, setUser] = useState<any>(null)
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(false)
  const [paystackKey, setPaystackKey] = useState('')
  const [connectingPaystack, setConnectingPaystack] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [generatingReport, setGeneratingReport] = useState(false)
  const [creatingDemo, setCreatingDemo] = useState(false)

  // Authenticate user when wallet connects
  useEffect(() => {
    if (isConnected && address && !authToken) {
      authenticateUser()
    }
  }, [isConnected, address])

  // Load dashboard data when authenticated
  useEffect(() => {
    if (authToken) {
      loadDashboardData()
    }
  }, [authToken])

  const authenticateUser = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/auth/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ evmAddress: address }),
      })

      const data = await response.json()
      if (data.success) {
        setAuthToken(data.token)
        setUser(data.user)
        localStorage.setItem('flowledger_token', data.token)
      } else {
        toast.error('Authentication failed')
      }
    } catch (error) {
      toast.error('Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/transactions', {
        headers: { 
          'Authorization': `Bearer ${authToken}`,
        },
      })

      const data = await response.json()
      if (data.success) {
        setDashboardData(data.data)
      }
    } catch (error) {
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const connectPaystack = async () => {
    if (!paystackKey.trim()) {
      toast.error('Please enter your Paystack secret key')
      return
    }

    try {
      setConnectingPaystack(true)
      const response = await fetch('/api/paystack/connect', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`,
        },
        body: JSON.stringify({ secretKey: paystackKey }),
      })

      const data = await response.json()
      if (data.success) {
        toast.success('Paystack account connected successfully')
        setUser({ ...user, hasPaystackKey: true })
        setPaystackKey('')
      } else {
        toast.error(data.error || 'Failed to connect Paystack account')
      }
    } catch (error) {
      toast.error('Failed to connect Paystack account')
    } finally {
      setConnectingPaystack(false)
    }
  }

  const syncTransactions = async () => {
    try {
      setSyncing(true)
      const response = await fetch('/api/transactions/sync', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`,
        },
        body: JSON.stringify({}),
      })

      const data = await response.json()
      if (data.success) {
        toast.success(data.message)
        loadDashboardData()
      } else {
        toast.error('Failed to sync transactions')
      }
    } catch (error) {
      toast.error('Failed to sync transactions')
    } finally {
      setSyncing(false)
    }
  }

  const createDemoTransactions = async () => {
    try {
      setCreatingDemo(true)
      const response = await fetch('/api/transactions/create-demo', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${authToken}`,
        },
      })

      const data = await response.json()
      if (data.success) {
        toast.success('Demo transactions created successfully!')
        loadDashboardData()
      } else {
        toast.error('Failed to create demo transactions')
      }
    } catch (error) {
      toast.error('Failed to create demo transactions')
    } finally {
      setCreatingDemo(false)
    }
  }

  const generateReport = async () => {
    try {
      setGeneratingReport(true)
      const endDate = new Date()
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - 90) // Last 90 days

      const response = await fetch('/api/reports/generate', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        }),
      })

      const data = await response.json()
      if (data.success) {
        toast.success('Income report generated successfully')
        
        // Open shareable link in new tab
        if (data.data.shareableLink) {
          window.open(data.data.shareableLink, '_blank')
        }
      } else {
        toast.error('Failed to generate report')
      }
    } catch (error) {
      toast.error('Failed to generate report')
    } finally {
      setGeneratingReport(false)
    }
  }

  const formatCurrency = (amount: number, currency: string) => {
    if (currency === 'NGN') {
      return `₦${amount.toLocaleString()}`
    }
    return `$${amount.toFixed(2)}`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Connect Your Wallet</CardTitle>
            <CardDescription>
              Connect your wallet to access FlowLedger dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <w3m-button />
          </CardContent>
        </Card>
      </div>
    )
  }

  if (loading && !dashboardData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">FlowLedger Dashboard</h1>
            <p className="text-muted-foreground">
              Track, prove, and grow your income
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="flex items-center gap-2">
              <Wallet className="h-4 w-4" />
              {user?.hederaAccountId}
            </Badge>
            <Button variant="outline" onClick={() => disconnect()}>
              Disconnect
            </Button>
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="transactions">Transactions</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total NGN</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatCurrency(dashboardData?.totals?.NGN || 0, 'NGN')}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total USD</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatCurrency((dashboardData?.totals?.USD || 0) + (dashboardData?.totals?.USDC || 0), 'USD')}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Transactions</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {dashboardData?.pagination?.total || 0}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-4">
              <Button onClick={syncTransactions} disabled={syncing}>
                {syncing ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4 mr-2" />
                )}
                Sync Transactions
              </Button>

              <Button onClick={generateReport} disabled={generatingReport}>
                {generatingReport ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <FileText className="h-4 w-4 mr-2" />
                )}
                Generate Income Report
              </Button>

              <Button variant="outline" onClick={createDemoTransactions} disabled={creatingDemo}>
                {creatingDemo ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4 mr-2" />
                )}
                Add Demo Data
              </Button>
            </div>

            {/* Recent Transactions */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>
                  Your latest income transactions
                </CardDescription>
              </CardHeader>
              <CardContent>
                {dashboardData?.transactions?.length ? (
                  <div className="space-y-4">
                    {dashboardData.transactions.slice(0, 5).map((tx) => (
                      <div key={tx.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="p-2 rounded-full bg-primary/10">
                            {tx.source === 'PAYSTACK' ? (
                              <CreditCard className="h-4 w-4 text-primary" />
                            ) : (
                              <Wallet className="h-4 w-4 text-primary" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium">{tx.description}</p>
                            <p className="text-sm text-muted-foreground">
                              {formatDate(tx.transactionDate)} • {tx.source}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">
                            {formatCurrency(tx.amount, tx.currency)}
                          </p>
                          <Badge variant={tx.status === 'SUCCESS' ? 'default' : 'destructive'}>
                            {tx.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <AlertCircle className="h-8 w-8 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No transactions found</p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Connect your Paystack account and sync transactions to get started
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payments">
            <PaymentManager 
              hederaAccountId={user?.hederaAccountId || ''}
              evmAddress={user?.evmAddress || ''}
              hasPaystackKey={user?.hasPaystackKey || false}
            />
          </TabsContent>

          <TabsContent value="transactions">
            <Card>
              <CardHeader>
                <CardTitle>All Transactions</CardTitle>
                <CardDescription>
                  Complete history of your income transactions
                </CardDescription>
              </CardHeader>
              <CardContent>
                {dashboardData?.transactions?.length ? (
                  <div className="space-y-4">
                    {dashboardData.transactions.map((tx) => (
                      <div key={tx.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="p-2 rounded-full bg-primary/10">
                            {tx.source === 'PAYSTACK' ? (
                              <CreditCard className="h-4 w-4 text-primary" />
                            ) : (
                              <Wallet className="h-4 w-4 text-primary" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium">{tx.description}</p>
                            <p className="text-sm text-muted-foreground">
                              {formatDate(tx.transactionDate)} • {tx.source}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">
                            {formatCurrency(tx.amount, tx.currency)}
                          </p>
                          <Badge variant={tx.status === 'SUCCESS' ? 'default' : 'destructive'}>
                            {tx.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <AlertCircle className="h-8 w-8 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No transactions found</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <div className="space-y-6">
              {/* Paystack Connection */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Paystack Integration
                  </CardTitle>
                  <CardDescription>
                    Connect your Paystack account to sync NGN transactions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {user?.hasPaystackKey ? (
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="h-4 w-4" />
                      <span>Paystack account connected</span>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="paystack-key">Paystack Secret Key</Label>
                        <Input
                          id="paystack-key"
                          type="password"
                          placeholder="sk_test_..."
                          value={paystackKey}
                          onChange={(e) => setPaystackKey(e.target.value)}
                        />
                      </div>
                      <Button onClick={connectPaystack} disabled={connectingPaystack}>
                        {connectingPaystack ? (
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <CreditCard className="h-4 w-4 mr-2" />
                        )}
                        Connect Paystack
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Hedera Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Wallet className="h-5 w-5" />
                    Hedera Integration
                  </CardTitle>
                  <CardDescription>
                    Your Hedera account for USDC transactions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Account ID:</span>
                      <span className="text-sm">{user?.hederaAccountId}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">EVM Address:</span>
                      <span className="text-sm font-mono">{user?.evmAddress}</span>
                    </div>
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="h-4 w-4" />
                      <span className="text-sm">Connected via wallet</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}