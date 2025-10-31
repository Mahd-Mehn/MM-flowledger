"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { FileText, Download, Share2, CheckCircle2, DollarSign, Shield } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function ProofOfIncomePage() {
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedProof, setGeneratedProof] = useState<any>(null)
  const [dateRange, setDateRange] = useState("last-30-days")
  const [purpose, setPurpose] = useState("")

  const handleGenerateProof = async () => {
    setIsGenerating(true)
    // Simulate API call to generate proof
    setTimeout(() => {
      setGeneratedProof({
        id: "PROOF_2024_001",
        dateGenerated: new Date().toISOString(),
        dateRange: dateRange,
        totalIncome: "₦450,000",
        totalIncomeUSD: "$955",
        transactionCount: 47,
        hederaHash: "0.0.123456@1705315200.123456789",
        verified: true,
      })
      setIsGenerating(false)
    }, 2000)
  }

  const previousProofs = [
    {
      id: "PROOF_2024_001",
      purpose: "Visa Application",
      dateGenerated: "2024-01-10",
      dateRange: "Last 6 months",
      totalIncome: "₦2,450,000",
      status: "verified",
    },
    {
      id: "PROOF_2023_012",
      purpose: "Loan Application",
      dateGenerated: "2023-12-15",
      dateRange: "Last 12 months",
      totalIncome: "₦4,800,000",
      status: "verified",
    },
    {
      id: "PROOF_2023_011",
      purpose: "Apartment Rental",
      dateGenerated: "2023-11-20",
      dateRange: "Last 3 months",
      totalIncome: "₦850,000",
      status: "verified",
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Proof of Income</h1>
        <p className="text-muted-foreground mt-1">Generate verifiable income reports anchored on Hedera blockchain</p>
      </div>

      {/* Info Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <CardTitle className="text-sm font-medium">Tamper-Proof</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              All proofs are anchored on Hedera Consensus Service for immutable verification
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              <CardTitle className="text-sm font-medium">Low Cost</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Generate proofs for less than $0.01 per report on Hedera</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <CardTitle className="text-sm font-medium">Instant Verification</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Anyone can verify your proof using the Hedera transaction ID
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Generate New Proof */}
      <Card>
        <CardHeader>
          <CardTitle>Generate New Proof</CardTitle>
          <CardDescription>Create a verifiable income report for any purpose</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="date-range">Date Range</Label>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger id="date-range">
                  <SelectValue placeholder="Select date range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="last-30-days">Last 30 Days</SelectItem>
                  <SelectItem value="last-3-months">Last 3 Months</SelectItem>
                  <SelectItem value="last-6-months">Last 6 Months</SelectItem>
                  <SelectItem value="last-12-months">Last 12 Months</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="purpose">Purpose (Optional)</Label>
              <Input
                id="purpose"
                placeholder="e.g., Visa Application, Loan, Rental"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="Add any additional context or notes for this proof..."
              className="min-h-[100px]"
            />
          </div>

          <Button onClick={handleGenerateProof} disabled={isGenerating} className="w-full sm:w-auto">
            {isGenerating ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                Generating Proof...
              </>
            ) : (
              <>
                <FileText className="h-4 w-4 mr-2" />
                Generate Proof
              </>
            )}
          </Button>

          {generatedProof && (
            <div className="mt-6 p-6 border border-border rounded-lg bg-muted/50">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-foreground text-lg">Proof Generated Successfully!</h3>
                  <p className="text-sm text-muted-foreground mt-1">Your income proof has been anchored on Hedera</p>
                </div>
                <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Verified
                </Badge>
              </div>

              <div className="grid gap-4 md:grid-cols-2 mb-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Proof ID</p>
                  <p className="font-mono text-sm text-foreground">{generatedProof.id}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Date Generated</p>
                  <p className="text-sm text-foreground">{new Date(generatedProof.dateGenerated).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Total Income</p>
                  <p className="text-lg font-semibold text-foreground">{generatedProof.totalIncome}</p>
                  <p className="text-xs text-muted-foreground">{generatedProof.totalIncomeUSD} USD</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Transactions</p>
                  <p className="text-lg font-semibold text-foreground">{generatedProof.transactionCount}</p>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-xs text-muted-foreground mb-1">Hedera Transaction Hash</p>
                <p className="font-mono text-xs text-foreground bg-background p-2 rounded border border-border break-all">
                  {generatedProof.hederaHash}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button variant="default">
                  <Download className="h-4 w-4 mr-2" />
                  Download PDF
                </Button>
                <Button variant="outline">
                  <Share2 className="h-4 w-4 mr-2" />
                  Share Link
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => {
                    // This would need to be implemented with actual report ID
                    // For now, just show a message
                    alert('This feature is available on individual report pages. Generate a new report to verify it on Hedera.')
                  }}
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Verify on Hedera
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Previous Proofs */}
      <Card>
        <CardHeader>
          <CardTitle>Previous Proofs</CardTitle>
          <CardDescription>View and manage your previously generated income proofs</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {previousProofs.map((proof) => (
              <div
                key={proof.id}
                className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors flex items-center justify-between"
              >
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold text-foreground">{proof.purpose}</p>
                      <Badge className="bg-green-100 text-green-800 hover:bg-green-100 text-xs">{proof.status}</Badge>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                      <div>
                        <p className="text-muted-foreground text-xs">Proof ID</p>
                        <p className="font-mono text-xs text-foreground">{proof.id}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">Date Range</p>
                        <p className="text-foreground">{proof.dateRange}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">Total Income</p>
                        <p className="font-semibold text-foreground">{proof.totalIncome}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">Generated</p>
                        <p className="text-foreground">{proof.dateGenerated}</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm">
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
