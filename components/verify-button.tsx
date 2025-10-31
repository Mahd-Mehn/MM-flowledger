"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

interface VerifyButtonProps {
  reportId: string
}

export function VerifyButton({ reportId }: VerifyButtonProps) {
  const [isVerifying, setIsVerifying] = useState(false)
  const router = useRouter()

  const handleVerify = async () => {
    setIsVerifying(true)
    
    try {
      const response = await fetch('/api/reports/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reportId }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to verify report')
      }

      toast.success('Report successfully verified on Hedera Consensus Service!')
      
      // Refresh the page to show the updated verification status
      router.refresh()
      
    } catch (error) {
      console.error('Error verifying report:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to verify report')
    } finally {
      setIsVerifying(false)
    }
  }

  return (
    <Button 
      onClick={handleVerify} 
      disabled={isVerifying}
      variant="default"
    >
      {isVerifying ? (
        <>
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          Verifying on Hedera...
        </>
      ) : (
        <>
          <CheckCircle2 className="h-4 w-4 mr-2" />
          Verify on Hedera
        </>
      )}
    </Button>
  )
}