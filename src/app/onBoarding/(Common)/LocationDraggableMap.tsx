"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { LatLngExpression, Map as LeafletMap } from "leaflet";
import L from "leaflet";
// @ts-ignore
import "leaflet/dist/leaflet.css";
import marker2x from "leaflet/dist/images/marker-icon-2x.png";
import marker from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { Assets } from "@app/components/assets";
import { renderToString } from "react-dom/server";

const MapContainer = dynamic(async () => (await import("react-leaflet")).MapContainer, {
  ssr: false,
});
const TileLayer = dynamic(async () => (await import("react-leaflet")).TileLayer, { ssr: false });
const Marker = dynamic(async () => (await import("react-leaflet")).Marker, { ssr: false });
const Popup = dynamic(async () => (await import("react-leaflet")).Popup, { ssr: false });
const useMapEvents = (await import("react-leaflet")).useMapEvents;

const CustomMarkerIcon = L.divIcon({
  html: renderToString(<Assets.LocationMarker />),
  className: "custom-leaflet-icon",
  iconSize: [25, 40],
  iconAnchor: [12, 40],
});

const indiaBounds = L.latLngBounds(
  L.latLng(6.5, 68),    // Southwest corner
  L.latLng(37.5, 97.5)  // Northeast corner
);

// Default marker setup
const DefaultIcon = L.icon({
  iconRetinaUrl: marker2x.src ?? marker2x,
  iconUrl: marker.src ?? marker,
  shadowUrl: markerShadow.src ?? markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41],
});
(L.Marker.prototype as any).options.icon = DefaultIcon;

export type LatLng = { lat: number; lng: number };
export type AddressDetails = { [key: string]: string | undefined };

export type LocationDraggableMapProps = {
  value?: LatLng;
  defaultCenter?: LatLng;
  zoom?: number;
  height?: number | string;
  onChange?: (pos: LatLng, address: string, rawAddress?: AddressDetails) => void;
  className?: string;
};

export default function LocationDraggableMap({
  value,
  defaultCenter = { lat: 18.516726, lng: 73.856255 }, // Default value of Pune location
  zoom = 13,
  height = 420,
  onChange,
  className = "",
}: LocationDraggableMapProps) {
  const [position, setPosition] = useState<LatLng>(value ?? defaultCenter);
  const [address, setAddress] = useState<string>("");
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const mapRef = useRef<LeafletMap | null>(null);

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          const geoPos = { lat: latitude, lng: longitude };
          setPosition(geoPos);
          if (mapRef.current) {
            mapRef.current.setView([geoPos.lat, geoPos.lng], mapRef.current.getZoom());
          }
        },
        () => {
          setPosition(defaultCenter);
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    }
  }, []);

  useEffect(() => {
    if (value) setPosition(value);
  }, [value?.lat, value?.lng]);

  // Reverse geocoding
  useEffect(() => {
    let ignore = false;
    async function reverse() {
      try {
        setIsGeocoding(true);
        const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${position.lat}&lon=${position.lng}&addressdetails=1&accept-language=en`;
        const res = await fetch(url, { headers: { Accept: "application/json", "Accept-Language": "en" } });
        const data = await res.json();
        if (!ignore) {
          const combinedAddr = data?.display_name ?? "";
          const rawAddr = data?.address ?? {};
          setAddress(combinedAddr);
          onChange?.(position, combinedAddr, rawAddr);
        }
      } catch {
        if (!ignore) onChange?.(position, "");
      } finally {
        if (!ignore) setIsGeocoding(false);
      }
    }
    reverse();
    return () => {
      ignore = true;
    };
  }, [position.lat, position.lng]);

  const h = useMemo(() => (typeof height === "number" ? `${height}px` : height), [height]);

  function updatePosition(pos: LatLng) {
    setPosition(pos);
    onChange?.(pos, address);
    if (mapRef.current) {
      mapRef.current.setView([pos.lat, pos.lng], mapRef.current.getZoom());
    }
  }

  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;

    const handleMove = () => {
      const center = map.getCenter();
      if (!indiaBounds.contains(center)) {
        const clampedLat = Math.min(Math.max(center.lat, 6.5), 37.5);
        const clampedLng = Math.min(Math.max(center.lng, 68), 97.5);
        map.panTo([clampedLat, clampedLng], { animate: false });
      }
    };

    map.on("moveend", handleMove);

    // ✅ Important fix: wrap in a block so it returns void
    return () => {
      map.off("moveend", handleMove);
    };
  }, []);


  // Custom control
  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;

    const LocateControl = L.Control.extend({
      onAdd: () => {
        const btn = L.DomUtil.create(
          "button",
          "leaflet-bar leaflet-control leaflet-control-custom"
        );
        btn.innerHTML = "Use My Location";
        btn.style.padding = "5px 10px";
        btn.style.background = "#F7941E";
        btn.style.color = "#ffffff";
        btn.style.border = "1px solid #F7941E";
        btn.style.borderRadius = "8px";
        btn.style.cursor = "pointer";
        btn.style.transition = "all 0.2s ease";

        const updateButtonState = (loading: boolean) => {
          if (loading) {
            btn.disabled = true;
            btn.style.opacity = "0.7";
            btn.innerHTML = `
              <span style="display: inline-flex; align-items: center; gap: 6px;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="animate-spin">
                  <circle cx="12" cy="12" r="10" stroke-opacity="0.25"></circle>
                  <path d="M12 2a10 10 0 0 1 10 10"></path>
                </svg>
                Locating...
              </span>`;
          } else {
            btn.disabled = false;
            btn.style.opacity = "1";
            btn.innerHTML = "Use My Location";
          }
        };

        const handleLocateClick = () => {
          updateButtonState(true);
          setIsLocating(true);
          if (!("geolocation" in navigator)) {
            alert("Your browser does not support location access.");
            updateButtonState(false);
            setIsLocating(false);
            return;
          }
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              const geoPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
              setPosition(geoPos);
              if (mapRef.current) {
                mapRef.current.setView([geoPos.lat, geoPos.lng], mapRef.current.getZoom());
              }
              updateButtonState(false);
              setIsLocating(false);
            },
            (err) => {
              // Handle denied or failed cases
              if (err.code === err.PERMISSION_DENIED) {
                alert("Please allow location access in your browser settings.");
                updateButtonState(false);
                setIsLocating(false);
              } else {
                alert("Unable to get your location. Please try again.");
                updateButtonState(false);
                setIsLocating(false);
              }
              setIsLocating(false);
            },
            { enableHighAccuracy: true, timeout: 10000 }
          );
        };

        btn.onclick = handleLocateClick;

        btn.onmouseenter = () => {
          if (!btn.disabled) {
            btn.style.background = "#F4AD48";
            btn.style.border = "1px solid #F4AD48";
          }
        };
        btn.onmouseleave = () => {
          if (!btn.disabled) {
            btn.style.border = "1px solid #F7941E";
            btn.style.background = "#F7941E";
          }
        };
        return btn;
      },
      onRemove: () => { },
    });

    const control = new LocateControl({ position: "topright" });
    control.addTo(map);

    // ✅ This ensures proper void return
    return (): void => {
      control.remove();
    };
  }, [mapRef.current]);

  const isClient = typeof window !== "undefined";

  return (
    <div className={`w-full ${className}`}>
      <div className="rounded-2xl border shadow-sm">
        <div className={`overflow-hidden rounded-2xl h-[${h}px]`}>
          {isClient ? (
            <MapContainer
              center={[position.lat, position.lng] as LatLngExpression}
              zoom={zoom}
              scrollWheelZoom
              className="h-full w-full"
              ref={mapRef}
              attributionControl={false}
              maxBounds={indiaBounds}
              maxBoundsViscosity={1.0}  // fully resist dragging outside
              minZoom={5}               // restrict zooming out
              maxZoom={18}              // typical max zoom
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

              <Marker
                position={[position.lat, position.lng] as LatLngExpression}
                draggable
                icon={CustomMarkerIcon}
                eventHandlers={{
                  dragend: (e: any) => {
                    const m = e.target as L.Marker;
                    const latlng = m.getLatLng();

                    const clampedLat = Math.min(Math.max(latlng.lat, 6.5), 37.5);
                    const clampedLng = Math.min(Math.max(latlng.lng, 68), 97.5);

                    updatePosition({ lat: clampedLat, lng: clampedLng });
                  },
                }}
              >

                <Popup closeButton={false} offset={[0, -25]}>
                  <div className="space-y-1">
                    <span className="text-sm font-medium text-gray-700">Move pin to adjust</span>
                  </div>
                </Popup>
              </Marker>
            </MapContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-sm">Loading map…</div>
          )}
        </div>
      </div>
    </div>
  );
}
