import { notFound } from "next/navigation";
import { Suspense } from "react";
import PageLoading from "@/app/(app)/PageLoading";
import { getScopedContentItems } from "@/app/(app)/scopedContent.data";
import { scopedContentTypes } from "@/app/(app)/scopedContent.types";
import StructuredData from "@/components/StructuredData";
import { CoreConfig, OrganizationsConfig } from "@/configuration";
import { stripHtmlTags } from "@/lib/html";
import { createPageMetadata, getCanonicalUrl } from "@/lib/pageMetadata";
import BlankClassNoticesPageContent from "@/templates/blank/classes/[classSlug]/notices/page.content";
import DefaultNoticesPageContent from "@/templates/default/classes/[classSlug]/notices/page.content";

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
    ? DefaultNoticesPageContent
    : CoreConfig.template === "blank"
      ? BlankClassNoticesPageContent
      : null;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ classSlug: string }>;
}) {
  const { classSlug } = await params;
  const classItem = findClass(classSlug);
  if (!classItem) return {};

  const notices = getScopedContentItems("notices", classItem.id);
  const description = stripHtmlTags(
    notices.length > 0
      ? notices[0].summary
      : scopedContentTypes.notices.description,
  ).slice(0, 300);

  return createPageMetadata({
    title: `${classItem.name} Notices`,
    description,
    path: `/classes/${classSlug}/notices/`,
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

  const notices = getScopedContentItems("notices", classItem.id);
  const description = stripHtmlTags(
    notices.length > 0
      ? notices[0].summary
      : scopedContentTypes.notices.description,
  ).slice(0, 300);
  const title = `${classItem.name} Notices`;
  const canonical = getCanonicalUrl(`/classes/${classSlug}/notices/`);

  return (
    <>
      <Suspense fallback={<PageLoading />}>
        <PageContent
          noticesConfig={notices}
          pageTitle={title}
          breadcrumbs={[
            { label: "Classes", href: "/classes/" },
            { label: classItem.name, href: `/classes/${classSlug}/` },
            { label: "Notices" },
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
