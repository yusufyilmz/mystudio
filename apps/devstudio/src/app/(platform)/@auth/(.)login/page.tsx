import { LoginDialog } from "@/features/platform/login/LoginDialog";
import { getLoginOptions, type LoginSearchParams } from "@/lib/auth/get-login-options";

import { signInWithGoogle } from "../../login/actions";

export default async function LoginPopup({
  searchParams,
}: {
  searchParams: Promise<LoginSearchParams>;
}) {
  return <LoginDialog {...getLoginOptions(await searchParams, signInWithGoogle)} />;
}
