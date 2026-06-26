import type { Metadata } from "next"
import { Suspense } from "react"
import { RegisterForm } from "./register-form"

export const metadata: Metadata = {
  title: "Register | CRM",
  description: "Create your account",
}

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-sm space-y-6 px-4">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Create your account</h1>
          <p className="text-sm text-muted-foreground">
            You were invited to join the CRM
          </p>
        </div>
        <Suspense fallback={<div className="text-center text-sm text-muted-foreground py-8">Loading...</div>}>
          <RegisterForm />
        </Suspense>
      </div>
    </div>
  )
}
