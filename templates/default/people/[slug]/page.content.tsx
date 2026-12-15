import { Building2, Mail, Phone } from "lucide-react";
import type { PageContentProps } from "@/app/(app)/people/[slug]/page.types";
import SmartLink from "@/components/ui/SmartLink";
import { PageHeader } from "@/templates/default/components";
import styles from "@/templates/default/shared.module.css";

function PageContent({ person }: PageContentProps) {
  const hasContactDetails = Boolean(person.email || person.phone);
  const contactMethods = hasContactDetails && (
    <section
      className={
        person.photo
          ? styles.contactMethods
          : `${styles.contactMethods} ${styles.contactMethodsStandalone}`
      }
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
  );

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

      {person.photo && (
        <section
          className={styles.contactCard}
          aria-label={
            hasContactDetails
              ? "Profile photo and contact details"
              : "Profile photo"
          }
        >
          <div className={styles.contactCardInner}>
            <img
              className={styles.contactProfileImage}
              src={person.photo}
              alt={person.name}
            />
          </div>
          {contactMethods}
        </section>
      )}
      {!person.photo && contactMethods}

      {person.associations.length > 0 && (
        <section
          className={styles.peopleSection}
          aria-label="Associated classes, faculties and organisations"
        >
          <h2 className={styles.sectionTitle}>Associations</h2>
          <div className={styles.personAssociationGrid}>
            {person.associations.map((association) => (
              <article
                className={styles.personAssociationCard}
                key={JSON.stringify([association.id, association.position])}
              >
                {association.logo ? (
                  <img
                    className={styles.organizationLogo}
                    src={association.logo}
                    alt=""
                  />
                ) : (
                  <span className={styles.organizationMark} aria-hidden="true">
                    <Building2 size={22} />
                  </span>
                )}
                <div className={styles.personAssociationInfo}>
                  <h3 className={styles.personAssociationName}>
                    {association.href ? (
                      <SmartLink href={association.href}>
                        {association.name}
                      </SmartLink>
                    ) : (
                      association.name
                    )}
                  </h3>
                  <p className={styles.personAssociationPosition}>
                    {association.position}
                  </p>
                </div>
              </article>
            ))}
          </div>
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
