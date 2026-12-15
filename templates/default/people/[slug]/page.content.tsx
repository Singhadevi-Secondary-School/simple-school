import { Mail, Phone } from "lucide-react";
import type { PageContentProps } from "@/app/(app)/people/[slug]/page.types";
import SmartLink from "@/components/ui/SmartLink";
import { PageHeader } from "@/templates/default/components";
import styles from "@/templates/default/shared.module.css";

function PageContent({ person }: PageContentProps) {
  const hasContactDetails = Boolean(person.email || person.phone);

  return (
    <section className={styles.container} aria-label={`${person.name} profile`}>
      <PageHeader
        title={person.name}
        description={
          person.schoolPositions.length > 0 ? (
            <p className={styles.pageDescription}>
              {person.schoolPositions.join(", ")}
            </p>
          ) : undefined
        }
        breadcrumbs={[{ label: person.name }]}
        variant="card"
      />

      {(person.photo || hasContactDetails) && (
        <section
          className={styles.contactCard}
          aria-label="Profile and contact details"
        >
          <div className={styles.contactCardInner}>
            {person.photo ? (
              <img
                className={styles.contactProfileImage}
                src={person.photo}
                alt={person.name}
              />
            ) : (
              <span className={styles.contactAvatar} aria-hidden="true">
                {person.name.trim().charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          {hasContactDetails && (
            <section
              className={styles.contactMethods}
              aria-label="Contact details"
            >
              {person.email && (
                <div className={styles.contactMethod}>
                  <span className={styles.contactMethodLabel}>
                    <Mail size={18} aria-hidden="true" />
                    Email
                  </span>
                  <SmartLink href={`mailto:${person.email}`} target="_self">
                    {person.email}
                  </SmartLink>
                </div>
              )}
              {person.phone && (
                <div className={styles.contactMethod}>
                  <span className={styles.contactMethodLabel}>
                    <Phone size={18} aria-hidden="true" />
                    Phone
                  </span>
                  <SmartLink href={`tel:${person.phone}`} target="_self">
                    {person.phone}
                  </SmartLink>
                </div>
              )}
            </section>
          )}
        </section>
      )}

      {person.associations.length > 0 && (
        <section
          className={styles.storyCard}
          aria-label="Associated classes, faculties and organisations"
        >
          <h2 className={styles.sectionTitle}>
            Association
          </h2>
          <dl className={styles.keyInfoList}>
            {person.associations.map((association) => (
              <div
                className={styles.keyInfoRow}
                key={JSON.stringify([association.id, association.position])}
              >
                <dt>
                  {association.organizationType === "Others"
                    ? "Organisation"
                    : association.organizationType}
                </dt>
                <dd>
                  {association.href ? (
                    <SmartLink
                      className={styles.organizationBadge}
                      href={association.href}
                    >
                      {association.name}
                    </SmartLink>
                  ) : (
                    association.name
                  )}
                  {" - "}
                  {association.position}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {person.schedules.length > 0 && (
        <section className={styles.storyCard} aria-label="Schedule">
          <h2 className={styles.sectionTitle}>Schedule</h2>
          <dl className={styles.keyInfoList}>
            {person.schedules.map((schedule) => (
              <div
                className={styles.keyInfoRow}
                key={`${schedule.weekday}-${schedule.from}-${schedule.to}-${schedule.description ?? ""}`}
              >
                <dt>{schedule.description || schedule.weekday}</dt>
                <dd>
                  {schedule.description && `${schedule.weekday}, `}
                  <time dateTime={schedule.from}>{schedule.from}</time>
                  {" - "}
                  <time dateTime={schedule.to}>{schedule.to}</time>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </section>
  );
}

export default PageContent;
