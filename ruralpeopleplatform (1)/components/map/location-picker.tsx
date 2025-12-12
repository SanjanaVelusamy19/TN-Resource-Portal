"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MapPin, X } from "lucide-react"
import dynamic from "next/dynamic"

// Dynamically import the map to avoid SSR issues
const LeafletMap = dynamic(() => import("@/components/map/leaflet-map").then((mod) => ({ default: mod.LeafletMap })), {
  ssr: false,
  loading: () => <div className="h-[300px] bg-gray-100 rounded-lg animate-pulse" />,
})

interface LocationPickerProps {
  onLocationSelect: (location: { lat: number; lng: number; address: string }) => void
  initialLocation?: { lat: number; lng: number; address: string } | null
}

export function LocationPicker({ onLocationSelect, initialLocation }: LocationPickerProps) {
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(
    initialLocation ? { lat: initialLocation.lat, lng: initialLocation.lng } : null,
  )
  const [address, setAddress] = useState(initialLocation?.address || "")
  const [isMapVisible, setIsMapVisible] = useState(false)
  const [isGettingLocation, setIsGettingLocation] = useState(false)

  const handleLocationSelect = (lat: number, lng: number, detectedAddress?: string) => {
    setSelectedLocation({ lat, lng })
    if (detectedAddress) {
      setAddress(detectedAddress)
    }
  }

  const handleConfirmLocation = () => {
    if (selectedLocation) {
      onLocationSelect({
        lat: selectedLocation.lat,
        lng: selectedLocation.lng,
        address: address || `${selectedLocation.lat.toFixed(6)}, ${selectedLocation.lng.toFixed(6)}`,
      })
      setIsMapVisible(false)
    }
  }

  const handleClearLocation = () => {
    setSelectedLocation(null)
    setAddress("")
    onLocationSelect({ lat: 0, lng: 0, address: "" })
  }

  const getCurrentLocation = () => {
    setIsGettingLocation(true)

    if (!navigator.geolocation) {
      alert("Geolocation is not supported by this browser.")
      setIsGettingLocation(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude
        const lng = position.coords.longitude

        try {
          // Reverse geocoding to get address
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
          )
          const data = await response.json()
          const detectedAddress = data.display_name || `${lat.toFixed(6)}, ${lng.toFixed(6)}`

          setSelectedLocation({ lat, lng })
          setAddress(detectedAddress)
          onLocationSelect({ lat, lng, address: detectedAddress })
          setIsMapVisible(true) // Show map with current location
        } catch (error) {
          console.error("Error getting address:", error)
          setSelectedLocation({ lat, lng })
          setAddress(`${lat.toFixed(6)}, ${lng.toFixed(6)}`)
          onLocationSelect({ lat, lng, address: `${lat.toFixed(6)}, ${lng.toFixed(6)}` })
          setIsMapVisible(true)
        }

        setIsGettingLocation(false)
      },
      (error) => {
        console.error("Error getting location:", error)
        alert("Unable to get your location. Please select manually on the map or enter an address.")
        setIsGettingLocation(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      },
    )
  }

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="location-address">Location Address</Label>
        <div className="flex gap-2 mt-1">
          <Input
            id="location-address"
            placeholder="Enter address or select on map"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
          <Button
            type="button"
            variant="outline"
            onClick={getCurrentLocation}
            disabled={isGettingLocation}
            className="flex-shrink-0 bg-transparent"
          >
            <MapPin className="w-4 h-4 mr-2" />
            {isGettingLocation ? "Getting..." : "Current Location"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsMapVisible(!isMapVisible)}
            className="flex-shrink-0"
          >
            <MapPin className="w-4 h-4 mr-2" />
            {isMapVisible ? "Hide Map" : "Select on Map"}
          </Button>
          {selectedLocation && (
            <Button type="button" variant="outline" size="icon" onClick={handleClearLocation}>
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {isMapVisible && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Select Location on Map</CardTitle>
            <p className="text-sm text-gray-600">Click anywhere on the map to select a location</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <LeafletMap
                requests={[]}
                height="300px"
                center={[11.1271, 78.6569]} // Tamil Nadu center
                zoom={7}
                onLocationSelect={handleLocationSelect}
                selectedLocation={selectedLocation}
              />

              {selectedLocation && (
                <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-emerald-800">Location Selected</p>
                    <p className="text-xs text-emerald-600">
                      {selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}
                    </p>
                  </div>
                  <Button onClick={handleConfirmLocation} size="sm" className="bg-emerald-600 hover:bg-emerald-700">
                    Confirm Location
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
