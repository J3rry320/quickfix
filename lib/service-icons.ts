import {
  Smartphone,
  BatteryCharging,
  Zap,
  Camera,
  Volume2,
  Droplets,
  Cpu,
  Wrench,
  type LucideIcon,
} from "lucide-react";

/**
 * Resolves the representative Lucide icon for a smartphone repair service based on its slug and name.
 */
export function getServiceIcon(slug: string, name: string): LucideIcon {
  const text = `${slug} ${name}`.toLowerCase();
  if (
    text.includes("screen") ||
    text.includes("display") ||
    text.includes("touch") ||
    text.includes("glass")
  ) {
    return Smartphone;
  }
  if (
    text.includes("battery") ||
    text.includes("drain") ||
    text.includes("health") ||
    text.includes("power")
  ) {
    return BatteryCharging;
  }
  if (
    text.includes("charge") ||
    text.includes("charging") ||
    text.includes("port") ||
    text.includes("cable") ||
    text.includes("flex")
  ) {
    return Zap;
  }
  if (text.includes("camera") || text.includes("lens")) {
    return Camera;
  }
  if (
    text.includes("speaker") ||
    text.includes("mic") ||
    text.includes("sound") ||
    text.includes("audio")
  ) {
    return Volume2;
  }
  if (
    text.includes("water") ||
    text.includes("liquid") ||
    text.includes("drop")
  ) {
    return Droplets;
  }
  if (
    text.includes("board") ||
    text.includes("motherboard") ||
    text.includes("chip") ||
    text.includes("cpu") ||
    text.includes("dead")
  ) {
    return Cpu;
  }
  return Wrench;
}
