import { notFound } from "next/navigation";
import { Suspense } from "react";
import PageLoading from "@/app/(app)/PageLoading";
import { getScopedContentItems } from "@/app/(app)/scopedContent.data";
import { scopedContentTypes } from "@/app/(app)/scopedContent.types";
import StructuredData from "@/components/StructuredData";
import { CoreConfig, OrganizationsConfig } from "@/configuration";
import { stripHtmlTags } from "@/lib/html";
import { createPageMetadata, getCanonicalUrl } from "@/lib/pageMetadata";
import BlankFacultyPublicationsPageContent from "@/templates/blank/faculties/[facultySlug]/publications/page.content";
import DefaultPublicationsPageContent from "@/templates/default/faculties/[facultySlug]/publications/page.content";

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
    ? DefaultPublicationsPageContent
    : CoreConfig.template === "blank"
      ? BlankFacultyPublicationsPageContent
      : null;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ facultySlug: string }>;
}) {
  const { facultySlug } = await params;
  const faculty = findFaculty(facultySlug);
  if (!faculty) return {};

  const publications = getScopedContentItems("publications", faculty.id);
  const description = stripHtmlTags(
    publications.length > 0
      ? publications[0].summary
      : scopedContentTypes.publications.description,
  ).slice(0, 300);

  return createPageMetadata({
    title: `${faculty.name} Publications`,
    description,
    path: `/faculties/${facultySlug}/publications/`,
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

  const publications = getScopedContentItems("publications", faculty.id);
  const description = stripHtmlTags(
    publications.length > 0
      ? publications[0].summary
      : scopedContentTypes.publications.description,
  ).slice(0, 300);
  const title = `${faculty.name} Publications`;
  const canonical = getCanonicalUrl(`/faculties/${facultySlug}/publications/`);

  return (
    <>
      <Suspense fallback={<PageLoading />}>
        <PageContent
          publicationsConfig={publications}
          pageTitle={title}
          breadcrumbs={[
            { label: "Faculties", href: "/faculties/" },
            { label: faculty.name, href: `/faculties/${facultySlug}/` },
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
