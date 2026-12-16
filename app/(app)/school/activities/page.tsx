import { notFound } from "next/navigation";
import { Suspense } from "react";
import PageLoading from "@/app/(app)/PageLoading";
import { getScopedContentItems } from "@/app/(app)/scopedContent.data";
import StructuredData from "@/components/StructuredData";
import { CoreConfig } from "@/configuration";
import { SCHOOL_ORGANIZATION_ID } from "@/configuration/organizations";
import { stripHtmlTags } from "@/lib/html";
import { createPageMetadata, getCanonicalUrl } from "@/lib/pageMetadata";
import BlankSchoolActivitiesPageContent from "@/templates/blank/school/activities/page.content";
import DefaultActivitiesPageContent from "@/templates/default/school/activities/page.content";

const schoolName = CoreConfig.schoolName?.trim() || "School";
const title = `${schoolName} Activities`;
const activities = getScopedContentItems("activities", SCHOOL_ORGANIZATION_ID);
const description = stripHtmlTags(
  activities.length > 0
    ? activities[0].summary
    : "School activities and events.",
).slice(0, 300);
const PageContent =
  CoreConfig.template === "default"
    ? DefaultActivitiesPageContent
    : CoreConfig.template === "blank"
      ? BlankSchoolActivitiesPageContent
      : null;

export const metadata = createPageMetadata({
  title,
  description,
  path: "/school/activities/",
  image: CoreConfig.logo || CoreConfig.logoIcon,
});

export default function Page() {
  if (!PageContent) notFound();
  const canonical = getCanonicalUrl("/school/activities/");

  return (
    <>
      <Suspense fallback={<PageLoading />}>
        <PageContent
          activitiesConfig={activities}
          pageTitle={title}
          breadcrumbs={[
            { label: schoolName, href: "/about/" },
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
