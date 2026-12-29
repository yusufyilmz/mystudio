import Image from "next/image";

import { getMessages, type Locale } from "@internal/config/i18n";
import { SiteLoginScreen } from "@mystudio/ui/site-login";

import type { LoginOptions } from "@/lib/auth/get-login-options";
import { platformHomeHref } from "@/lib/i18n/labels";

import { loginCopy } from "./login-copy";

export function LoginScreen({
  locale,
  layout = "page",
  ...options
}: LoginOptions & { locale: Locale; layout?: "page" | "dialog" }) {
  return (
    <SiteLoginScreen
      {...options}
      {...loginCopy(getMessages(locale))}
      contentId={layout === "dialog" ? "login-panel" : "admin-content"}
      layout={layout}
      routes={{ ...options.routes, backHref: platformHomeHref(locale) }}
      showBrandRow={false}
      visual={
        // The file has transparent margins, so it grows past the column to line up with the copy.
        <Image
          alt=""
          className="h-auto w-full max-w-md justify-self-center min-[900px]:-my-4 min-[900px]:ms-[-8%] min-[900px]:w-[117%] min-[900px]:max-w-none min-[900px]:justify-self-start motion-safe:motion-fade [--motion-fade-duration:580ms] in-data-[animation=none]:animate-none"
          height={941}
          sizes="(max-width: 899px) 448px, 592px"
          src="/login/portfolio-orbit.webp"
          width={1672}
        />
      }
    />
  );
}
