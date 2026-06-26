import type { PrismaClient } from '@prisma/client';
import { bootstrapOrganizationRbac } from '@/lib/rbac/bootstrap';
import { syncMembershipRbac } from '@/lib/rbac/syncMembership';
import { isWorkspaceBootstrapped, markWorkspaceBootstrapped } from '@/lib/rbac/bootstrapCache';

type Db = Omit<
  PrismaClient,
  '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'
> | PrismaClient;

/** Run full RBAC bootstrap at most once per workspace per server process. */
export async function ensureWorkspaceRbacOnce(
  client: Db,
  workspaceId: string,
  userId: string,
) {
  if (isWorkspaceBootstrapped(workspaceId)) return;

  await bootstrapOrganizationRbac(client, workspaceId, userId);
  await syncMembershipRbac(client, userId, workspaceId);
  markWorkspaceBootstrapped(workspaceId);
}
