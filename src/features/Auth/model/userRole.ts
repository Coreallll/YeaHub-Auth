export interface UserRole {
  name: string;
}

export function hasAdminRole(roles: readonly UserRole[] = []): boolean {
  return roles.some((role) => role.name === "admin");
}
