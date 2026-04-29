"use client"

import * as React from "react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useAuth } from "@/lib/auth-context"
import { type UserRole } from "@/lib/auth-utils"
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react"
import { useOrganization } from "@/lib/organization-store"

interface LoginFormProps {
  role: UserRole
  title: string
  description: string
}

export function LoginForm({ role, title, description }: LoginFormProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { login } = useAuth()
  const { usuarios } = useOrganization()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!email.trim() || !password.trim()) {
      setError("Por favor completa todos los campos")
      return
    }

    setIsSubmitting(true)

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 800))

    // In a real app, you would validate this against a backend
    // Here we check both mock users and organization users
    
    // First check organization users
    const matchedUsuario = usuarios.find(u => u.correo === email && u.rol === role)
    
    // For this simple system, we'll assume any existing user can log in with a fixed password for demo
    // since the store doesn't have password storage yet. 
    // Usually password would be "123456" for new users.
    const isValid = matchedUsuario && (password === "123456" || (email === "admin@example.com" && password === "admin123") || (email === "empleado@example.com" && password === "empleado123"))

    if (isValid) {
      login({
        id: matchedUsuario.id,
        email: matchedUsuario.correo,
        name: matchedUsuario.nombre,
        role: matchedUsuario.rol,
        vistasRestringidas: matchedUsuario.vistasRestringidas,
        sucursalId: matchedUsuario.sucursalId
      })
      navigate("/facturacion")
      return
    }

    // Fallback to hardcoded mock users for initial setup if not in organization yet
    if (email === "admin@example.com" && password === "admin123" && role === "admin") {
      login({ id: "1", email: "admin@example.com", name: "Administrador", role: "admin", sucursalId: "1" })
      navigate("/facturacion")
      return
    }
    if (email === "empleado@example.com" && password === "empleado123" && role === "empleado") {
      login({ id: "2", email: "empleado@example.com", name: "Empleado", role: "empleado", sucursalId: "1" })
      navigate("/facturacion")
      return
    }

    setError("Credenciales inválidas o usuario no encontrado.")
    setIsSubmitting(false)
  }

  return (
    <Card className="w-full max-w-md shadow-lg">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold text-center">{title}</CardTitle>
        <CardDescription className="text-center">{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Correo electrónico</Label>
            <Input
              id="email"
              type="email"
              placeholder="correo@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isSubmitting}
              autoComplete="email"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Contraseña</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
                autoComplete="current-password"
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 p-3 rounded-md">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Iniciando sesión...
              </>
            ) : (
              "Iniciar Sesión"
            )}
          </Button>
        </form>

        <div className="mt-6 p-4 bg-muted rounded-lg">
          <p className="text-sm text-muted-foreground text-center mb-2">
            Credenciales de prueba:
          </p>
          <div className="text-xs text-muted-foreground space-y-1">
            {role === "admin" ? (
              <>
                <p>Email: admin@example.com</p>
                <p>Contraseña: admin123</p>
              </>
            ) : (
              <>
                <p>Email: empleado@example.com</p>
                <p>Contraseña: empleado123</p>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
