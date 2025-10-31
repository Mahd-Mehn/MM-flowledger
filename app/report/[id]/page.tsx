import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import { ExternalLink, FileText, Shield, Calendar, DollarSign, CheckCircle2 } from 'lucide-react'
import { VerifyButton } from '../../../components/verify-button'

interface ReportPageProps {
  params: {
    id: string
  }
}

export default async function ReportPage({ params }: ReportPageProps) {
  const report = await prisma.incomeReport.findUnique({
    where: { shareableLink: params.id },
    include: {
      user: {
        select: {
          hederaAccountId: true,
          evmAddress: true,
        },
      },
    },
  })

  if (!report) {
    notFound()
  }

  const formatCurrency = (amount: number, currency: string) => {
    if (currency === 'NGN') {
      return `₦${amount.toLocaleString()}`
    }
    return `$${amount.toFixed(2)}`
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const hcsExplorerUrl = report.hcsTransactionId 
    ? `https://hashscan.io/${process.env.NEXT_PUBLIC_HEDERA_NETWORK}/transaction/${report.hcsTransactionId}`
    : null

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <FileText className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Income Verification Report</h1>
          </div>
          <p className="text-muted-foreground">
            Verifiable proof of income powered by FlowLedger
          </p>
        </div>

        {/* Report Details */}
        <div className="space-y-6">
          {/* Summary Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Income Summary
              </CardTitle>
              <CardDescription>
                Period: {formatDate(report.startDate)} - {formatDate(report.endDate)}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">
                    {formatCurrency(parseFloat(report.totalNGN.toString()), 'NGN')}
                  </div>
                  <div className="text-sm text-muted-foreground">Total NGN</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">
                    {formatCurrency(parseFloat(report.totalUSD.toString()), 'USD')}
                  </div>
                  <div className="text-sm text-muted-foreground">Total USD</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">
                    {report.transactionCount}
                  </div>
                  <div className="text-sm text-muted-foreground">Transactions</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Verification Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Verification Details
              </CardTitle>
              <CardDescription>
                This report is cryptographically verified on Hedera Consensus Service
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm font-medium text-muted-foreground">Account ID</div>
                  <div className="font-mono text-sm">{report.user.hederaAccountId}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-muted-foreground">Report Hash</div>
                  <div className="font-mono text-sm break-all">{report.reportHash}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-muted-foreground">Generated</div>
                  <div className="text-sm">{formatDate(report.createdAt)}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-muted-foreground">Status</div>
                  <Badge variant={report.hcsTransactionId ? 'default' : 'secondary'}>
                    {report.hcsTransactionId ? 'Verified on HCS' : 'Generated'}
                  </Badge>
                </div>
              </div>

              <div className="pt-4 flex gap-2">
                {hcsExplorerUrl ? (
                  <Button asChild variant="outline">
                    <a href={hcsExplorerUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View on Hedera Explorer
                    </a>
                  </Button>
                ) : (
                  <VerifyButton reportId={report.id} />
                )}
              </div>
            </CardContent>
          </Card>

          {/* About FlowLedger */}
          <Card>
            <CardHeader>
              <CardTitle>About FlowLedger</CardTitle>
              <CardDescription>
                This report was generated using FlowLedger, a unified income tracking platform
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                FlowLedger helps African freelancers and SMEs track, prove, and grow their income 
                from both traditional payment platforms (like Paystack) and blockchain networks (like Hedera). 
                All income reports are cryptographically verified and tamper-proof.
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">Paystack Integration</Badge>
                <Badge variant="outline">Hedera Blockchain</Badge>
                <Badge variant="outline">Tamper-Proof</Badge>
                <Badge variant="outline">Self-Owned Data</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Footer */}
          <div className="text-center text-sm text-muted-foreground">
            <p>
              This report is generated by FlowLedger and verified on Hedera Consensus Service.
              <br />
              For questions about this report, please contact the report owner.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}