import { TenantSettingsClient } from '@/components/tenant-settings-client';
import { getClientConfig } from '@/lib/client-config';

export default async function TenantSettingsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const query = (await searchParams) ?? {};
  const clientConfig = getClientConfig();
  const authApiUrl = clientConfig.authApiUrl;
  const settingsUrl = `${clientConfig.appUrl}/tenants/${id}/tenant-settings`;

  return <TenantSettingsClient tenantId={id} authApiUrl={authApiUrl} settingsUrl={settingsUrl} linkError={query.error ?? null} />;
}
