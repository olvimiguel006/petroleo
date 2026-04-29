import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function exportToCSV(data: any[], fileName: string) {
  if (data.length === 0) return

  const headers = Object.keys(data[0]).join(",")
  const rows = data.map(obj => 
    Object.values(obj)
      .map(val => (typeof val === 'string' ? `"${val}"` : val))
      .join(",")
  )
  const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n")
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement("a")
  link.setAttribute("href", encodedUri)
  link.setAttribute("download", `${fileName}_${new Date().toISOString().split('T')[0]}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
