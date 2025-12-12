"use client"

import dynamic from "next/dynamic"

// Dynamically import the map to avoid SSR issues
const LeafletMap = dynamic(() => import("@/components/map/leaflet-map").then((mod) => ({ default: mod.LeafletMap })), {
  ssr: false,
  loading: () => <div className="h-[600px] bg-gray-100 rounded-lg animate-pulse" />,
})

export default function LeafletMapClientWrapper({ requests }: { requests: any[] }) {
  return <LeafletMap requests={requests} height="600px" />
}
