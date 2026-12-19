export type ConsultationMode = "In-Person" | "Online"

export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "In-Progress"
  | "Completed"
  | "Cancelled"

export interface Department {
  _id: string
  name: string
  slug: string
  icon: string
  description: string
  conditions: string[]
  doctorCount?: number
}

export interface Doctor {
  _id: string
  userId: string
  name: string
  email?: string
  image?: string
  department: string
  specialization: string
  qualifications: string
  registrationNo: string
  experienceYears: number
  fee: number
  clinic: string
  city: string
  address?: string
  bio?: string
  languages: string[]
  consultationModes: ConsultationMode[]
  licenseDocUrl?: string
  verificationStatus: "pending" | "approved" | "rejected"
  verificationNote?: string
  isVerified: boolean
  isSuspended?: boolean
  rating: number
  reviewCount: number
}

export interface Slot {
  _id: string
  doctorId: string
  date: string
  startTime: string
  endTime: string
  fee: number
  mode: ConsultationMode
  isBooked: boolean
  heldUntil?: string | null
}

export interface Appointment {
  _id: string
  patientId: string
  patientName: string
  patientEmail: string
  patientPhone?: string
  doctorId: string
  doctorName: string
  department: string
  date: string
  startTime: string
  endTime: string
  mode: ConsultationMode
  fee: number
  symptoms?: string
  status: AppointmentStatus
  paymentStatus: "Paid" | "Unpaid" | "Refunded"
  attended?: boolean
  meetingLink?: string
  clinic?: string
  registrationNo?: string
  doctorImage?: string
  slotId?: string
  transactionId?: string
  cancelReason?: string
  prescription?: Prescription
  notes?: { text: string; attachmentUrl?: string; updatedAt?: string }
  review?: { rating: number; comment?: string; createdAt?: string }
}

export interface OperatorAnalytics {
  totals: {
    totalAppointments: number
    completed: number
    cancelled: number
    revenue: number
    avgRating: number
    ratingCount: number
    uniquePatients: number
  }
  monthly: { month: string; appointments: number; revenue: number }[]
  byStatus: { status: AppointmentStatus; count: number }[]
  byMode: { mode: ConsultationMode; count: number }[]
  recentReviews: { patientName: string; date: string; review: { rating: number; comment?: string } }[]
  openSlots: number
  todayQueue: number
  profileStatus: "missing" | "pending" | "approved" | "rejected"
}

export interface Medicine {
  name: string
  dosage: string
  frequency: string
  duration: string
}

export interface Prescription {
  diagnosis?: string
  medicines?: Medicine[]
  tests?: string
  advice?: string
  followUpDate?: string
  issuedAt?: string
}

export interface Payment {
  _id: string
  transactionId: string
  appointmentId: string
  patientName: string
  patientEmail: string
  doctorName: string
  registrationNo?: string
  department: string
  amount: number
  amountReceived?: number
  currency: string
  gateway: string
  cardBrand?: string
  status: "Paid" | "Unpaid" | "Failed" | "Cancelled" | "Refunded"
  createdAt: string
  paidAt?: string
  refundedAt?: string
}
