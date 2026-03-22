"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";

export type LatLng = { lat: number; lng: number };
export type AddressDetails = { [key: string]: any };

export type LocationDraggableMapProps = {
  value?: LatLng;
  defaultCenter?: LatLng;
  zoom?: number;
  height?: number | string;
  onChange?: (pos: LatLng, address: string, raw?: AddressDetails) => void;
  className?: string;
};

const INDIA_BOUNDS = {
  north: 37.5,
  south: 6.5,
  east: 97.5,
  west: 68,
};

export default function LocationDraggableGoogleMap({
  value,
  defaultCenter = { lat: 20.5937, lng: 78.9629 },
  zoom = 13,
  height = 420,
  onChange,
  className = "",
}: LocationDraggableMapProps) {
  const [position, setPosition] = useState<LatLng>(defaultCenter);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const mapRef = useRef<google.maps.Map | null>(null);

  const nonce =
    typeof window !== "undefined"
      ? document.querySelector('meta[property="csp-nonce"]')?.getAttribute("content") || undefined
      : undefined;

  const { isLoaded, loadError } = useJsApiLoader({
    id: "google-maps-script",
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
    nonce: nonce,
  });

  const reverseGeocode = useCallback(
    (pos: google.maps.LatLngLiteral) => {
      if (typeof window === "undefined" || !window.google?.maps) {
        return;
      }

      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ location: pos }, (results, status) => {
        if (status === "OK" && results?.[0]) {
          onChange?.(pos, results[0].formatted_address, results[0].address_components);
        } else {
          onChange?.(pos, "");
        }
      });
    },
    [onChange]
  );

  const updatePosition = (pos: LatLng) => {
    setPosition(pos);
    mapRef.current?.panTo(pos);
    reverseGeocode(pos);
  };

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by this browser.");
      return;
    }

    const getLocation = (highAccuracy: boolean) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          updatePosition({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
        },
        (err) => {
          if (err.code === err.TIMEOUT && highAccuracy) {
            getLocation(false);
            return;
          }

          if (err.code === err.PERMISSION_DENIED) {
            setLocationError("Please allow location access in your browser settings.");
          } else if (err.code === err.TIMEOUT) {
            setLocationError("Location request timed out. Please check your network or try again.");
          } else {
            setLocationError("Unable to get your location.");
          }
        },
        {
          enableHighAccuracy: highAccuracy,
          timeout: highAccuracy ? 10000 : 20000,
          maximumAge: 0,
        }
      );
    };

    getLocation(false);
  }, []);

  const locateUser = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by this browser.");
      return;
    }

    setLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;

        if (pos.coords.accuracy > 1000) {
          setLocationError(
            "Your device provided an approximate location. Please drag the pin to adjust."
          );
        }
        updatePosition({
          lat: latitude,
          lng: longitude,
        });
        setLocating(false);
      },
      (err) => {
        setLocating(false);

        switch (err.code) {
          case err.PERMISSION_DENIED:
            setLocationError("Location permission denied.");
            break;
          case err.POSITION_UNAVAILABLE:
            setLocationError("Location unavailable on this device.");
            break;
          case err.TIMEOUT:
            setLocationError("Location request timed out.");
            break;
          default:
            setLocationError("Unable to fetch current location.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }, []);

  useEffect(() => {
    if (!navigator.permissions || !navigator.geolocation) return;

    navigator.permissions
      .query({ name: "geolocation" })
      .then((result) => {
        if (result.state === "granted") {
          locateUser();
        }
        if (result.state === "denied") {
          setLocationError("Location permission denied.");
        }
      })
      .catch(() => {});
  }, [locateUser]);

  useEffect(() => {
    if (value) updatePosition(value);
  }, [value?.lat, value?.lng]);

  const clampToIndia = (lat: number, lng: number): LatLng => ({
    lat: Math.min(Math.max(lat, INDIA_BOUNDS.south), INDIA_BOUNDS.north),
    lng: Math.min(Math.max(lng, INDIA_BOUNDS.west), INDIA_BOUNDS.east),
  });

  const mapHeight = useMemo(
    () => (typeof height === "number" ? `h-[${height}px]` : `h-${height}`),
    [height]
  );

  if (loadError) return <div>Google Maps failed to load</div>;
  if (!isLoaded) return <div>Loading map…</div>;

  const zoomIn = () => {
    if (!mapRef.current) return;
    const currentZoom = mapRef.current.getZoom() ?? zoom;
    mapRef.current.setZoom(currentZoom + 1);
  };

  const zoomOut = () => {
    if (!mapRef.current) return;
    const currentZoom = mapRef.current.getZoom() ?? zoom;
    mapRef.current.setZoom(currentZoom - 1);
  };

  return (
    <div className={`relative w-full ${className}`}>
      <button
        onClick={locateUser}
        disabled={locating}
        className="absolute right-4 top-4 z-10 rounded-lg bg-[#F7941E] px-4 py-2 text-sm font-medium text-white shadow hover:bg-[#f4ad48] disabled:opacity-60"
      >
        {locating ? "Locating..." : "Use My Location"}
      </button>

      {locationError && (
        <div className="absolute left-4 top-4 z-10 rounded-md bg-white px-3 py-2 text-xs text-red-600 shadow">
          {locationError}
        </div>
      )}

      <div className="rounded-2xl border shadow-sm">
        <div className={`overflow-hidden rounded-2xl ${mapHeight}`}>
          <div className="absolute right-4 bottom-18 z-10 flex flex-col overflow-hidden rounded-lg bg-white shadow">
            <button
              onClick={zoomIn}
              className="px-3 py-2 text-lg font-bold hover:bg-gray-100"
              aria-label="Zoom in"
            >
              +
            </button>
            <div className="h-px bg-gray-200" />
            <button
              onClick={zoomOut}
              className="px-3 py-2 text-lg font-bold hover:bg-gray-100"
              aria-label="Zoom out"
            >
              −
            </button>
          </div>
          <GoogleMap
            center={position}
            zoom={zoom}
            mapContainerClassName="w-full h-full"
            options={{
              restriction: {
                latLngBounds: INDIA_BOUNDS,
                strictBounds: true,
              },
              fullscreenControl: false,
              streetViewControl: false,
              mapTypeControl: false,
            }}
            onLoad={(map) => {
              mapRef.current = map;
            }}
          >
            <Marker
              position={position}
              draggable
              onDragEnd={(e) => {
                const lat = e.latLng?.lat();
                const lng = e.latLng?.lng();
                if (lat && lng) {
                  updatePosition(clampToIndia(lat, lng));
                }
              }}
            />
          </GoogleMap>
        </div>
      </div>
    </div>
  );
}
