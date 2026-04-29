import * as React from "react"
import { useState } from "react"
import { Navigate } from "react-router-dom"
import { 
  Plus, 
  Search, 
  Users, 
  CreditCard,
  History,
  MoreVertical,
  Trash2,
  Edit2,
  DollarSign,
  ArrowUpRight,
  ArrowDownLeft
} from "lucide-react"
import { AppLayout } from "@/components/app-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useOrganization, Cliente } from "@/lib/organization-store"
import { useAuth } from "@/lib/auth-context"
import { toast } from "sonner"

export default function ClientesPage() {
  const { user } = useAuth()
  const { clientes, addCliente, updateCliente, deleteCliente, registrarAbono } = useOrganization()
  
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isAbonoDialogOpen, setIsAbonoDialogOpen] = useState(false)
  const [selectedCliente, setSelectedCliente] = useState<Cliente | null>(null)
  const [abonoMonto, setAbonoMonto] = useState("")

  const [formData, setFormData] = useState({
    nombre: "",
    rnc: "",
    telefono: "",
    email: "",
    deudaInicial: "0",
    limiteCredito: "0",
    direccion: "",
    notas: "",
    estado: "activo" as "activo" | "inactivo"
  })

  const isAdmin = user?.role === "admin"

  if (!user) return <Navigate to="/login-empleado" />

  const filteredClientes = clientes.filter(c => 
    c.nombre.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.rnc?.includes(searchTerm) ||
    c.telefono.includes(searchTerm)
  )

  const handleAddCliente = () => {
    if (!formData.nombre) {
      toast.error("El nombre es obligatorio")
      return
    }

    const payload = {
      nombre: formData.nombre,
      rnc: formData.rnc,
      telefono: formData.telefono,
      email: formData.email,
      deudaInicial: parseFloat(formData.deudaInicial) || 0,
      limiteCredito: parseFloat(formData.limiteCredito) || 0,
      direccion: formData.direccion,
      notas: formData.notas,
      estado: formData.estado
    }

    if (selectedCliente) {
      updateCliente(selectedCliente.id, payload)
      toast.success("Cliente actualizado exitosamente")
    } else {
      addCliente(payload)
      toast.success("Cliente agregado exitosamente")
    }

    setIsAddDialogOpen(false)
    resetForm()
    setSelectedCliente(null)
  }

  const resetForm = () => {
    setFormData({ 
      nombre: "", 
      rnc: "", 
      telefono: "", 
      email: "",
      deudaInicial: "0",
      limiteCredito: "0", 
      direccion: "",
      notas: "",
      estado: "activo" 
    })
  }

  const handleEdit = (cliente: Cliente) => {
    setSelectedCliente(cliente)
    setFormData({
      nombre: cliente.nombre,
      rnc: cliente.rnc || "",
      telefono: cliente.telefono,
      email: cliente.email || "",
      deudaInicial: cliente.deudaInicial?.toString() || "0",
      limiteCredito: cliente.limiteCredito.toString(),
      direccion: cliente.direccion || "",
      notas: cliente.notas || "",
      estado: cliente.estado
    })
    setIsAddDialogOpen(true)
  }

  const handleAbono = () => {
    if (!selectedCliente || !abonoMonto || isNaN(parseFloat(abonoMonto))) {
      toast.error("Monto inválido")
      return
    }

    registrarAbono(selectedCliente.id, parseFloat(abonoMonto))
    toast.success(`Abono de $${abonoMonto} registrado para ${selectedCliente.nombre}`)
    setIsAbonoDialogOpen(false)
    setAbonoMonto("")
    setSelectedCliente(null)
  }

  const totalDeuda = clientes.reduce((acc, curr) => acc + curr.balanceActual, 0)
  const clientesActivos = clientes.filter(c => c.estado === "activo").length

  return (
    <AppLayout title="Clientes y Créditos">
      <div className="flex flex-col gap-6">
        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Clientes Totales</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{clientes.length}</div>
              <p className="text-xs text-muted-foreground">{clientesActivos} activos</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Cuentas por Cobrar</CardTitle>
              <DollarSign className="h-4 w-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-black font-black underline underline-offset-4">${totalDeuda.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">Balance pendiente total</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Límite de Crédito Promedio</CardTitle>
              <CreditCard className="h-4 w-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                ${clientes.length > 0 ? (clientes.reduce((acc, curr) => acc + curr.limiteCredito, 0) / clientes.length).toFixed(2) : "0.00"}
              </div>
              <p className="text-xs text-muted-foreground">Por cliente registrado</p>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-4 rounded-xl border gap-4">
          <div className="relative w-full sm:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre, RNC o teléfono..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button onClick={() => setIsAddDialogOpen(true)} className="w-full sm:w-auto font-bold uppercase tracking-wider text-xs">
            <Plus className="h-4 w-4 mr-2" /> Nuevo Cliente
          </Button>
        </div>

        <div className="bg-white rounded-xl border overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre / RNC</TableHead>
                <TableHead>Contacto</TableHead>
                <TableHead>Límite Crédito</TableHead>
                <TableHead>Balance Actual</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClientes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                    No se encontraron clientes
                  </TableCell>
                </TableRow>
              ) : (
                filteredClientes.map((cliente) => (
                  <TableRow key={cliente.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{cliente.nombre}</span>
                        <span className="text-xs text-muted-foreground">{cliente.rnc || "Sin RNC"}</span>
                      </div>
                    </TableCell>
                    <TableCell>{cliente.telefono}</TableCell>
                    <TableCell>
                      {cliente.limiteCredito === 0 ? (
                        <Badge variant="outline" className="text-slate-900 border-slate-200 bg-slate-50">
                          Ilimitado
                        </Badge>
                      ) : (
                        `$${cliente.limiteCredito.toFixed(2)}`
                      )}
                    </TableCell>
                    <TableCell>
                      <span className={`font-bold ${cliente.balanceActual > 0 ? "text-black underline underline-offset-2" : "text-slate-900"}`}>
                        ${cliente.balanceActual.toFixed(2)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={cliente.estado === "activo" ? "default" : "secondary"}>
                        {cliente.estado === "activo" ? "Activo" : "Inactivo"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => {
                            setSelectedCliente(cliente)
                            setIsAbonoDialogOpen(true)
                          }}>
                            <ArrowDownLeft className="h-4 w-4 mr-2 text-slate-500" />
                            Registrar Abono
                          </DropdownMenuItem>
                          {isAdmin && (
                            <>
                              <DropdownMenuItem onClick={() => handleEdit(cliente)}>
                                <Edit2 className="h-4 w-4 mr-2" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-slate-400 focus:text-black"
                                onClick={() => {
                                  if (confirm("¿Estás seguro de eliminar este cliente?")) {
                                    deleteCliente(cliente.id)
                                    toast.success("Cliente eliminado")
                                  }
                                }}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Eliminar
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>

      {/* Add/Edit Cliente Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
        setIsAddDialogOpen(open)
        if (!open) {
          resetForm()
          setSelectedCliente(null)
        }
      }}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">{selectedCliente ? "Editar Cliente" : "Agregar Cliente"}</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Complete los datos del {selectedCliente ? "cliente" : "nuevo cliente"}.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="nombre" className="font-semibold">Nombre Completo</Label>
                <Input 
                  id="nombre" 
                  placeholder="Opcional"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="rnc" className="font-semibold">Cédula / ID</Label>
                <Input 
                  id="rnc" 
                  placeholder="Opcional"
                  value={formData.rnc}
                  onChange={(e) => setFormData({ ...formData, rnc: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="telefono" className="font-semibold">Teléfono</Label>
                <Input 
                  id="telefono" 
                  placeholder="Opcional"
                  value={formData.telefono}
                  onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email" className="font-semibold">Correo Electrónico</Label>
                <Input 
                  id="email" 
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="deuda" className="font-semibold">Deuda Inicial</Label>
                <Input 
                  id="deuda" 
                  type="number"
                  value={formData.deudaInicial}
                  onChange={(e) => setFormData({ ...formData, deudaInicial: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="limite" className="font-semibold">Límite de Crédito</Label>
                <Input 
                  id="limite" 
                  type="number"
                  value={formData.limiteCredito}
                  onChange={(e) => setFormData({ ...formData, limiteCredito: e.target.value })}
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="direccion" className="font-semibold">Dirección</Label>
              <Input 
                id="direccion" 
                value={formData.direccion}
                onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="notas" className="font-semibold">Notas Internas</Label>
              <textarea 
                id="notas" 
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={formData.notas}
                onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsAddDialogOpen(false)
              resetForm()
              setSelectedCliente(null)
            }}>Cancelar</Button>
            <Button onClick={handleAddCliente}>{selectedCliente ? "Actualizar" : "Guardar"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Abono Dialog */}
      <Dialog open={isAbonoDialogOpen} onOpenChange={setIsAbonoDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Registrar Abono</DialogTitle>
            <DialogDescription>
              Ingresa el monto que el cliente está pagando a su deuda actual.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="bg-muted/50 p-4 rounded-lg space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Cliente:</span>
                <span className="font-medium">{selectedCliente?.nombre}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Deuda Actual:</span>
                <span className="font-bold text-black underline underline-offset-2">${selectedCliente?.balanceActual.toFixed(2)}</span>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="monto">Monto del Abono</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  id="monto" 
                  type="number" 
                  placeholder="0.00"
                  className="pl-10 text-lg"
                  value={abonoMonto}
                  onChange={(e) => setAbonoMonto(e.target.value)}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAbonoDialogOpen(false)}>Cancelar</Button>
            <Button className="bg-black hover:bg-slate-900 text-white" onClick={handleAbono}>
              Confirmar Pago
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  )
}
