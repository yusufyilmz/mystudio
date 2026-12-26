import { getMessages } from "@internal/config/i18n";

import { LoginDialog } from "@/features/platform/login/LoginDialog";
import { LoginScreen } from "@/features/platform/login/LoginScreen";
import { getInterfaceLocale } from "@/lib/i18n/get-interface-locale";

import { signInWithGoogle } from "../../login/actions";
export default async function LoginPopup({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  return (
    <LoginDialog title={getMessages(await getInterfaceLocale("/login")).legal.signIn}>
      <LoginScreen params={await searchParams} popup signInWithGoogle={signInWithGoogle} />
    </LoginDialog>
  );
}
