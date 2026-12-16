import { notFound } from "next/navigation";
import { Suspense } from "react";
import PageLoading from "@/app/(app)/PageLoading";
import { getScopedContentItems } from "@/app/(app)/scopedContent.data";
import { scopedContentTypes } from "@/app/(app)/scopedContent.types";
import StructuredData from "@/components/StructuredData";
import { CoreConfig, OrganizationsConfig } from "@/configuration";
import { stripHtmlTags } from "@/lib/html";
import { createPageMetadata, getCanonicalUrl } from "@/lib/pageMetadata";
import BlankClassPublicationsPageContent from "@/templates/blank/classes/[classSlug]/publications/page.content";
import DefaultPublicationsPageContent from "@/templates/default/classes/[classSlug]/publications/page.content";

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
    ? DefaultPublicationsPageContent
    : CoreConfig.template === "blank"
      ? BlankClassPublicationsPageContent
      : null;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ classSlug: string }>;
}) {
  const { classSlug } = await params;
  const classItem = findClass(classSlug);
  if (!classItem) return {};

  const publications = getScopedContentItems("publications", classItem.id);
  const description = stripHtmlTags(
    publications.length > 0
      ? publications[0].summary
      : scopedContentTypes.publications.description,
  ).slice(0, 300);

  return createPageMetadata({
    title: `${classItem.name} Publications`,
    description,
    path: `/classes/${classSlug}/publications/`,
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

  const publications = getScopedContentItems("publications", classItem.id);
  const description = stripHtmlTags(
    publications.length > 0
      ? publications[0].summary
      : scopedContentTypes.publications.description,
  ).slice(0, 300);
  const title = `${classItem.name} Publications`;
  const canonical = getCanonicalUrl(`/classes/${classSlug}/publications/`);

  return (
    <>
      <Suspense fallback={<PageLoading />}>
        <PageContent
          publicationsConfig={publications}
          pageTitle={title}
          breadcrumbs={[
            { label: "Classes", href: "/classes/" },
            { label: classItem.name, href: `/classes/${classSlug}/` },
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
