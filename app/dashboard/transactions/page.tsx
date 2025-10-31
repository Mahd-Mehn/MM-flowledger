"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Search, Filter, Download, ArrowUpRight, Wallet } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function TransactionsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [filterPlatform, setFilterPlatform] = useState("all")

  // Mock transaction data - will be replaced with real API calls
  const allTransactions = [
    {
      id: "tx_001",
      platform: "Paystack",
      description: "Client Payment - Website Design",
      amount: "₦85,000",
      amountUSD: "$180",
      date: "2024-01-15",
      time: "14:30",
      status: "completed",
      reference: "PSK_2024_001",
      client: "Acme Corp",
    },
    {
      id: "tx_002",
      platform: "Hedera",
      description: "Freelance Project Payment",
      amount: "$250",
      amountUSD: "$250",
      date: "2024-01-15",
      time: "09:15",
      status: "completed",
      reference: "0.0.123456@1705315200.123456789",
      client: "Global Tech Ltd",
    },
    {
      id: "tx_003",
      platform: "Paystack",
      description: "Subscription Payment",
      amount: "₦15,000",
      amountUSD: "$32",
      date: "2024-01-14",
      time: "16:45",
      status: "completed",
      reference: "PSK_2024_002",
      client: "StartupHub",
    },
    {
      id: "tx_004",
      platform: "Hedera",
      description: "NFT Sale",
      amount: "$180",
      amountUSD: "$180",
      date: "2024-01-13",
      time: "11:20",
      status: "completed",
      reference: "0.0.123456@1705147200.987654321",
      client: "Crypto Collector",
    },
    {
      id: "tx_005",
      platform: "Paystack",
      description: "Consulting Fee",
      amount: "₦120,000",
      amountUSD: "$255",
      date: "2024-01-12",
      time: "10:00",
      status: "completed",
      reference: "PSK_2024_003",
      client: "Enterprise Solutions",
    },
    {
      id: "tx_006",
      platform: "Hedera",
      description: "Smart Contract Payment",
      amount: "$500",
      amountUSD: "$500",
      date: "2024-01-11",
      time: "13:30",
      status: "completed",
      reference: "0.0.123456@1704974400.456789123",
      client: "DeFi Protocol",
    },
  ]

  const filteredTransactions = allTransactions.filter((tx) => {
    const matchesSearch =
      tx.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.reference.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesPlatform = filterPlatform === "all" || tx.platform.toLowerCase() === filterPlatform.toLowerCase()

    return matchesSearch && matchesPlatform
  })

  const paystackTransactions = filteredTransactions.filter((tx) => tx.platform === "Paystack")
  const hederaTransactions = filteredTransactions.filter((tx) => tx.platform === "Hedera")

  const TransactionCard = ({ transaction }: { transaction: (typeof allTransactions)[0] }) => (
    <div className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center ${
              transaction.platform === "Paystack" ? "bg-primary/10 text-primary" : "bg-secondary/10 text-secondary"
            }`}
          >
            {transaction.platform === "Paystack" ? (
              <ArrowUpRight className="h-5 w-5" />
            ) : (
              <Wallet className="h-5 w-5" />
            )}
          </div>
          <div>
            <p className="font-semibold text-foreground">{transaction.description}</p>
            <p className="text-sm text-muted-foreground">{transaction.client}</p>
          </div>
        </div>
        <Badge
          variant={transaction.status === "completed" ? "default" : "secondary"}
          className="bg-green-100 text-green-800 hover:bg-green-100"
        >
          {transaction.status}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-muted-foreground">Amount</p>
          <p className="font-semibold text-foreground">{transaction.amount}</p>
          <p className="text-xs text-muted-foreground">{transaction.amountUSD} USD</p>
        </div>
        <div>
          <p className="text-muted-foreground">Platform</p>
          <p className="font-medium text-foreground">{transaction.platform}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Date & Time</p>
          <p className="font-medium text-foreground">{transaction.date}</p>
          <p className="text-xs text-muted-foreground">{transaction.time}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Reference</p>
          <p className="font-mono text-xs text-foreground truncate">{transaction.reference}</p>
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Transactions</h1>
        <p className="text-muted-foreground mt-1">View and manage all your income transactions</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{allTransactions.length}</div>
            <p className="text-xs text-muted-foreground mt-1">All time</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Paystack</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{paystackTransactions.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Fiat payments</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Hedera</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{hederaTransactions.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Crypto payments</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>All Transactions</CardTitle>
              <CardDescription>Search and filter your transaction history</CardDescription>
            </div>
            <Button variant="outline" className="sm:w-auto bg-transparent">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterPlatform} onValueChange={setFilterPlatform}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by platform" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Platforms</SelectItem>
                <SelectItem value="paystack">Paystack</SelectItem>
                <SelectItem value="hedera">Hedera</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="all">All ({filteredTransactions.length})</TabsTrigger>
              <TabsTrigger value="paystack">Paystack ({paystackTransactions.length})</TabsTrigger>
              <TabsTrigger value="hedera">Hedera ({hederaTransactions.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="space-y-4 mt-6">
              {filteredTransactions.length > 0 ? (
                filteredTransactions.map((transaction) => (
                  <TransactionCard key={transaction.id} transaction={transaction} />
                ))
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No transactions found</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="paystack" className="space-y-4 mt-6">
              {paystackTransactions.length > 0 ? (
                paystackTransactions.map((transaction) => (
                  <TransactionCard key={transaction.id} transaction={transaction} />
                ))
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No Paystack transactions found</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="hedera" className="space-y-4 mt-6">
              {hederaTransactions.length > 0 ? (
                hederaTransactions.map((transaction) => (
                  <TransactionCard key={transaction.id} transaction={transaction} />
                ))
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No Hedera transactions found</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
