export const ROLES = {
  ADMIN: "ADMIN",
  MANAGER: "MANAGER",
  WORKER: "WORKER",
};

export function canAccessClients(role) {
  return role === ROLES.ADMIN || role === ROLES.MANAGER;
}

export function canAccessItems(role) {
  return role === ROLES.ADMIN || role === ROLES.MANAGER;
}

export function canAccessStaff(role) {
  return role === ROLES.ADMIN;
}

export function canAccessSettings(role) {
  return role === ROLES.ADMIN;
}

export function canAccessOrders(role) {
  return (
    role === ROLES.ADMIN ||
    role === ROLES.MANAGER ||
    role === ROLES.WORKER
  );
}

export function canManageUsers(role) {
  return role === ROLES.ADMIN;
}

export function canManageStatuses(role) {
  return role === ROLES.ADMIN;
}

export function canManageClients(role) {
  return role === ROLES.ADMIN || role === ROLES.MANAGER;
}

export function canManageItems(role) {
  return role === ROLES.ADMIN || role === ROLES.MANAGER;
}

export function canManageOrders(role) {
  return (
    role === ROLES.ADMIN ||
    role === ROLES.MANAGER ||
    role === ROLES.WORKER
  );
}

export function canAccessReports(role) {
  return role === ROLES.ADMIN || role === ROLES.MANAGER;
}
