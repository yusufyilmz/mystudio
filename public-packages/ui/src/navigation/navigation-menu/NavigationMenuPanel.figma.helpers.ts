import figma from "figma";

import { withTemplate } from "../../__mocks__/nested-example.figma.helpers";
import {
  destinationValue,
  navigationMenuIcon,
  navigationMenuLinkTemplate,
} from "./NavigationMenuLink.figma.helpers";

export function navigationMenuLinks(instance: figma.InstanceHandle, path?: string[]) {
  return instance
    .findLayers(
      (layer) =>
        layer.type === "INSTANCE" &&
        (navigationMenuLinkTemplate.symbolIds.includes(layer.symbolId) ||
          layer.codeConnectId() === navigationMenuLinkTemplate.id),
      { path },
    )
    .flatMap((layer) =>
      layer.type === "INSTANCE" ? withTemplate(navigationMenuLinkTemplate)(layer) : [],
    );
}

export function fallbackNavigationMenuPanel(title: string) {
  return figma.code`<NavigationMenuPanel>
    <NavigationMenuLink href="#${destinationValue(title)}" title={${JSON.stringify(title)}} />
  </NavigationMenuPanel>`;
}

function renderGroup(instance: figma.InstanceHandle, group: string) {
  const heading = instance.findText("Group label", { path: [group] });
  const links = navigationMenuLinks(instance, [group]);
  if (!links.length) return undefined;

  return figma.code`<div className="flex flex-col gap-s">
    ${heading.type === "TEXT" ? figma.code`<p className="px-sm text-xs font-medium text-muted-foreground">{${JSON.stringify(heading.textContent)}}</p>` : ""}
    ${links}
  </div>`;
}

function renderFeature(instance: figma.InstanceHandle) {
  const options = { path: ["Featured template"] };
  const title = instance.findText("Title", options);
  if (title.type !== "TEXT") return undefined;

  const label = instance.findText("Group label", options);
  const description = instance.findText("Description", options);
  const caption = instance.findText("Caption", options);
  const iconLayer = instance.findInstance("Template icon", options);
  const icon = iconLayer.type === "INSTANCE" ? navigationMenuIcon(iconLayer) : undefined;
  const action = instance.findInstance("Browse templates", options);
  const actionCode = action.type === "INSTANCE" ? action.executeTemplate().example : [];

  return {
    example: figma.code`<div className="flex">
    <Card className="flex-1 overflow-hidden" layout="custom" type="subtle">
      <Background className="flex flex-1 flex-col gap-md p-sm sm:p-lg" effect="orbs" fill="muted">
        ${label.type === "TEXT" ? figma.code`<p className="text-xs font-medium text-muted-foreground">{${JSON.stringify(label.textContent)}}</p>` : ""}
        ${icon?.example ?? ""}
        <p className="text-2xl font-semibold">{${JSON.stringify(title.textContent)}}</p>
        ${description.type === "TEXT" ? figma.code`<p className="text-sm text-muted-foreground">{${JSON.stringify(description.textContent)}}</p>` : ""}
        ${actionCode.every((part) => part.type === "CODE") ? actionCode : ""}
        ${caption.type === "TEXT" ? figma.code`<p className="text-xs text-muted-foreground">{${JSON.stringify(caption.textContent)}}</p>` : ""}
      </Background>
    </Card>
  </div>`,
    imports: icon?.imports ?? [],
  };
}

export const navigationMenuPanelTemplate = {
  id: "mystudio-v2-navigation-menu-panel",
  render(instance: figma.InstanceHandle) {
    const destinations = renderGroup(instance, "Destinations");
    const resources = renderGroup(instance, "Resources");
    const feature = renderFeature(instance);
    // Some previews resolve the nested panel handle without its descendants.
    const hasContent = Boolean(destinations || resources || feature);
    return {
      example: hasContent
        ? figma.code`<NavigationMenuPanel>${destinations ?? ""}${resources ?? ""}${feature?.example ?? ""}</NavigationMenuPanel>`
        : fallbackNavigationMenuPanel("Templates"),
      imports: [
        'import { NavigationMenuPanel } from "@mystudio/ui/navigation-menu";',
        ...(!hasContent
          ? ['import { NavigationMenuLink } from "@mystudio/ui/navigation-menu";']
          : []),
        ...(feature
          ? [
              'import { Background } from "@mystudio/ui/background";',
              'import { Card } from "@mystudio/ui/card";',
              ...feature.imports,
            ]
          : []),
      ],
      metadata: { nestable: true },
    };
  },
  symbolIds: ["775:12600"],
};
