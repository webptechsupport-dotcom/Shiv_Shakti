import type { Amenity } from "@/types";

export const AMENITIES: Amenity[] = [
  {
    id: "ac",
    label: "Air Conditioning",
    description: "Dual-zone cabin climate control for plains and mountain weather.",
    iconName: "Snowflake",
  },
  {
    id: "recliner",
    label: "Reclining Seats",
    description: "Ergonomic calf-rest recliners or lie-flat sleeper berths.",
    iconName: "Armchair",
  },
  {
    id: "charging",
    label: "Charging Ports",
    description: "Individual USB-C and power sockets at every seat and berth.",
    iconName: "Zap",
  },
  {
    id: "wifi",
    label: "Wi-Fi",
    description: "Onboard wireless connectivity on supported highway stretches.",
    iconName: "Wifi",
  },
  {
    id: "reading_light",
    label: "Reading Lights",
    description: "Focused warm LED task lighting without disturbing neighbours.",
    iconName: "Lightbulb",
  },
  {
    id: "legroom",
    label: "Spacious Legroom",
    description: "Generous pitch spacing designed for restful overnight travel.",
    iconName: "Maximize2",
  },
  {
    id: "luggage",
    label: "Luggage Storage",
    description: "Weather-sealed under-chassis luggage bays plus overhead racks.",
    iconName: "Luggage",
  },
  {
    id: "gps",
    label: "GPS Tracking",
    description: "Demonstration route telemetry support for passenger peace of mind.",
    iconName: "Navigation",
  },
  {
    id: "clean_interior",
    label: "Clean Interiors",
    description: "Fresh cabin preparation and sanitized upholstery before departures.",
    iconName: "Sparkles",
  },
  {
    id: "emergency",
    label: "Emergency Assistance",
    description: "First-aid kit, emergency exits, and onboard crew support.",
    iconName: "ShieldAlert",
  },
];

export const AMENITIES_MAP = Object.fromEntries(
  AMENITIES.map((a) => [a.id, a])
) as Record<Amenity["id"], Amenity>;
