import { notFound } from "next/navigation";
import { Suspense } from "react";
import PageLoading from "@/app/(app)/PageLoading";
import { getScopedContentItems } from "@/app/(app)/scopedContent.data";
import StructuredData from "@/components/StructuredData";
import { CoreConfig } from "@/configuration";
import { SCHOOL_ORGANIZATION_ID } from "@/configuration/organizations";
import { stripHtmlTags } from "@/lib/html";
import { createPageMetadata, getCanonicalUrl } from "@/lib/pageMetadata";
import BlankSchoolPublicationsPageContent from "@/templates/blank/school/publications/page.content";
import DefaultPublicationsPageContent from "@/templates/default/school/publications/page.content";

const schoolName = CoreConfig.schoolName?.trim() || "School";
const title = `${schoolName} Publications`;
const publications = getScopedContentItems(
  "publications",
  SCHOOL_ORGANIZATION_ID,
);
const description = stripHtmlTags(
  publications.length > 0
    ? publications[0].summary
    : "School publications and articles.",
).slice(0, 300);
const PageContent =
  CoreConfig.template === "default"
    ? DefaultPublicationsPageContent
    : CoreConfig.template === "blank"
      ? BlankSchoolPublicationsPageContent
      : null;

export const metadata = createPageMetadata({
  title,
  description,
  path: "/school/publications/",
  image: CoreConfig.logo || CoreConfig.logoIcon,
});

export default function Page() {
  if (!PageContent) notFound();
  const canonical = getCanonicalUrl("/school/publications/");

  return (
    <>
      <Suspense fallback={<PageLoading />}>
        <PageContent
          publicationsConfig={publications}
          pageTitle={title}
          breadcrumbs={[
            { label: schoolName, href: "/about/" },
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
