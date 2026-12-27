import { ArrowUpRight, Menu } from "lucide-react";

import { Button } from "../../../actions/button";
import { FloatingPanel, FloatingPanelLabel } from "../../../overlays/floating-panel";
import { MenuItem } from "../../../overlays/menu-item";
import { Header } from "../../header";
import { HeaderNav } from "./HeaderNav";
import { headerStyles } from "./styles";
import type { PortfolioHeaderProps, PortfolioLink } from "./types";

function HeaderMenu({
  cta,
  links,
  label,
  menuLabel,
}: {
  cta?: PortfolioHeaderProps["cta"];
  links: readonly PortfolioLink[];
  label: string;
  menuLabel: string;
}) {
  return (
    <div className={headerStyles.menu}>
      <FloatingPanel
        align="end"
        className={headerStyles.dropdown}
        collisionPadding={12}
        mode="menu"
        sideOffset={10}
        trigger={
          <Button
            className={headerStyles.menuTrigger}
            size="icon-sm"
            tooltip={menuLabel}
            variant="neutral"
          >
            <Menu aria-hidden="true" />
          </Button>
        }
      >
        <FloatingPanelLabel className={headerStyles.dropdownHeading}>{label}</FloatingPanelLabel>
        {links.map(({ href, label: text }) => (
          <MenuItem href={href} key={href}>
            {text}
          </MenuItem>
        ))}
        {cta && (
          <MenuItem asChild className={headerStyles.menuCta}>
            <a href={cta.href}>
              {cta.label}
              <ArrowUpRight aria-hidden="true" size={14} />
            </a>
          </MenuItem>
        )}
      </FloatingPanel>
    </div>
  );
}

/** Keep the same destinations in the desktop nav and the compact menu. */
export function PortfolioHeader({
  brand,
  links,
  labels,
  cta,
  actions,
  contentClassName,
}: PortfolioHeaderProps) {
  return (
    <div className={headerStyles.shell}>
      <div className={contentClassName}>
        <Header
          actions={
            <div className={headerStyles.actions}>
              {cta && (
                <a className={headerStyles.cta} href={cta.href}>
                  {cta.label}
                  <ArrowUpRight aria-hidden="true" size={14} />
                </a>
              )}
              {cta && actions && <span aria-hidden="true" className={headerStyles.divider} />}
              {actions}
              {links.length > 0 && (
                <HeaderMenu
                  cta={cta}
                  label={labels.sections}
                  links={links}
                  menuLabel={labels.menu}
                />
              )}
            </div>
          }
          className={headerStyles.bar}
          context="portfolio"
          leading={brand}
          navigation={links.length > 0 && <HeaderNav label={labels.sections} links={links} />}
        />
      </div>
    </div>
  );
}
