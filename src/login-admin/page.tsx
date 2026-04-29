"use client"

import { useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import { LoginForm } from "@/components/login-form"
import { useAuth } from "@/lib/auth-context"
import { Shield } from "lucide-react"

export default function LoginAdminPage() {
  const { user, isLoading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isLoading && user) {
      navigate("/facturacion")
    }
  }, [user, isLoading, navigate])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Cargando...</div>
      </div>
    )
  }

  if (user) {
    return null
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="mb-8 flex flex-col items-center">
        <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center mb-4 text-slate-900">
          <Shield className="h-8 w-8" />
        </div>
        <h1 className="text-3xl font-bold text-center text-balance">
          Portal de Administrador
        </h1>
      </div>

      <LoginForm
        role="admin"
        title="Iniciar Sesión"
        description="Acceso exclusivo para administradores del sistema"
      />

      <p className="mt-6 text-sm text-muted-foreground">
        ¿Eres empleado?{" "}
        <Link to="/login-empleado" className="text-slate-900 hover:underline font-bold italic">
          Accede aquí
        </Link>
      </p>
    </main>
  )
}
