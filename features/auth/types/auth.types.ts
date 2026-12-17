export type UserRole = "admin" | "operator" | "patient"

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
  avatarUrl?: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
  role: Exclude<UserRole, "admin"> // Registration এ 'patient' বা 'operator'
  avatarUrl?: string
}

export interface LoginPayload {
  email: string
  password: string
}

// Minimum 6 chars, at least 1 uppercase, at least 1 lowercase
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/

export function validatePassword(password: string): string | null {
  if (password.length < 6) {
    return "Password must be at least 6 characters long."
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must include at least one uppercase letter."
  }
  if (!/[a-z]/.test(password)) {
    return "Password must include at least one lowercase letter."
  }
  return null
}
