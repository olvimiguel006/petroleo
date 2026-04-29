export type UserRole = "admin" | "empleado"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  vistasRestringidas?: string[]
  sucursalId?: string
}

interface MockUser extends User {
  password: string
}

const MOCK_USERS: MockUser[] = [
  {
    id: "1",
    email: "admin@example.com",
    password: "admin123",
    name: "Administrador",
    role: "admin",
    sucursalId: "1"
  },
  {
    id: "2",
    email: "empleado@example.com",
    password: "empleado123",
    name: "Empleado",
    role: "empleado",
    sucursalId: "1"
  },
]

export function validateCredentials(
  email: string,
  password: string,
  expectedRole: UserRole
): User | null {
  const user = MOCK_USERS.find(
    (u) => u.email === email && u.password === password && u.role === expectedRole
  )

  if (!user) return null

  const { password: _, ...userWithoutPassword } = user
  return userWithoutPassword
}

export function saveUserToStorage(user: User): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("auth_user", JSON.stringify(user))
  }
}

export function getUserFromStorage(): User | null {
  if (typeof window === "undefined") return null

  const stored = localStorage.getItem("auth_user")
  if (!stored) return null

  try {
    return JSON.parse(stored) as User
  } catch {
    return null
  }
}

export function removeUserFromStorage(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem("auth_user")
  }
}
