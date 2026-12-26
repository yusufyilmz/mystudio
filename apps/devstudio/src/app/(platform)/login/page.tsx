import { LoginScreen } from "@/features/platform/login/LoginScreen";

import { signInWithGoogle } from "./actions";
export const metadata = { robots: { follow: false, index: false } };
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  return <LoginScreen params={await searchParams} signInWithGoogle={signInWithGoogle} />;
}
