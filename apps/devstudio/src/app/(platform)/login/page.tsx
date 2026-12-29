import { signInWithGoogle } from "@/actions/auth/login";
import { LoginScreen } from "@/features/platform/login/LoginScreen";
import { getLoginOptions, type LoginSearchParams } from "@/lib/auth/get-login-options";
import { getInterfaceLocale } from "@/lib/i18n/get-interface-locale";

export const metadata = { robots: { follow: false, index: false } };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<LoginSearchParams>;
}) {
  return (
    <LoginScreen
      {...(await getLoginOptions(await searchParams, signInWithGoogle))}
      locale={await getInterfaceLocale("/login")}
    />
  );
}
