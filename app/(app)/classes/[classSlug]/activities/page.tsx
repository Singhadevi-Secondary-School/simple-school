import { notFound } from "next/navigation";
import { Suspense } from "react";
import PageLoading from "@/app/(app)/PageLoading";
import { getScopedContentItems } from "@/app/(app)/scopedContent.data";
import { scopedContentTypes } from "@/app/(app)/scopedContent.types";
import StructuredData from "@/components/StructuredData";
import { CoreConfig, OrganizationsConfig } from "@/configuration";
import { stripHtmlTags } from "@/lib/html";
import { createPageMetadata, getCanonicalUrl } from "@/lib/pageMetadata";
import BlankClassActivitiesPageContent from "@/templates/blank/classes/[classSlug]/activities/page.content";
import DefaultActivitiesPageContent from "@/templates/default/classes/[classSlug]/activities/page.content";

export const dynamicParams = false;

export function generateStaticParams() {
  const classSlugs = OrganizationsConfig.organizations
    .filter((organization) => organization.type === "Class")
    .flatMap((organization) => organization.slugs.map(({ slug }) => slug));

  return [
    ...classSlugs.map((classSlug) => ({ classSlug })),
    { classSlug: "__404__" },
  ];
}

function findClass(classSlug: string) {
  return OrganizationsConfig.organizations.find(
    (organization) =>
      organization.type === "Class" &&
      organization.slugs.some(({ slug }) => slug === classSlug),
  );
}

const PageContent =
  CoreConfig.template === "default"
    ? DefaultActivitiesPageContent
    : CoreConfig.template === "blank"
      ? BlankClassActivitiesPageContent
      : null;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ classSlug: string }>;
}) {
  const { classSlug } = await params;
  const classItem = findClass(classSlug);
  if (!classItem) return {};

  const activities = getScopedContentItems("activities", classItem.id);
  const description = stripHtmlTags(
    activities.length > 0
      ? activities[0].summary
      : scopedContentTypes.activities.description,
  ).slice(0, 300);

  return createPageMetadata({
    title: `${classItem.name} Activities`,
    description,
    path: `/classes/${classSlug}/activities/`,
    image: classItem.logo || CoreConfig.logo || CoreConfig.logoIcon,
  });
}

export default async function Page({
  params,
}: {
  params: Promise<{ classSlug: string }>;
}) {
  const { classSlug } = await params;
  const classItem = findClass(classSlug);
  if (!classItem || !PageContent) notFound();

  const activities = getScopedContentItems("activities", classItem.id);
  const description = stripHtmlTags(
    activities.length > 0
      ? activities[0].summary
      : scopedContentTypes.activities.description,
  ).slice(0, 300);
  const title = `${classItem.name} Activities`;
  const canonical = getCanonicalUrl(`/classes/${classSlug}/activities/`);

  return (
    <>
      <Suspense fallback={<PageLoading />}>
        <PageContent
          activitiesConfig={activities}
          pageTitle={title}
          breadcrumbs={[
            { label: "Classes", href: "/classes/" },
            { label: classItem.name, href: `/classes/${classSlug}/` },
            { label: "Activities" },
          ]}
        />
      </Suspense>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: title,
          description,
          ...(canonical ? { url: canonical } : {}),
        }}
      />
    </>
  );
}
