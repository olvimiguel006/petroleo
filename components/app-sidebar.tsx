"use client"

import { Link, useLocation } from "react-router-dom"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import {
  FileText,
  Fuel,
  LogOut,
  Settings,
  Users,
  BarChart3,
  DollarSign,
  CreditCard,
  Truck,
  Building2,
  History,
} from "lucide-react"

const navigationItems = [
  {
    title: "Facturacion",
    url: "/facturacion",
    icon: FileText,
    roles: ["admin", "empleado"],
  },
  {
    title: "Historial de Compras",
    url: "/compras-diesel",
    icon: History,
    roles: ["admin", "empleado"],
  },
  {
    title: "Clientes",
    url: "/clientes",
    icon: CreditCard,
    roles: ["admin", "empleado"],
  },
  {
    title: "Proveedores",
    url: "/proveedores",
    icon: Truck,
    roles: ["admin", "empleado"],
  },
  {
    title: "Inventario Diesel",
    url: "/inventario",
    icon: Fuel,
    roles: ["admin", "empleado"],
  },
  {
    title: "Cierre de Caja",
    url: "/cierre",
    icon: BarChart3,
    roles: ["admin", "empleado"],
  },
]

const adminItems = [
  {
    title: "Ajustes de Precios",
    url: "/ajustes",
    icon: DollarSign,
    roles: ["admin"],
  },
  {
    title: "Usuarios",
    url: "/usuarios",
    icon: Users,
    roles: ["admin"],
  },
  {
    title: "Reportes",
    url: "/reportes",
    icon: BarChart3,
    roles: ["admin"],
  },
]

export function AppSidebar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const pathname = location.pathname
  const isAdmin = user?.role === "admin"

  const filteredNavigationItems = navigationItems.filter((item) => {
    const isRestricted = user?.vistasRestringidas?.includes(item.title)
    return !isRestricted
  })

  const filteredAdminItems = adminItems.filter((item) => {
    const isRestricted = user?.vistasRestringidas?.includes(item.title)
    return item.roles.includes(user?.role || "") && !isRestricted
  })

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-black text-primary-foreground">
            <Fuel className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-semibold text-sm">Sistema de Gestion</h2>
            <p className="text-xs text-muted-foreground">Combustibles</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu Principal</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {filteredNavigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.url}
                    tooltip={item.title}
                  >
                    <Link to={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {isAdmin && filteredAdminItems.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>Administracion</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {filteredAdminItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.url}
                      tooltip={item.title}
                    >
                      <Link to={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarSeparator />

      <SidebarFooter className="p-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-muted-foreground text-sm font-medium">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <div className="flex items-center gap-2">
                <Badge variant={isAdmin ? "default" : "secondary"} className="text-xs">
                  {isAdmin ? "Admin" : "Empleado"}
                </Badge>
              </div>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-start"
            onClick={logout}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Cerrar Sesion
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
