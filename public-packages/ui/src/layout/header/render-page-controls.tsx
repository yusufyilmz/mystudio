import { ArrowUpRight } from "lucide-react";

import { Button } from "../../actions/button";
import { ProfileMenu } from "../../navigation/profile-menu";
import { ThemeSettingsToggle } from "../../theme/controls/theme-settings-toggle";
import { HeaderSearchForm } from "./HeaderSearchForm";
import type { PageHeaderProps } from "./types";

function renderAccountControls({
  signedIn,
  signIn,
  profileMenu,
}: Pick<PageHeaderProps, "signedIn" | "signIn" | "profileMenu">) {
  if (signedIn) {
    return profileMenu && "initials" in profileMenu ? (
      <ProfileMenu {...profileMenu} />
    ) : (
      profileMenu
    );
  }
  if (!signIn) return null;
  return (
    <Button
      className="max-lg:px-s max-sm:px-2 max-sm:text-xs"
      endIcon={<ArrowUpRight aria-hidden className="max-lg:hidden" />}
      href={signIn.href}
      linkAs={signIn.linkAs}
      size="lg"
      variant="outline"
    >
      {signIn.label}
    </Button>
  );
}

// Leave absent slots empty so Header only adds a divider when both groups are visible.
export function renderPageHeaderControls({
  signedIn,
  signIn,
  profileMenu,
  actions,
  searchForm,
  language,
  settings,
  theme,
}: Pick<
  PageHeaderProps,
  | "signedIn"
  | "signIn"
  | "profileMenu"
  | "actions"
  | "searchForm"
  | "language"
  | "settings"
  | "theme"
>) {
  const account = renderAccountControls({ profileMenu, signedIn, signIn });
  const appearance = theme && <ThemeSettingsToggle {...(theme === true ? {} : theme)} />;
  return {
    actions:
      searchForm || language || appearance ? (
        <>
          {actions}
          {searchForm && <HeaderSearchForm {...searchForm} />}
          {language}
          {appearance}
        </>
      ) : (
        actions
      ),
    settings: account ? (
      <>
        {settings}
        {account}
      </>
    ) : (
      settings
    ),
  };
}
