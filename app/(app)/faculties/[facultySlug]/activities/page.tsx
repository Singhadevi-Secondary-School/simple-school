import { notFound } from "next/navigation";
import { Suspense } from "react";
import PageLoading from "@/app/(app)/PageLoading";
import { getScopedContentItems } from "@/app/(app)/scopedContent.data";
import { scopedContentTypes } from "@/app/(app)/scopedContent.types";
import StructuredData from "@/components/StructuredData";
import { CoreConfig, OrganizationsConfig } from "@/configuration";
import { stripHtmlTags } from "@/lib/html";
import { createPageMetadata, getCanonicalUrl } from "@/lib/pageMetadata";
import BlankFacultyActivitiesPageContent from "@/templates/blank/faculties/[facultySlug]/activities/page.content";
import DefaultActivitiesPageContent from "@/templates/default/faculties/[facultySlug]/activities/page.content";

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
    ? DefaultActivitiesPageContent
    : CoreConfig.template === "blank"
      ? BlankFacultyActivitiesPageContent
      : null;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ facultySlug: string }>;
}) {
  const { facultySlug } = await params;
  const faculty = findFaculty(facultySlug);
  if (!faculty) return {};

  const activities = getScopedContentItems("activities", faculty.id);
  const description = stripHtmlTags(
    activities.length > 0
      ? activities[0].summary
      : scopedContentTypes.activities.description,
  ).slice(0, 300);

  return createPageMetadata({
    title: `${faculty.name} Activities`,
    description,
    path: `/faculties/${facultySlug}/activities/`,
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

  const activities = getScopedContentItems("activities", faculty.id);
  const description = stripHtmlTags(
    activities.length > 0
      ? activities[0].summary
      : scopedContentTypes.activities.description,
  ).slice(0, 300);
  const title = `${faculty.name} Activities`;
  const canonical = getCanonicalUrl(`/faculties/${facultySlug}/activities/`);

  return (
    <>
      <Suspense fallback={<PageLoading />}>
        <PageContent
          activitiesConfig={activities}
          pageTitle={title}
          breadcrumbs={[
            { label: "Faculties", href: "/faculties/" },
            { label: faculty.name, href: `/faculties/${facultySlug}/` },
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
