import { notFound } from "next/navigation";
import { Suspense } from "react";
import PageLoading from "@/app/(app)/PageLoading";
import { getScopedContentItems } from "@/app/(app)/scopedContent.data";
import StructuredData from "@/components/StructuredData";
import { CoreConfig } from "@/configuration";
import { SCHOOL_ORGANIZATION_ID } from "@/configuration/organizations";
import { stripHtmlTags } from "@/lib/html";
import { createPageMetadata, getCanonicalUrl } from "@/lib/pageMetadata";
import BlankSchoolNoticesPageContent from "@/templates/blank/school/notices/page.content";
import DefaultNoticesPageContent from "@/templates/default/school/notices/page.content";

const schoolName = CoreConfig.schoolName?.trim() || "School";
const title = `${schoolName} Notices`;
const notices = getScopedContentItems("notices", SCHOOL_ORGANIZATION_ID);
const description = stripHtmlTags(
  notices.length > 0 ? notices[0].summary : "School notices and announcements.",
).slice(0, 300);
const PageContent =
  CoreConfig.template === "default"
    ? DefaultNoticesPageContent
    : CoreConfig.template === "blank"
      ? BlankSchoolNoticesPageContent
      : null;

export const metadata = createPageMetadata({
  title,
  description,
  path: "/school/notices/",
  image: CoreConfig.logo || CoreConfig.logoIcon,
});

export default function Page() {
  if (!PageContent) notFound();
  const canonical = getCanonicalUrl("/school/notices/");

  return (
    <>
      <Suspense fallback={<PageLoading />}>
        <PageContent
          noticesConfig={notices}
          pageTitle={title}
          breadcrumbs={[
            { label: schoolName, href: "/about/" },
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
