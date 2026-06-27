import { Role } from "@/lib/auth";

export type AppRoute =
  | "/app"
  | "/app/projects"
  | "/app/services"
  | "/app/store"
  | "/app/orders"
  | "/app/suppliers"
  | "/app/contracts"
  | "/app/invoices";

const ALL_ROUTES: AppRoute[] = [
  "/app",
  "/app/projects",
  "/app/services",
  "/app/store",
  "/app/orders",
  "/app/suppliers",
  "/app/contracts",
  "/app/invoices",
];

export const ROLE_ACCESS: Record<Exclude<Role, null>, AppRoute[]> = {
  admin: ALL_ROUTES,
  client: ["/app", "/app/projects", "/app/services", "/app/contracts", "/app/invoices"],
  engineer: ["/app", "/app/projects", "/app/services", "/app/contracts"],
  contractor: ["/app", "/app/projects", "/app/store", "/app/orders"],
  supplier: ["/app", "/app/store", "/app/orders", "/app/suppliers"],
};

export function canAccess(role: Role, route: AppRoute): boolean {
  if (!role) return false;
  return ROLE_ACCESS[role].includes(route);
}
