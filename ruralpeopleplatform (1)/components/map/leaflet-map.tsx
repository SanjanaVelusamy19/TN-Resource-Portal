"use client"

import { useEffect, useRef } from "react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"

// Fix for default markers in Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
})

interface MapRequest {
  id: string
  title: string
  description: string
  status: "pending" | "in_progress" | "completed" | "rejected"
  priority: "low" | "medium" | "high" | "urgent"
  location_lat: number | null
  location_lng: number | null
  location_address: string | null
  categories: { name: string; icon: string } | null
  districts: { name: string } | null
  profiles: { full_name: string } | null
  created_at: string
}

interface LeafletMapProps {
  requests: MapRequest[]
  center?: [number, number]
  zoom?: number
  height?: string
  onLocationSelect?: (lat: number, lng: number, address?: string) => void
  selectedLocation?: { lat: number; lng: number } | null
}

// Custom marker icons based on status
const createStatusIcon = (status: string, priority: string) => {
  const colors = {
    pending: "#f59e0b", // yellow
    in_progress: "#3b82f6", // blue
    completed: "#10b981", // green
    rejected: "#ef4444", // red
  }

  const size = priority === "urgent" ? 30 : priority === "high" ? 25 : 20

  return L.divIcon({
    html: `
      <div style="
        background-color: ${colors[status as keyof typeof colors]};
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          width: ${size - 10}px;
          height: ${size - 10}px;
          background-color: white;
          border-radius: 50%;
          opacity: 0.8;
        "></div>
      </div>
    `,
    className: "custom-marker",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

export function LeafletMap({
  requests,
  center = [11.1271, 78.6569], // Tamil Nadu center
  zoom = 7,
  height = "500px",
  onLocationSelect,
  selectedLocation,
}: LeafletMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.LayerGroup | null>(null)

  useEffect(() => {
    if (!mapRef.current) return

    const container = mapRef.current
    if (container.offsetWidth === 0 || container.offsetHeight === 0) {
      console.log("[v0] Map container not ready, retrying...")
      const timer = setTimeout(() => {
        if (container.offsetWidth > 0 && container.offsetHeight > 0) {
          initializeMap()
        }
      }, 100)
      return () => clearTimeout(timer)
    }

    initializeMap()

    function initializeMap() {
      if (!mapRef.current || mapInstanceRef.current) return

      try {
        // Initialize map with error handling
        const map = L.map(mapRef.current, {
          preferCanvas: true, // Better performance
          zoomControl: true,
          attributionControl: true,
        }).setView(center, zoom)

        mapInstanceRef.current = map

        // Add tile layer
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19,
        }).addTo(map)

        // Create markers layer group
        const markersGroup = L.layerGroup().addTo(map)
        markersRef.current = markersGroup

        setTimeout(() => {
          if (mapInstanceRef.current) {
            mapInstanceRef.current.invalidateSize()
          }
        }, 100)

        // Add click handler for location selection
        if (onLocationSelect) {
          map.on("click", async (e) => {
            const { lat, lng } = e.latlng

            // Reverse geocoding to get address (simplified)
            try {
              const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
              )
              const data = await response.json()
              const address = data.display_name || `${lat.toFixed(6)}, ${lng.toFixed(6)}`
              onLocationSelect(lat, lng, address)
            } catch (error) {
              onLocationSelect(lat, lng)
            }
          })
        }
      } catch (error) {
        console.error("[v0] Map initialization error:", error)
      }
    }

    return () => {
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove()
          mapInstanceRef.current = null
        } catch (error) {
          console.error("[v0] Map cleanup error:", error)
        }
      }
    }
  }, [center, zoom, onLocationSelect])

  // Update markers when requests change
  useEffect(() => {
    if (!markersRef.current) return

    // Clear existing markers
    markersRef.current.clearLayers()

    // Add markers for requests with location data
    requests.forEach((request) => {
      if (request.location_lat && request.location_lng) {
        const marker = L.marker([request.location_lat, request.location_lng], {
          icon: createStatusIcon(request.status, request.priority),
        })

        const popupContent = `
          <div style="min-width: 200px;">
            <h3 style="margin: 0 0 8px 0; font-size: 14px; font-weight: 600;">${request.title}</h3>
            <p style="margin: 0 0 8px 0; font-size: 12px; color: #666;">${request.description.substring(0, 100)}${request.description.length > 100 ? "..." : ""}</p>
            <div style="display: flex; gap: 8px; margin-bottom: 8px;">
              <span style="background: ${request.status === "pending" ? "#fef3c7" : request.status === "in_progress" ? "#dbeafe" : request.status === "completed" ? "#d1fae5" : "#fee2e2"}; color: ${request.status === "pending" ? "#92400e" : request.status === "in_progress" ? "#1e40af" : request.status === "completed" ? "#065f46" : "#991b1b"}; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: 500;">${request.status.replace("_", " ")}</span>
              <span style="background: #f3f4f6; color: #374151; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: 500;">${request.priority}</span>
            </div>
            <div style="font-size: 11px; color: #6b7280;">
              <div><strong>Category:</strong> ${request.categories?.name || "N/A"}</div>
              <div><strong>District:</strong> ${request.districts?.name || "N/A"}</div>
              <div><strong>Submitted by:</strong> ${request.profiles?.full_name || "N/A"}</div>
              ${request.location_address ? `<div><strong>Address:</strong> ${request.location_address}</div>` : ""}
            </div>
          </div>
        `

        marker.bindPopup(popupContent)
        markersRef.current?.addLayer(marker)
      }
    })
  }, [requests])

  // Update selected location marker
  useEffect(() => {
    if (!mapInstanceRef.current || !selectedLocation) return

    // Remove existing selection marker
    mapInstanceRef.current.eachLayer((layer) => {
      if (layer instanceof L.Marker && (layer as any).isSelectionMarker) {
        mapInstanceRef.current?.removeLayer(layer)
      }
    })

    // Add new selection marker
    const selectionMarker = L.marker([selectedLocation.lat, selectedLocation.lng], {
      icon: L.divIcon({
        html: `
          <div style="
            background-color: #ef4444;
            width: 20px;
            height: 20px;
            border-radius: 50%;
            border: 3px solid white;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
            animation: pulse 2s infinite;
          "></div>
          <style>
            @keyframes pulse {
              0% { transform: scale(1); opacity: 1; }
              50% { transform: scale(1.2); opacity: 0.7; }
              100% { transform: scale(1); opacity: 1; }
            }
          </style>
        `,
        className: "selection-marker",
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      }),
    }) as any

    selectionMarker.isSelectionMarker = true
    selectionMarker.addTo(mapInstanceRef.current)

    // Center map on selected location
    mapInstanceRef.current.setView([selectedLocation.lat, selectedLocation.lng], 15)
  }, [selectedLocation])

  return (
    <div
      ref={mapRef}
      style={{
        height,
        width: "100%",
        borderRadius: "8px",
        minHeight: height, // Ensure minimum height is set
        position: "relative", // Ensure proper positioning
      }}
    />
  )
}
