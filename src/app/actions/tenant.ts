'use server';

import { log } from '@karasu-lab/utils/server';
import { getGithubAppInstallUrl, uninstallTenantBot } from '@/lib/api-auth';
import { markTenantSetupCompleted } from '@/lib/setup-completion';
import { TenantAccess } from '@/lib/tenant-access';
import { WebhookSecrets } from '@/lib/webhook-secret';

export type GithubAppInstallUrlResult =
  { installUrl: string; error?: undefined } | { installUrl?: undefined; error: 'unauthorized' | 'install_url_failed' };

export async function getGithubAppInstallUrlAction(): Promise<GithubAppInstallUrlResult> {
  try {
    await new TenantAccess().requireUserId();
  } catch (caught) {
    log('github_app_install_url_failed', { message: caught instanceof Error ? caught.message : String(caught) }, 'error');
    return { error: 'unauthorized' };
  }
  try {
    return { installUrl: await getGithubAppInstallUrl() };
  } catch (caught) {
    log('github_app_install_url_failed', { message: caught instanceof Error ? caught.message : String(caught) }, 'error');
    return { error: 'install_url_failed' };
  }
}

export async function uninstallBotAction(organizationId: string): Promise<void> {
  const { userId } = await new TenantAccess().requireSetupRole(organizationId);
  await uninstallTenantBot(organizationId, { userId });
}

export async function markSetupCompletedAction(organizationId: string): Promise<void> {
  await new TenantAccess().requireSetupRole(organizationId);
  await markTenantSetupCompleted(organizationId);
}

export async function rotateWebhookSecretAction(organizationId: string): Promise<string> {
  await new TenantAccess().requireSetupRole(organizationId);
  const secrets = new WebhookSecrets();
  const secret = secrets.generate();
  await secrets.set(organizationId, secret);
  return secret;
}
