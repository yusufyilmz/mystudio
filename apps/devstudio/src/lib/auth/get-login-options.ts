import { urls } from "@internal/config/urls";
import { supabaseConfigured } from "@mystudio/services/auth/config";
import { localTestLoginEnabled } from "@mystudio/services/auth/login";
import { googleAuthOrigin } from "@mystudio/services/auth/oauth";

import { appConfig } from "@/config/app";
import { env } from "@/env";
import { pageForgeCreationReturn } from "@/lib/pageforge/access/creation-return";

import { readDevAccount } from "./dev-account";

export type LoginSearchParams = { error?: string; next?: string };

export async function getLoginOptions(
  { error, next }: LoginSearchParams,
  signInWithGoogle: (next?: string) => Promise<void>,
) {
  const googleEnabled =
    supabaseConfigured(env) &&
    (!env.GOOGLE_AUTH_ORIGIN || !!googleAuthOrigin(env.GOOGLE_AUTH_ORIGIN));
  const initialCredentials = await readDevAccount();

  return {
    authFailed: error === "failed",
    errorCode: error,
    googleAction: googleEnabled
      ? signInWithGoogle.bind(null, pageForgeCreationReturn(next))
      : undefined,
    ...(initialCredentials && { initialCredentials }),
    routes: {
      backHref: "/",
      localTestEndpoint: localTestLoginEnabled(env)
        ? appConfig.routes.localTestLoginApi
        : undefined,
      privacyHref: appConfig.routes.privacy,
      sessionEndpoint: urls.auth.session(),
      successPath: "/studio",
      termsHref: appConfig.routes.terms,
    },
  };
}

export type LoginOptions = Awaited<ReturnType<typeof getLoginOptions>>;
