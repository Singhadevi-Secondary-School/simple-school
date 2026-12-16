import type { PageContentProps } from "@/app/(app)/publications/page.types";
import { getActiveSlug } from "@/lib/slugs";
import { ActionCard, PageHeader } from "@/templates/default/components";
import styles from "@/templates/default/shared.module.css";

function PageContent({
  publicationsConfig,
  pageTitle = "Publications",
  breadcrumbs = [{ label: "Publications" }],
}: PageContentProps) {
  return (
    <section className={styles.container} aria-label={pageTitle}>
      <PageHeader
        title={pageTitle}
        description="Browse journals, newsletters, and other publications."
        breadcrumbs={breadcrumbs}
      />

      {publicationsConfig.length === 0 ? (
        <p className={styles.emptyState}>No publications yet.</p>
      ) : (
        <div className={styles.grid3}>
          {publicationsConfig.map((publication) => (
            <ActionCard
              key={publication.id}
              title={publication.title}
              summary={publication.summary}
              href={`/publications/${getActiveSlug(publication.slugs)}/`}
              date={publication.date}
              category={publication.category}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default PageContent;
