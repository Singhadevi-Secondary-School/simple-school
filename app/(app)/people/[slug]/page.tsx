import { join } from "node:path";
import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import type React from "react";
import { Suspense } from "react";
import StructuredData from "@/components/StructuredData";
import { CoreConfig, OrganizationsConfig, PeopleConfig } from "@/configuration";
import { readConfigurationFromFile } from "@/configuration/configurationFiles";
import {
  type TOutput as OrganizationOutput,
  buildSchema as organizationSchema,
} from "@/configuration/organization";
import type { TModel as OrganizationsModel } from "@/configuration/organizations";
import { SCHOOL_ORGANIZATION_ID } from "@/configuration/organizations";
import type { TModel as PersonModel } from "@/configuration/person";
import { buildSchema as personSchema } from "@/configuration/person";
import { createPageMetadata, getCanonicalUrl } from "@/lib/pageMetadata";
import { getActiveSlug } from "@/lib/slugs";
import { getTemplateType, Templates } from "@/lib/templates";
import PageLoading from "../../PageLoading";
import type { PageContentProps, PersonAssociation } from "./page.types";

const templateType = getTemplateType("people/[slug]");
const PageContent =
  templateType === Templates.Client
    ? dynamic<PageContentProps>(
        () =>
          import(
            `@/templates/${CoreConfig.template}/people/[slug]/page.content`
          ),
        { ssr: true },
      )
    : templateType === Templates.Server
      ? ((
          await import(
            `@/templates/${CoreConfig.template}/people/[slug]/page.content`
          )
        ).default as React.ComponentType<PageContentProps>)
      : null;

export const dynamicParams = false;

export function generateStaticParams() {
  const slugs = PeopleConfig.people.flatMap((person) =>
    person.slugs.map(({ slug }) => slug),
  );

  return [...slugs.map((slug) => ({ slug })), { slug: "__404__" }];
}

const emptyOrganization: OrganizationOutput = { summary: "", people: [] };

function readOrganizationDetails(organizationId: string): OrganizationOutput {
  try {
    return organizationSchema.parse(
      readConfigurationFromFile(
        join("organizations", `${organizationId}.json`),
      ),
    ) as OrganizationOutput;
  } catch {
    return emptyOrganization;
  }
}

function getOrganizationRoute(
  type: OrganizationsModel["organizations"][number]["type"],
) {
  switch (type) {
    case "Class":
      return "classes";
    case "Faculty":
      return "faculties";
    case "Others":
      return "organisations";
    default:
      return undefined;
  }
}

function getPersonAssociations(personId: string) {
  const schoolPositions = readOrganizationDetails(SCHOOL_ORGANIZATION_ID)
    .people.filter((person) => person.id === personId)
    .map((person) => person.position);
  const associations: PersonAssociation[] = [];
  const associationKeys = new Set<string>();

  for (const organization of OrganizationsConfig.organizations) {
    if (organization.id === SCHOOL_ORGANIZATION_ID) {
      continue;
    }

    const memberships = readOrganizationDetails(organization.id).people.filter(
      (person) => person.id === personId,
    );

    if (organization.type === "School") {
      schoolPositions.push(...memberships.map((person) => person.position));
      continue;
    }

    const route = getOrganizationRoute(organization.type);
    const slug = organization.slugs.length
      ? getActiveSlug(organization.slugs)
      : undefined;

    for (const membership of memberships) {
      const associationKey = JSON.stringify([
        organization.id,
        membership.position,
      ]);
      if (associationKeys.has(associationKey)) {
        continue;
      }
      associationKeys.add(associationKey);

      associations.push({
        id: organization.id,
        name: organization.name,
        logo: organization.logo,
        organizationType: organization.type,
        position: membership.position,
        href: route && slug ? `/${route}/${slug}/` : undefined,
      });
    }
  }

  return { schoolPositions, associations };
}

function findPerson(slug: string) {
  const metadata = PeopleConfig.people.find((person) =>
    person.slugs.some((personSlug) => personSlug.slug === slug),
  );
  if (!metadata) {
    return null;
  }

  let details: Partial<PersonModel> = {};
  try {
    details = personSchema.parse(
      readConfigurationFromFile(join("people", `${metadata.id}.json`)),
    );
  } catch {
    // Optional detail is unavailable; the metadata is still enough for a profile.
  }

  return {
    ...metadata,
    ...details,
    schedules: details.schedules ?? [],
    ...getPersonAssociations(metadata.id),
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const person = findPerson(slug);
  if (!person) {
    return {};
  }

  return createPageMetadata({
    title: person.name,
    description: `Profile of ${person.name} at ${CoreConfig.schoolName}.`,
    path: `/people/${slug}/`,
    image: person.photo || CoreConfig.logo || CoreConfig.logoIcon,
  });
}

async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!PageContent) {
    notFound();
  }
  const person = findPerson(slug);
  if (!person) {
    notFound();
  }

  const canonical = getCanonicalUrl(`/people/${slug}/`);
  return (
    <>
      <Suspense fallback={<PageLoading />}>
        <PageContent person={person} />
      </Suspense>

      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: person.name,
          ...(person.photo ? { image: person.photo } : {}),
          ...(person.email ? { email: person.email } : {}),
          ...(person.phone ? { telephone: person.phone } : {}),
          ...(canonical ? { url: canonical } : {}),
        }}
      />
    </>
  );
}

export default Page;
