"use client"

import { useState } from "react"
import { AppLayout } from "@/components/app-layout"
import { useAuth } from "@/lib/auth-context"
import { Navigate } from "react-router-dom"
import { 
  Users, 
  Store, 
  Plus, 
  MoreHorizontal, 
  Mail, 
  MapPin, 
  Phone, 
  Shield, 
  User as UserIcon,
  Trash2,
  Edit2,
  Lock
} from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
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
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { useOrganization, Sucursal, UsuarioSistema } from "@/lib/organization-store"
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function UsuariosPage() {
  const { user } = useAuth()
  const { 
    sucursales, 
    usuarios, 
    addSucursal, 
    updateSucursal, 
    deleteSucursal, 
    addUsuario, 
    updateUsuario, 
    deleteUsuario 
  } = useOrganization()

  const [activeTab, setActiveTab] = useState("sucursales")
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null)
  
  // Dialog States
  const [isUserSheetOpen, setIsUserSheetOpen] = useState(false)
  const [isBranchSheetOpen, setIsBranchSheetOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<UsuarioSistema | null>(null)
  const [editingBranch, setEditingBranch] = useState<Sucursal | null>(null)

  // Form States
  const [userForm, setUserForm] = useState({
    nombre: "",
    correo: "",
    rol: "empleado" as "admin" | "empleado",
    sucursalId: "",
    estado: "activo" as "activo" | "inactivo",
    vistasRestringidas: [] as string[]
  })

  const [branchForm, setBranchForm] = useState({
    nombre: "",
    ubicacion: "",
    telefono: ""
  })

  const AVAILABLE_PAGES = [
    "Facturacion",
    "Clientes",
    "Proveedores",
    "Inventario Diesel",
    "Ajustes de Precios",
    "Usuarios",
    "Reportes"
  ]

  if (user?.role !== "admin") {
    return <Navigate to="/" replace />
  }

  const handleSaveUser = () => {
    if (editingUser) {
      updateUsuario(editingUser.id, userForm)
    } else {
      addUsuario(userForm)
    }
    setIsUserSheetOpen(false)
    setEditingUser(null)
  }

  const handleSaveBranch = () => {
    if (editingBranch) {
      updateSucursal(editingBranch.id, branchForm)
    } else {
      addSucursal(branchForm)
    }
    setIsBranchSheetOpen(false)
    setEditingBranch(null)
  }

  const openEditUser = (u: UsuarioSistema) => {
    setEditingUser(u)
    setUserForm({
      nombre: u.nombre,
      correo: u.correo,
      rol: u.rol,
      sucursalId: u.sucursalId,
      estado: u.estado,
      vistasRestringidas: u.vistasRestringidas || []
    })
    setIsUserSheetOpen(true)
  }

  const openEditBranch = (s: Sucursal) => {
    setEditingBranch(s)
    setBranchForm({
      nombre: s.nombre,
      ubicacion: s.ubicacion,
      telefono: s.telefono
    })
    setIsBranchSheetOpen(true)
  }

  const selectedBranchUsers = usuarios.filter(u => u.sucursalId === selectedBranchId)
  const branchName = sucursales.find(s => s.id === selectedBranchId)?.nombre

  return (
    <AppLayout title="Usuarios">
      <div className="flex flex-col gap-6">
        <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setSelectedBranchId(null); }} className="w-full">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <TabsList className="w-full sm:w-auto">
              <TabsTrigger value="sucursales" className="flex-1 sm:flex-none flex gap-2 items-center text-[10px] md:text-sm">
                <Store className="h-3 w-3 md:h-4 md:w-4" />
                <span>Sucursales</span>
              </TabsTrigger>
              <TabsTrigger value="usuarios" className="flex-1 sm:flex-none flex gap-2 items-center text-[10px] md:text-sm">
                <Users className="h-3 w-3 md:h-4 md:w-4" />
                <span>Usuarios</span>
              </TabsTrigger>
            </TabsList>

            {activeTab === "sucursales" && !selectedBranchId && (
              <Button onClick={() => {
                setEditingBranch(null)
                setBranchForm({ nombre: "", ubicacion: "", telefono: "" })
                setIsBranchSheetOpen(true)
              }} className="w-full sm:w-auto font-bold uppercase tracking-wider text-xs">
                <Plus className="h-4 w-4 mr-2" />
                Nueva Sucursal
              </Button>
            )}

            {activeTab === "usuarios" && (
              <Button onClick={() => {
                setEditingUser(null)
                setUserForm({ nombre: "", correo: "", rol: "empleado", sucursalId: "", estado: "activo" })
                setIsUserSheetOpen(true)
              }} className="w-full sm:w-auto font-bold uppercase tracking-wider text-xs">
                <Plus className="h-4 w-4 mr-2" />
                Nuevo Usuario
              </Button>
            )}
          </div>

          <TabsContent value="sucursales">
            {selectedBranchId ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between bg-muted/30 p-4 rounded-lg border">
                  <div className="flex items-center gap-4">
                    <Button variant="outline" size="sm" onClick={() => setSelectedBranchId(null)}>
                      ← Volver a Sucursales
                    </Button>
                    <div>
                      <h2 className="text-xl font-bold">{branchName}</h2>
                      <p className="text-sm text-muted-foreground">Listado de empleados asignados</p>
                    </div>
                  </div>
                  <Button size="sm" onClick={() => {
                    setEditingUser(null)
                    setUserForm({ nombre: "", correo: "", rol: "empleado", sucursalId: selectedBranchId, estado: "activo" })
                    setIsUserSheetOpen(true)
                  }}>
                    <Plus className="h-4 w-4 mr-2" />
                    Añadir Empleado
                  </Button>
                </div>

                <Card>
                  <CardContent className="pt-6 overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nombre</TableHead>
                          <TableHead>Correo</TableHead>
                          <TableHead>Rol</TableHead>
                          <TableHead>Estado</TableHead>
                          <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedBranchUsers.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                              No hay empleados en esta sucursal.
                            </TableCell>
                          </TableRow>
                        ) : (
                          selectedBranchUsers.map((u) => (
                            <TableRow key={u.id}>
                              <TableCell className="font-medium">{u.nombre}</TableCell>
                              <TableCell>{u.correo}</TableCell>
                              <TableCell>
                                <Badge variant={u.rol === "admin" ? "default" : "secondary"}>
                                  {u.rol === "admin" ? "Admin" : "Empleado"}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge variant={u.estado === "activo" ? "outline" : "destructive"}>
                                  {u.estado}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                <Button variant="outline" size="sm" onClick={() => openEditUser(u)}>Editar</Button>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {sucursales.length === 0 ? (
                  <div className="col-span-full py-20 text-center border-2 border-dashed rounded-xl bg-muted/10">
                    <Store className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                    <h3 className="text-lg font-medium">No hay sucursales aún</h3>
                    <p className="text-muted-foreground mb-6">Crea tu primera sucursal para empezar a añadir empleados.</p>
                    <Button onClick={() => setIsBranchSheetOpen(true)}>Crear Sucursal</Button>
                  </div>
                ) : (
                  sucursales.map((s) => (
                    <Card key={s.id} className="group hover:shadow-md transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-start">
                          <div className="h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center">
                            <Store className="h-6 w-6 text-slate-900" />
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openEditBranch(s)}>Editar Detalles</DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-black font-bold" onClick={() => deleteSucursal(s.id)}>Eliminar</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                        <CardTitle className="mt-4 text-xl">{s.nombre}</CardTitle>
                        <CardDescription className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {s.ubicacion}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="pb-6">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
                          <Phone className="h-3 w-3" />
                          {s.telefono}
                        </div>
                        <Button 
                          className="w-full bg-slate-50 hover:bg-slate-100 text-slate-900 border border-slate-200 shadow-none font-bold italic" 
                          onClick={() => setSelectedBranchId(s.id)}
                        >
                          Ver {usuarios.filter(u => u.sucursalId === s.id).length} Empleados →
                        </Button>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="usuarios">
            <Card>
              <CardHeader>
                <CardTitle>Vista Global de Personal</CardTitle>
                <CardDescription>Censo completo de todos los usuarios registrados en el sistema.</CardDescription>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Correo</TableHead>
                      <TableHead>Sucursal</TableHead>
                      <TableHead>Rol</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead className="text-right">Acción</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {usuarios.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell className="font-medium">{u.nombre}</TableCell>
                        <TableCell>{u.correo}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {sucursales.find(s => s.id === u.sucursalId)?.nombre || "N/A"}
                          </Badge>
                        </TableCell>
                        <TableCell>{u.rol}</TableCell>
                        <TableCell>{u.estado}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="outline" size="sm" onClick={() => openEditUser(u)}>Editar</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Reused Dialogs from previous implementation with small adjustments */}
      <Dialog open={isUserSheetOpen} onOpenChange={setIsUserSheetOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingUser ? "Actualizar Empleado" : "Añadir a Sucursal"}</DialogTitle>
            <DialogDescription>
              Complete la información del empleado para su registro en el sistema.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="u-nombre">Nombre</Label>
              <Input value={userForm.nombre} onChange={(e) => setUserForm({...userForm, nombre: e.target.value})} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="u-correo">Correo</Label>
              <Input type="email" value={userForm.correo} onChange={(e) => setUserForm({...userForm, correo: e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Rol</Label>
                <Select value={userForm.rol} onValueChange={(v: any) => setUserForm({...userForm, rol: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="empleado">Empleado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Sucursal</Label>
                <Select value={userForm.sucursalId} onValueChange={(v) => setUserForm({...userForm, sucursalId: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {sucursales.map(s => <SelectItem key={s.id} value={s.id}>{s.nombre}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Lock className="h-4 w-4" />
                <span>Restringir Acceso a Páginas</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Las páginas seleccionadas no aparecerán en el menú lateral para este usuario.
              </p>
              <div className="grid grid-cols-1 gap-3">
                {AVAILABLE_PAGES.map((page) => (
                  <div key={page} className="flex items-center space-x-2">
                    <Checkbox 
                      id={`page-${page}`} 
                      checked={userForm.vistasRestringidas.includes(page)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setUserForm({
                            ...userForm,
                            vistasRestringidas: [...userForm.vistasRestringidas, page]
                          })
                        } else {
                          setUserForm({
                            ...userForm,
                            vistasRestringidas: userForm.vistasRestringidas.filter(p => p !== page)
                          })
                        }
                      }}
                    />
                    <Label 
                      htmlFor={`page-${page}`}
                      className="text-sm font-normal cursor-pointer"
                    >
                      {page}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSaveUser}>Confirmar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isBranchSheetOpen} onOpenChange={setIsBranchSheetOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingBranch ? "Editar Sucursal" : "Nueva Sucursal"}</DialogTitle>
            <DialogDescription>
              Información de la sucursal o estación de servicio.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Nombre</Label>
              <Input value={branchForm.nombre} onChange={(e) => setBranchForm({...branchForm, nombre: e.target.value})} />
            </div>
            <div className="grid gap-2">
              <Label>Ubicación</Label>
              <Input value={branchForm.ubicacion} onChange={(e) => setBranchForm({...branchForm, ubicacion: e.target.value})} />
            </div>
            <div className="grid gap-2">
              <Label>Teléfono</Label>
              <Input value={branchForm.telefono} onChange={(e) => setBranchForm({...branchForm, telefono: e.target.value})} />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSaveBranch}>Guardar Sucursal</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  )
}
