import { Role } from "@/lib/auth";

export type AppRoute =
  | "/app"
  | "/app/projects"
  | "/app/services"
  | "/app/store"
  | "/app/orders"
  | "/app/suppliers"
  | "/app/contracts"
  | "/app/invoices"
  | "/app/blueprints"
  | "/app/users";

const ALL_ROUTES: AppRoute[] = [
  "/app",
  "/app/projects",
  "/app/services",
  "/app/store",
  "/app/orders",
  "/app/suppliers",
  "/app/contracts",
  "/app/invoices",
  "/app/blueprints",
  "/app/users",
];

export const ROLE_ACCESS: Record<Exclude<Role, null>, AppRoute[]> = {
  admin: ALL_ROUTES,
  client: ["/app", "/app/projects", "/app/services", "/app/store", "/app/orders", "/app/contracts", "/app/invoices"],
  engineer: ["/app", "/app/projects", "/app/services", "/app/contracts", "/app/blueprints"],
  contractor: ["/app", "/app/projects", "/app/store", "/app/orders", "/app/blueprints"],
  supplier: ["/app", "/app/store", "/app/orders"],
};

export function canAccess(role: Role, route: AppRoute): boolean {
  if (!role) return false;
  return ROLE_ACCESS[role].includes(route);
}
