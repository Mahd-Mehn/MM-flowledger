"use client"

import { useState } from "react"
import { useAccount } from "wagmi"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { User, Wallet, Bell, Shield, LinkIcon, Save } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export default function SettingsPage() {
  const { address, chain } = useAccount()
  const [isSaving, setIsSaving] = useState(false)

  // Profile settings state
  const [fullName, setFullName] = useState("John Doe")
  const [email, setEmail] = useState("john@example.com")
  const [businessName, setBusinessName] = useState("Freelance Design Studio")

  // Notification settings state
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [transactionAlerts, setTransactionAlerts] = useState(true)
  const [monthlyReports, setMonthlyReports] = useState(true)

  // Integration settings state
  const [paystackConnected, setPaystackConnected] = useState(false)
  const [paystackKey, setPaystackKey] = useState("")

  const handleSaveProfile = async () => {
    setIsSaving(true)
    // Simulate API call
    setTimeout(() => {
      setIsSaving(false)
      alert("Profile updated successfully!")
    }, 1000)
  }

  const handleConnectPaystack = async () => {
    // Simulate Paystack connection
    setPaystackConnected(true)
    alert("Paystack connected successfully!")
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account and integration settings</p>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="profile">
            <User className="h-4 w-4 mr-2" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="wallet">
            <Wallet className="h-4 w-4 mr-2" />
            Wallet
          </TabsTrigger>
          <TabsTrigger value="integrations">
            <LinkIcon className="h-4 w-4 mr-2" />
            Integrations
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="h-4 w-4 mr-2" />
            Notifications
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your personal and business information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="businessName">Business Name (Optional)</Label>
                <Input
                  id="businessName"
                  placeholder="Your business or freelance name"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                />
              </div>

              <Button onClick={handleSaveProfile} disabled={isSaving}>
                {isSaving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Wallet Tab */}
        <TabsContent value="wallet" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Connected Wallet</CardTitle>
              <CardDescription>Manage your Hedera wallet connection</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 border border-border rounded-lg bg-muted/50">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-secondary/10 text-secondary flex items-center justify-center">
                      <Wallet className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">Hedera Wallet</p>
                      <p className="text-sm text-muted-foreground">Connected via Reown</p>
                    </div>
                  </div>
                  <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Connected</Badge>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Wallet Address</span>
                    <span className="font-mono text-foreground">
                      {address?.slice(0, 6)}...{address?.slice(-4)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Network</span>
                    <span className="text-foreground">{chain?.name || "Hedera"}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 border border-border rounded-lg">
                <div className="flex items-start gap-3">
                  <Shield className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-medium text-foreground mb-1">Security Notice</h4>
                    <p className="text-sm text-muted-foreground">
                      Your wallet is secured by Reown. FlowLedger never has access to your private keys or funds. All
                      transactions require your explicit approval.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integrations Tab */}
        <TabsContent value="integrations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Payment Integrations</CardTitle>
              <CardDescription>Connect your payment platforms to track income</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Paystack Integration */}
              <div className="p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                      <LinkIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">Paystack</p>
                      <p className="text-sm text-muted-foreground">Track fiat payments from Nigeria</p>
                    </div>
                  </div>
                  {paystackConnected ? (
                    <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Connected</Badge>
                  ) : (
                    <Badge variant="secondary">Not Connected</Badge>
                  )}
                </div>

                {!paystackConnected ? (
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor="paystackKey">Paystack Secret Key</Label>
                      <Input
                        id="paystackKey"
                        type="password"
                        placeholder="sk_live_..."
                        value={paystackKey}
                        onChange={(e) => setPaystackKey(e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">
                        Your secret key is encrypted and stored securely. We only use it to fetch your transaction data.
                      </p>
                    </div>
                    <Button onClick={handleConnectPaystack} disabled={!paystackKey}>
                      <LinkIcon className="h-4 w-4 mr-2" />
                      Connect Paystack
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">
                      Paystack is connected and syncing your transactions automatically.
                    </p>
                    <Button variant="outline" size="sm">
                      Disconnect
                    </Button>
                  </div>
                )}
              </div>

              {/* Hedera Integration (Always Connected) */}
              <div className="p-4 border border-border rounded-lg bg-muted/50">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-secondary/10 text-secondary flex items-center justify-center">
                      <Wallet className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">Hedera Network</p>
                      <p className="text-sm text-muted-foreground">Track crypto payments on Hedera</p>
                    </div>
                  </div>
                  <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Connected</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  Hedera transactions are automatically tracked through your connected wallet.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Manage how you receive updates and alerts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="email-notifications">Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">Receive email updates about your account</p>
                </div>
                <Switch id="email-notifications" checked={emailNotifications} onCheckedChange={setEmailNotifications} />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="transaction-alerts">Transaction Alerts</Label>
                  <p className="text-sm text-muted-foreground">Get notified when you receive payments</p>
                </div>
                <Switch id="transaction-alerts" checked={transactionAlerts} onCheckedChange={setTransactionAlerts} />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="monthly-reports">Monthly Reports</Label>
                  <p className="text-sm text-muted-foreground">Receive monthly income summary reports</p>
                </div>
                <Switch id="monthly-reports" checked={monthlyReports} onCheckedChange={setMonthlyReports} />
              </div>

              <Button>
                <Save className="h-4 w-4 mr-2" />
                Save Preferences
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
