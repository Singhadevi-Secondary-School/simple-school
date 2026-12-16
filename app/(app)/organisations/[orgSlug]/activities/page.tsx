import { notFound } from "next/navigation";
import { Suspense } from "react";
import PageLoading from "@/app/(app)/PageLoading";
import { getScopedContentItems } from "@/app/(app)/scopedContent.data";
import { scopedContentTypes } from "@/app/(app)/scopedContent.types";
import StructuredData from "@/components/StructuredData";
import { CoreConfig, OrganizationsConfig } from "@/configuration";
import { stripHtmlTags } from "@/lib/html";
import { createPageMetadata, getCanonicalUrl } from "@/lib/pageMetadata";
import BlankOrganizationActivitiesPageContent from "@/templates/blank/organisations/[orgSlug]/activities/page.content";
import DefaultActivitiesPageContent from "@/templates/default/organisations/[orgSlug]/activities/page.content";

export const dynamicParams = false;

export function generateStaticParams() {
  const organizationSlugs = OrganizationsConfig.organizations
    .filter((organization) => organization.type === "Others")
    .flatMap((organization) => organization.slugs.map(({ slug }) => slug));

  return [
    ...organizationSlugs.map((orgSlug) => ({ orgSlug })),
    { orgSlug: "__404__" },
  ];
}

function findOrganization(orgSlug: string) {
  return OrganizationsConfig.organizations.find(
    (organization) =>
      organization.type === "Others" &&
      organization.slugs.some(({ slug }) => slug === orgSlug),
  );
}

const PageContent =
  CoreConfig.template === "default"
    ? DefaultActivitiesPageContent
    : CoreConfig.template === "blank"
      ? BlankOrganizationActivitiesPageContent
      : null;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ orgSlug: string }>;
}) {
  const { orgSlug } = await params;
  const organization = findOrganization(orgSlug);
  if (!organization) return {};

  const activities = getScopedContentItems("activities", organization.id);
  const description = stripHtmlTags(
    activities.length > 0
      ? activities[0].summary
      : scopedContentTypes.activities.description,
  ).slice(0, 300);

  return createPageMetadata({
    title: `${organization.name} Activities`,
    description,
    path: `/organisations/${orgSlug}/activities/`,
    image: organization.logo || CoreConfig.logo || CoreConfig.logoIcon,
  });
}

export default async function Page({
  params,
}: {
  params: Promise<{ orgSlug: string }>;
}) {
  const { orgSlug } = await params;
  const organization = findOrganization(orgSlug);
  if (!organization || !PageContent) notFound();

  const activities = getScopedContentItems("activities", organization.id);
  const description = stripHtmlTags(
    activities.length > 0
      ? activities[0].summary
      : scopedContentTypes.activities.description,
  ).slice(0, 300);
  const title = `${organization.name} Activities`;
  const canonical = getCanonicalUrl(`/organisations/${orgSlug}/activities/`);

  return (
    <>
      <Suspense fallback={<PageLoading />}>
        <PageContent
          activitiesConfig={activities}
          pageTitle={title}
          breadcrumbs={[
            { label: "Organisations", href: "/organisations/" },
            {
              label: organization.name,
              href: `/organisations/${orgSlug}/`,
            },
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
