import type { MetadataRoute } from "next";
import {
  MENU_PATH_MAP,
  ORGANIZATION_ROUTE_MAP,
  PEOPLE_SECTION_KEYS,
  SCOPED_CONTENT_ROUTE_MAP,
} from "@/app/sitemap";
import { NavigationConfig } from "@/configuration";
import { getCanonicalUrl } from "@/lib/pageMetadata";

export const dynamic = "force-static";

const disabledPaths = MENU_PATH_MAP.filter(
  (item) => !NavigationConfig.enabledNavigations.includes(item.menu),
).map((item) => item.path);

disabledPaths.push(
  ...SCOPED_CONTENT_ROUTE_MAP.filter(
    (route) => !NavigationConfig.enabledNavigations.includes(route.menu),
  ).flatMap((contentRoute) => [
    `/school/${contentRoute.path}/`,
    ...ORGANIZATION_ROUTE_MAP.map(
      (organizationRoute) =>
        `/${organizationRoute.path}/*/${contentRoute.path}/`,
    ),
  ]),
);

if (
  !PEOPLE_SECTION_KEYS.some((section) =>
    NavigationConfig.enabledNavigations.includes(section),
  )
) {
  disabledPaths.push("/people/");
}

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/setup/", "/404.html", "/cdn-cgi/", ...disabledPaths],
    },
    sitemap: getCanonicalUrl("/sitemap.xml"),
  };
}
