import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, Shield, UserCircle } from "lucide-react"

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="mb-10 flex flex-col items-center text-center">
        <div className="h-20 w-20 rounded-full bg-slate-100 flex items-center justify-center mb-6">
          <FileText className="h-10 w-10 text-slate-900" />
        </div>
        <h1 className="text-4xl font-bold text-balance mb-2">
          Sistema de Facturación
        </h1>
        <p className="text-lg text-muted-foreground max-w-md text-pretty">
          Selecciona tu tipo de acceso para iniciar sesión
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-2xl">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="text-center pb-2">
            <div className="h-14 w-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
              <Shield className="h-7 w-7 text-slate-900" />
            </div>
            <CardTitle>Administrador</CardTitle>
            <CardDescription>
              Acceso completo al sistema de facturación
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <Button asChild className="w-full">
              <Link to="/login-admin">Iniciar Sesión</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="text-center pb-2">
            <div className="h-14 w-14 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-3 border border-slate-200">
              <UserCircle className="h-7 w-7 text-slate-900" />
            </div>
            <CardTitle>Empleado</CardTitle>
            <CardDescription>
              Acceso a tus facturas y reportes
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <Button asChild variant="outline" className="w-full">
              <Link to="/login-empleado">Iniciar Sesión</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <p className="mt-10 text-sm text-muted-foreground text-center max-w-md">
        Si tienes problemas para acceder, contacta al administrador del sistema.
      </p>
    </main>
  )
}
