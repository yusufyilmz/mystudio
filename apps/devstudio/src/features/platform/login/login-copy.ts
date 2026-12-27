import type { Messages } from "@internal/config/i18n";

export function loginCopy({ login, legal }: Messages) {
  return {
    labels: login.form,
    legal: {
      and: legal.and,
      googleNotice: legal.googleNotice,
      notice: legal.notice,
      privacy: { title: legal.privacy.title },
      terms: { title: legal.terms.title },
    },
    siteText: login.siteLoginScreen.mystudio,
  };
}
