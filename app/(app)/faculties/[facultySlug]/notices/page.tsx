import { notFound } from "next/navigation";
import { Suspense } from "react";
import PageLoading from "@/app/(app)/PageLoading";
import { getScopedContentItems } from "@/app/(app)/scopedContent.data";
import { scopedContentTypes } from "@/app/(app)/scopedContent.types";
import StructuredData from "@/components/StructuredData";
import { CoreConfig, OrganizationsConfig } from "@/configuration";
import { stripHtmlTags } from "@/lib/html";
import { createPageMetadata, getCanonicalUrl } from "@/lib/pageMetadata";
import BlankFacultyNoticesPageContent from "@/templates/blank/faculties/[facultySlug]/notices/page.content";
import DefaultNoticesPageContent from "@/templates/default/faculties/[facultySlug]/notices/page.content";

export const dynamicParams = false;

export function generateStaticParams() {
  const facultySlugs = OrganizationsConfig.organizations
    .filter((organization) => organization.type === "Faculty")
    .flatMap((organization) => organization.slugs.map(({ slug }) => slug));

  return [
    ...facultySlugs.map((facultySlug) => ({ facultySlug })),
    { facultySlug: "__404__" },
  ];
}

function findFaculty(facultySlug: string) {
  return OrganizationsConfig.organizations.find(
    (organization) =>
      organization.type === "Faculty" &&
      organization.slugs.some(({ slug }) => slug === facultySlug),
  );
}

const PageContent =
  CoreConfig.template === "default"
    ? DefaultNoticesPageContent
    : CoreConfig.template === "blank"
      ? BlankFacultyNoticesPageContent
      : null;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ facultySlug: string }>;
}) {
  const { facultySlug } = await params;
  const faculty = findFaculty(facultySlug);
  if (!faculty) return {};

  const notices = getScopedContentItems("notices", faculty.id);
  const description = stripHtmlTags(
    notices.length > 0
      ? notices[0].summary
      : scopedContentTypes.notices.description,
  ).slice(0, 300);

  return createPageMetadata({
    title: `${faculty.name} Notices`,
    description,
    path: `/faculties/${facultySlug}/notices/`,
    image: faculty.logo || CoreConfig.logo || CoreConfig.logoIcon,
  });
}

export default async function Page({
  params,
}: {
  params: Promise<{ facultySlug: string }>;
}) {
  const { facultySlug } = await params;
  const faculty = findFaculty(facultySlug);
  if (!faculty || !PageContent) notFound();

  const notices = getScopedContentItems("notices", faculty.id);
  const description = stripHtmlTags(
    notices.length > 0
      ? notices[0].summary
      : scopedContentTypes.notices.description,
  ).slice(0, 300);
  const title = `${faculty.name} Notices`;
  const canonical = getCanonicalUrl(`/faculties/${facultySlug}/notices/`);

  return (
    <>
      <Suspense fallback={<PageLoading />}>
        <PageContent
          noticesConfig={notices}
          pageTitle={title}
          breadcrumbs={[
            { label: "Faculties", href: "/faculties/" },
            { label: faculty.name, href: `/faculties/${facultySlug}/` },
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
