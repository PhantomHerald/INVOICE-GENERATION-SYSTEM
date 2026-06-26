/** In-process flags so RBAC bootstrap runs once per workspace, not per API call. */

const bootstrappedWorkspaces = new Set<string>();
let catalogSeeded = false;

export function isWorkspaceBootstrapped(workspaceId: string): boolean {
  return bootstrappedWorkspaces.has(workspaceId);
}

export function markWorkspaceBootstrapped(workspaceId: string): void {
  bootstrappedWorkspaces.add(workspaceId);
}

export function isCatalogSeeded(): boolean {
  return catalogSeeded;
}

export function markCatalogSeeded(): void {
  catalogSeeded = true;
}

export function resetBootstrapCacheForTests(): void {
  bootstrappedWorkspaces.clear();
  catalogSeeded = false;
}
