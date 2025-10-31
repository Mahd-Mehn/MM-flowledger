"use client"

import type { ReactNode } from "react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { WagmiProvider, cookieToInitialState, type Config } from "wagmi"
import { wagmiAdapter, projectId, networks } from "@/config"
import { hedera } from "@reown/appkit/networks"
import { createAppKit } from "@reown/appkit/react" // Import createAppKit

const queryClient = new QueryClient()

if (!projectId) {
  throw new Error("Project ID is not defined")
}

const metadata = {
  name: "FlowLedger",
  description: "Track, Prove, and Grow Your Income - Unified dashboard for Paystack and Hedera payments",
  url: "https://flowledger.com", // origin must match your domain & subdomain
  icons: ["https://flowledger.com/icon.png"],
}

createAppKit({
  adapters: [wagmiAdapter],
  projectId,
  networks,
  defaultNetwork: hedera,
  metadata: metadata,
  features: {
    analytics: true,
    email: false,
    socials: [],
  },
})

export default function ContextProvider({
  children,
  cookies,
}: {
  children: ReactNode
  cookies: string | null
}) {
  const initialState = cookieToInitialState(wagmiAdapter.wagmiConfig as Config, cookies)

  return (
    <WagmiProvider config={wagmiAdapter.wagmiConfig as Config} initialState={initialState}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProvider>
  )
}
