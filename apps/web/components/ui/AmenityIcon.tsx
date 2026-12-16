import {
  Armchair,
  Lightbulb,
  Luggage,
  Maximize2,
  Navigation,
  ShieldAlert,
  Snowflake,
  Sparkles,
  Wifi,
  Zap,
} from "lucide-react";
import type { AmenityId } from "@/types";

interface AmenityIconProps {
  id: AmenityId;
  className?: string;
}

export function AmenityIcon({ id, className = "h-4 w-4" }: AmenityIconProps) {
  switch (id) {
    case "ac":
      return <Snowflake className={className} />;
    case "recliner":
      return <Armchair className={className} />;
    case "charging":
      return <Zap className={className} />;
    case "wifi":
      return <Wifi className={className} />;
    case "reading_light":
      return <Lightbulb className={className} />;
    case "legroom":
      return <Maximize2 className={className} />;
    case "luggage":
      return <Luggage className={className} />;
    case "gps":
      return <Navigation className={className} />;
    case "clean_interior":
      return <Sparkles className={className} />;
    case "emergency":
      return <ShieldAlert className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}
