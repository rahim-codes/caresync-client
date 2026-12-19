import {
  Activity,
  Baby,
  Bone,
  Brain,
  Ear,
  Eye,
  HeartPulse,
  Microscope,
  Pill,
  Smile,
  Sparkles,
  Stethoscope,
  type LucideIcon,
} from "lucide-react"

export const DEPARTMENT_ICONS: Record<string, LucideIcon> = {
  HeartPulse, Brain, Baby, Sparkles, Bone, Stethoscope, Ear, Eye, Smile, Activity, Pill, Microscope,
}

export function DepartmentIcon({ name, className }: { name?: string; className?: string }) {
  const Icon = (name && DEPARTMENT_ICONS[name]) || Stethoscope
  return <Icon className={className} aria-hidden="true" />
}
