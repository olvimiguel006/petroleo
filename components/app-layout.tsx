"use client"

import * as React from "react"
import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/lib/auth-context"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"

interface AppLayoutProps {
  children: React.ReactNode
  title: string
}

export function AppLayout({ children, title }: AppLayoutProps) {
  const { user, isLoading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isLoading && !user) {
      navigate("/")
    }

    if (!isLoading && user && user.role === "empleado" && user.vistasRestringidas?.includes(title)) {
      navigate("/facturacion")
    }
  }, [user, isLoading, navigate, title])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Cargando...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b px-4">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <h1 className="font-semibold">{title}</h1>
          </div>
          <div className="flex items-center gap-2">
            {user.role === "admin" ? (
              <Badge className="bg-slate-900 text-white font-black uppercase text-[10px] tracking-widest px-2">
                Modo Administrador
              </Badge>
            ) : (
              <Badge variant="outline" className="text-slate-500 font-bold uppercase text-[10px] tracking-widest px-2">
                Personal: {user.name}
              </Badge>
            )}
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
