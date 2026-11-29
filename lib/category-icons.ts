import {
  Scissors, Spline, ShieldCheck, Bandage, Wind, HeartPulse, Droplets, Baby, Heart, Droplet,
  FlaskConical, Bone, BedDouble, Shirt, type LucideIcon,
} from "lucide-react";
import type { CategoryKey } from "./categories";

export const CATEGORY_ICONS: Record<CategoryKey, LucideIcon> = {
  "surgical-or": Scissors, sutures: Spline, "infection-ppe": ShieldCheck, "wound-care": Bandage,
  "anesthesia-respiratory": Wind, "critical-care": HeartPulse, urology: Droplets, gynecology: Baby,
  cardiology: Heart, diabetes: Droplet, laboratory: FlaskConical, orthopedics: Bone,
  "patient-care": BedDouble, "apparel-footwear": Shirt,
};
