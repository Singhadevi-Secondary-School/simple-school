import { NextResponse } from "next/server";
import sitemap, {
  MENU_PATH_MAP,
  ORGANIZATION_ROUTE_MAP,
  PEOPLE_SECTION_KEYS,
  SCOPED_CONTENT_ROUTE_MAP,
} from "@/app/sitemap";
import {
  ContentsConfig,
  NavigationConfig,
  OrganizationsConfig,
  PeopleConfig,
  ResultsConfig,
} from "@/configuration";
import {
  getCanonicalUrl,
  getSiteDescription,
  getSiteName,
} from "@/lib/pageMetadata";

export const dynamic = "force-static";

const CONTENT_ROUTE_TITLES: Record<string, string> = {
  activities: "Activities",
  notices: "Notices",
  publications: "Publications",
};

function getSitemapSlug(slugs: { slug: string; isActive: boolean }[]) {
  return slugs.find((slug) => slug.isActive)?.slug || slugs[0]?.slug;
}

export function GET() {
  const lines: string[] = [];
  const sitemapUrls = new Set(sitemap().map(({ url }) => url));
  const listedUrls = new Set<string>();

  function addPage(label: string, url: string | undefined) {
    if (url && sitemapUrls.has(url)) {
      lines.push(`- **${label}:** ${url}`);
      listedUrls.add(url);
    }
  }

  const siteName = getSiteName();
  lines.push(`# ${siteName}`);

  const siteDescription = getSiteDescription().replace(/\s+/g, " ").trim();
  if (siteDescription) {
    lines.push("", siteDescription);
  }

  lines.push("", "## Important Pages", "");
  for (const item of MENU_PATH_MAP) {
    if (!NavigationConfig.enabledNavigations.includes(item.menu)) continue;

    const label =
      item.menu === "contact"
        ? "Contact & Feedback"
        : item.menu === "home"
          ? "Home"
          : item.menu
              .split("-")
              .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
              .join(" ");
    addPage(label, getCanonicalUrl(item.path));
  }

  for (const [contentType, path] of [
    ["notice", "notices"],
    ["publication", "publications"],
    ["activity", "activities"],
  ]) {
    if (!NavigationConfig.enabledNavigations.includes(path)) continue;

    const items = ContentsConfig.list.filter(
      (item) => item.type === contentType,
    );
    if (items.length === 0) continue;

    lines.push("", `## ${CONTENT_ROUTE_TITLES[path]}`, "");
    for (const item of items) {
      const slug = getSitemapSlug(item.slugs);
      const url = slug ? getCanonicalUrl(`/${path}/${slug}/`) : undefined;
      if (url && sitemapUrls.has(url)) {
        lines.push(`- **${item.title}** (${item.date})`, `  ${url}`);
        listedUrls.add(url);
      }
    }
  }

  for (const organizationRoute of ORGANIZATION_ROUTE_MAP) {
    if (!NavigationConfig.enabledNavigations.includes(organizationRoute.menu)) {
      continue;
    }

    const organizations = OrganizationsConfig.organizations.filter(
      (organization) => organization.type === organizationRoute.type,
    );
    if (organizations.length === 0) continue;

    const sectionTitle =
      organizationRoute.menu.charAt(0).toUpperCase() +
      organizationRoute.menu.slice(1);
    lines.push("", `## ${sectionTitle}`, "");

    for (const organization of organizations) {
      const slug = getSitemapSlug(organization.slugs);
      const url = slug
        ? getCanonicalUrl(`/${organizationRoute.path}/${slug}/`)
        : undefined;
      addPage(organization.name, url);
    }
  }

  if (
    PEOPLE_SECTION_KEYS.some((section) =>
      NavigationConfig.enabledNavigations.includes(section),
    ) &&
    PeopleConfig.people.length > 0
  ) {
    lines.push("", "## People", "");
    for (const person of PeopleConfig.people) {
      const slug = getSitemapSlug(person.slugs);
      const url = slug ? getCanonicalUrl(`/people/${slug}/`) : undefined;
      addPage(person.name, url);
    }
  }

  if (
    NavigationConfig.enabledNavigations.includes("results") &&
    ResultsConfig.results.length > 0
  ) {
    lines.push("", "## Results", "");
    for (const result of ResultsConfig.results) {
      const slug = getSitemapSlug(result.slugs);
      const url = slug ? getCanonicalUrl(`/results/${slug}/`) : undefined;
      addPage(result.title, url);
    }
  }

  const schoolPages = SCOPED_CONTENT_ROUTE_MAP.filter((route) =>
    NavigationConfig.enabledNavigations.includes(route.menu),
  );
  if (schoolPages.length > 0) {
    lines.push("", "## School Pages", "");
    for (const route of schoolPages) {
      addPage(
        `${siteName} ${CONTENT_ROUTE_TITLES[route.path]}`,
        getCanonicalUrl(`/school/${route.path}/`),
      );
    }
  }

  const organizationPages = ORGANIZATION_ROUTE_MAP.filter((route) =>
    NavigationConfig.enabledNavigations.includes(route.menu),
  );
  if (organizationPages.length > 0 && schoolPages.length > 0) {
    lines.push("", "## Organization Content Pages", "");
    for (const organizationRoute of organizationPages) {
      const organizations = OrganizationsConfig.organizations.filter(
        (organization) => organization.type === organizationRoute.type,
      );
      for (const organization of organizations) {
        const slug = getSitemapSlug(organization.slugs);
        if (!slug) continue;

        for (const contentRoute of schoolPages) {
          const url = getCanonicalUrl(
            `/${organizationRoute.path}/${slug}/${contentRoute.path}/`,
          );
          addPage(
            `${organization.name} ${CONTENT_ROUTE_TITLES[contentRoute.path]}`,
            url,
          );
        }
      }
    }
  }

  const unlistedPages = sitemap()
    .map(({ url }) => url)
    .filter((url) => !listedUrls.has(url));
  if (unlistedPages.length > 0) {
    lines.push("", "## Other Public Pages", "");
    for (const url of unlistedPages) {
      lines.push(`- ${url}`);
    }
  }

  lines.push("", "## Technical Details", "");
  const sitemapUrl = getCanonicalUrl("/sitemap.xml");
  const robotsUrl = getCanonicalUrl("/robots.txt");
  if (sitemapUrl) lines.push(`- Sitemap: ${sitemapUrl}`);
  if (robotsUrl) lines.push(`- Robots: ${robotsUrl}`);

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
