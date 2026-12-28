import { defaultUiMessages } from "../../layout/locale/default-messages";

export const loginLabels = {
  access: defaultUiMessages.loginPanel.access,
  email: defaultUiMessages.loginPanel.email,
  emailPlaceholder: defaultUiMessages.loginPanel.emailPlaceholder,
  failure: defaultUiMessages.loginPanel.failure,
  google: defaultUiMessages.loginPanel.google,
  hidePassword: defaultUiMessages.loginPanel.hidePassword,
  invalidEmail: defaultUiMessages.loginPanel.invalidEmail,
  invalidEmailHint: defaultUiMessages.loginPanel.invalidEmailHint,
  localFailure: defaultUiMessages.loginPanel.localFailure,
  localLogin: defaultUiMessages.loginPanel.localLogin,
  localNotice: defaultUiMessages.loginPanel.localNotice,
  orEmail: defaultUiMessages.loginPanel.orEmail,
  password: defaultUiMessages.loginPanel.password,
  showPassword: defaultUiMessages.loginPanel.showPassword,
  signingIn: defaultUiMessages.loginPanel.signingIn,
  visualDescription: defaultUiMessages.loginPanel.visualDescription,
  visualTitle: defaultUiMessages.loginPanel.visualTitle,
};

export const siteLoginText = {
  backLabel: defaultUiMessages.siteLoginScreen.backLabel,
  brand: defaultUiMessages.siteLoginScreen.brand,
  description: defaultUiMessages.siteLoginScreen.description,
  errors: {
    google_failed: defaultUiMessages.siteLoginScreen.googleFailed,
    not_owner: defaultUiMessages.siteLoginScreen.notOwner,
    setup: defaultUiMessages.siteLoginScreen.setupError,
  },
  eyebrow: defaultUiMessages.siteLoginScreen.eyebrow,
  submitLabel: defaultUiMessages.siteLoginScreen.submitLabel,
  titleLines: [
    defaultUiMessages.siteLoginScreen.titleFirst,
    defaultUiMessages.siteLoginScreen.titleSecond,
  ] as readonly [string, string],
};

export const loginLegal = {
  and: defaultUiMessages.siteLoginLegal.and,
  googleNotice: defaultUiMessages.siteLoginLegal.googleNotice,
  notice: defaultUiMessages.siteLoginLegal.notice,
  privacy: { title: defaultUiMessages.siteLoginLegal.privacyTitle },
  terms: { title: defaultUiMessages.siteLoginLegal.termsTitle },
};
