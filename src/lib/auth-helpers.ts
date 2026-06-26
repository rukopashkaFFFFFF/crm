import { hashSync, genSaltSync, compareSync } from "bcryptjs"
import { randomBytes } from "crypto"
import { addDays } from "date-fns"

export function hashPassword(password: string): string {
  const salt = genSaltSync(12)
  return hashSync(password, salt)
}

export function verifyPassword(password: string, hash: string): boolean {
  return compareSync(password, hash)
}

export function generateInviteToken(): string {
  return randomBytes(32).toString("hex")
}

export function getInviteExpiry(): Date {
  return addDays(new Date(), 7)
}
