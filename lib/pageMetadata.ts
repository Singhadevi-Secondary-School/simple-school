import type { Metadata } from "next";
import {
  ContentsConfig,
  CoreConfig,
  NavigationConfig,
  OrganizationsConfig,
  PeopleConfig,
  ResultsConfig,
} from "@/configuration";

const CONTENT_TYPE_BY_ROUTE: Record<
  string,
  "notice" | "publication" | "activity"
> = {
  notices: "notice",
  publications: "publication",
  activities: "activity",
};

const ORGANIZATION_TYPE_BY_ROUTE: Record<
  string,
  "Class" | "Faculty" | "Others"
> = {
  classes: "Class",
  faculties: "Faculty",
  organisations: "Others",
};

export function getSiteName() {
  return CoreConfig.schoolName?.trim() || "School Website";
}

export function getAuthorName() {
  return CoreConfig.schoolName?.trim() || getSiteName();
}

export function getSiteDescription() {
  return CoreConfig.seoDescription?.trim() || "A school website.";
}

export function truncateDescription(text: string): string {
  if (text.length <= 160) return text;
  return `${text.slice(0, 157)}...`;
}

export function getTwitterHandle() {
  const twitterSocial = NavigationConfig.socials.find((s) =>
    /twitter\.com|x\.com/i.test(s.url),
  );
  if (twitterSocial) {
    const match = twitterSocial.url.match(/(?:twitter\.com|x\.com)\/([^/]+)/);
    if (match) return `@${match[1]}`;
  }

  return undefined;
}

type PageMetadataOptions = {
  title: string;
  description?: string;
  path: string;
  image?: string;
  keywords?: string[];
  type?: "website" | "article";
  publishedTime?: string;
  section?: string;
  tags?: string[];
};

export function getSiteUrl() {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://localhost:3000";
  return new URL(siteUrl.endsWith("/") ? siteUrl : `${siteUrl}/`);
}

export function getCanonicalUrl(path: string) {
  const siteUrl = getSiteUrl();
  if (!siteUrl) return undefined;

  const segments = path.split("/").filter(Boolean);
  const route = segments[0];
  const slug = segments[1];

  if (route && slug) {
    let activeSlug: string | undefined;

    const contentType = CONTENT_TYPE_BY_ROUTE[route];
    const organizationType = ORGANIZATION_TYPE_BY_ROUTE[route];

    if (contentType) {
      const content = ContentsConfig.list.find(
        (item) =>
          item.type === contentType &&
          item.slugs.some((itemSlug) => itemSlug.slug === slug),
      );
      activeSlug = content?.slugs.find((itemSlug) => itemSlug.isActive)?.slug;
      activeSlug ??= content?.slugs[0]?.slug;
    } else if (organizationType) {
      const organization = OrganizationsConfig.organizations.find(
        (item) =>
          item.type === organizationType &&
          item.slugs.some((itemSlug) => itemSlug.slug === slug),
      );
      activeSlug = organization?.slugs.find(
        (itemSlug) => itemSlug.isActive,
      )?.slug;
      activeSlug ??= organization?.slugs[0]?.slug;
    } else if (route === "people") {
      const person = PeopleConfig.people.find((item) =>
        item.slugs.some((itemSlug) => itemSlug.slug === slug),
      );
      activeSlug = person?.slugs.find((itemSlug) => itemSlug.isActive)?.slug;
      activeSlug ??= person?.slugs[0]?.slug;
    } else if (route === "results") {
      const result = ResultsConfig.results.find((item) =>
        item.slugs.some((itemSlug) => itemSlug.slug === slug),
      );
      activeSlug = result?.slugs.find((itemSlug) => itemSlug.isActive)?.slug;
      activeSlug ??= result?.slugs[0]?.slug;
    }

    if (activeSlug) {
      segments[1] = activeSlug;
    }
  }

  const canonicalPath = `/${segments.join("/")}${path.endsWith("/") ? "/" : ""}`;
  return new URL(canonicalPath.replace(/^\/+/, ""), siteUrl).toString();
}

export function getAbsoluteUrl(pathOrUrl: string) {
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }

  return getCanonicalUrl(pathOrUrl) || pathOrUrl;
}

export function createPageMetadata({
  title,
  description,
  path,
  image,
  keywords,
  type = "website",
  publishedTime,
  section,
  tags,
}: PageMetadataOptions): Metadata {
  const canonical = getCanonicalUrl(path);
  const imageUrl = getAbsoluteUrl(image || "/favicon.ico");
  const siteName = getSiteName();
  const authorName = getAuthorName();
  const resolvedDescription = truncateDescription(
    description?.trim() || getSiteDescription(),
  );

  const coreKeywords = CoreConfig.seoKeywords || [];
  const resolvedKeywords = keywords
    ? [...keywords, ...coreKeywords]
    : coreKeywords;

  return {
    title,
    description: resolvedDescription,
    keywords: resolvedKeywords,
    authors: [{ name: authorName }],
    alternates: canonical
      ? {
          canonical,
          languages: { en: canonical },
        }
      : undefined,
    openGraph: {
      type,
      url: canonical,
      title,
      description: resolvedDescription,
      siteName,
      locale: "en_US",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      ...(type === "article"
        ? {
            publishedTime,
            section,
            tags,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      ...(getTwitterHandle()
        ? { site: getTwitterHandle(), creator: getTwitterHandle() }
        : {}),
      title,
      description: resolvedDescription,
      images: [{ url: imageUrl, alt: resolvedDescription }],
    },
    robots: { index: true, follow: true },
  };
}
