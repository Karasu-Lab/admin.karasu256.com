'use server';

import { log } from '@karasu-lab/utils/server';
import {
  RepositorySetup,
  type NpmRepositorySetupResult,
  type RepositorySetupFailure,
  type TemplateRepositorySetupResult,
} from '@/lib/repository-setup';

function failure(caught: unknown): RepositorySetupFailure {
  const cause = caught instanceof Error ? caught.cause : undefined;
  log(
    'repository_setup_failed',
    {
      message: caught instanceof Error ? caught.message : String(caught),
      cause: cause instanceof Error ? cause.message : cause === undefined ? undefined : String(cause),
    },
    'error'
  );
  return { failed: true };
}

export async function startNpmRepositorySetupAction(input: {
  organizationId: string;
  npmRepositoryName: string;
}): Promise<NpmRepositorySetupResult | RepositorySetupFailure> {
  try {
    return await new RepositorySetup().startNpm(input.organizationId, input.npmRepositoryName);
  } catch (caught) {
    return failure(caught);
  }
}

export async function startTemplateRepositorySetupAction(input: {
  organizationId: string;
  templateRepositoryName: string;
}): Promise<TemplateRepositorySetupResult | RepositorySetupFailure> {
  try {
    return await new RepositorySetup().startTemplate(input.organizationId, input.templateRepositoryName);
  } catch (caught) {
    return failure(caught);
  }
}

export async function unlinkNpmSetupAction(organizationId: string): Promise<void> {
  await new RepositorySetup().unlinkNpm(organizationId);
}
