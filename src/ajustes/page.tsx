import React, { useState } from "react"
import { AppLayout } from "@/components/app-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { useInventory } from "@/lib/inventory-store"
import { useAuth } from "@/lib/auth-context"
import { AlertCircle, CheckCircle2, DollarSign } from "lucide-react"
import { Navigate } from "react-router"

export default function AjustesPreciosPage() {
  const { user } = useAuth()
  const { marketPrice = 0, setMarketPrice } = useInventory()
  const [newPrice, setNewPrice] = useState("")
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null)

  React.useEffect(() => {
    if (marketPrice > 0 && newPrice === "") {
      setNewPrice(marketPrice.toString())
    }
  }, [marketPrice, newPrice])

  // Strict admin check
  if (user?.role !== "admin") {
    return <Navigate to="/" replace />
  }

  const handleSave = () => {
    const price = parseFloat(newPrice)
    if (isNaN(price) || price <= 0) {
      setStatus({ type: 'error', message: 'Por favor ingresa un precio válido mayor a cero.' })
      return
    }

    setMarketPrice(price)
    setStatus({ type: 'success', message: 'Precio de venta (Diésel) actualizado en todo el sistema.' })
    
    setTimeout(() => setStatus(null), 3000)
  }

  return (
    <AppLayout title="Ajustes de Precios">
      <div className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              Precio de Venta (Diésel)
            </CardTitle>
            <CardDescription>
              Establece el precio fijo que se aplicará a todas las facturas de venta.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="price">Precio por Galón ($)</Label>
              <div className="flex flex-col sm:flex-row gap-4">
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  placeholder="Ej: 40.50"
                  className="text-lg font-semibold w-full"
                />
                <Button onClick={handleSave} className="w-full sm:w-auto">
                  Guardar Cambios
                </Button>
              </div>
            </div>

            {status && (
              <div className={`flex items-center gap-2 p-3 rounded-md border ${
                status.type === 'success' 
                  ? 'bg-slate-50 border-slate-200 text-slate-900' 
                  : 'bg-slate-50 border-slate-200 text-black font-bold underline underline-offset-2'
              }`}>
                {status.type === 'success' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                <p className="text-sm font-medium">{status.message}</p>
              </div>
            )}

            <div className="rounded-lg bg-muted p-4 space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Vista Previa:</p>
              <div className="text-2xl font-bold">
                $ {parseFloat(newPrice || "0").toLocaleString('es-MX', { minimumFractionDigits: 2 })} / gal
              </div>
              <p className="text-xs text-muted-foreground">
                Este precio se usará automáticamente en el módulo de facturación. Los empleados no podrán modificarlo.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  )
}
