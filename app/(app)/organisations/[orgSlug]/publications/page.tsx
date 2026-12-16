import { notFound } from "next/navigation";
import { Suspense } from "react";
import PageLoading from "@/app/(app)/PageLoading";
import { getScopedContentItems } from "@/app/(app)/scopedContent.data";
import { scopedContentTypes } from "@/app/(app)/scopedContent.types";
import StructuredData from "@/components/StructuredData";
import { CoreConfig, OrganizationsConfig } from "@/configuration";
import { stripHtmlTags } from "@/lib/html";
import { createPageMetadata, getCanonicalUrl } from "@/lib/pageMetadata";
import BlankOrganizationPublicationsPageContent from "@/templates/blank/organisations/[orgSlug]/publications/page.content";
import DefaultPublicationsPageContent from "@/templates/default/organisations/[orgSlug]/publications/page.content";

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
    ? DefaultPublicationsPageContent
    : CoreConfig.template === "blank"
      ? BlankOrganizationPublicationsPageContent
      : null;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ orgSlug: string }>;
}) {
  const { orgSlug } = await params;
  const organization = findOrganization(orgSlug);
  if (!organization) return {};

  const publications = getScopedContentItems("publications", organization.id);
  const description = stripHtmlTags(
    publications.length > 0
      ? publications[0].summary
      : scopedContentTypes.publications.description,
  ).slice(0, 300);

  return createPageMetadata({
    title: `${organization.name} Publications`,
    description,
    path: `/organisations/${orgSlug}/publications/`,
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

  const publications = getScopedContentItems("publications", organization.id);
  const description = stripHtmlTags(
    publications.length > 0
      ? publications[0].summary
      : scopedContentTypes.publications.description,
  ).slice(0, 300);
  const title = `${organization.name} Publications`;
  const canonical = getCanonicalUrl(`/organisations/${orgSlug}/publications/`);

  return (
    <>
      <Suspense fallback={<PageLoading />}>
        <PageContent
          publicationsConfig={publications}
          pageTitle={title}
          breadcrumbs={[
            { label: "Organisations", href: "/organisations/" },
            {
              label: organization.name,
              href: `/organisations/${orgSlug}/`,
            },
            { label: "Publications" },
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
