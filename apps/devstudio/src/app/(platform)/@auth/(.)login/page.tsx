import { signInWithGoogle } from "@/actions/auth/login";
import { LoginDialog } from "@/features/platform/login/LoginDialog";
import { getLoginOptions, type LoginSearchParams } from "@/lib/auth/get-login-options";

export default async function LoginPopup({
  searchParams,
}: {
  searchParams: Promise<LoginSearchParams>;
}) {
  return <LoginDialog {...(await getLoginOptions(await searchParams, signInWithGoogle))} />;
}
