import type { TModel as OrganizationsModel } from "@/configuration/organizations";
import type { TModel as PeopleModel } from "@/configuration/people";
import type { TModel as PersonModel } from "@/configuration/person";

export type PersonAssociation = {
  id: string;
  name: string;
  logo?: string;
  organizationType: Exclude<
    OrganizationsModel["organizations"][number]["type"],
    "School"
  >;
  position: string;
  href?: string;
};

export type PersonDetail = PeopleModel["people"][number] &
  PersonModel & {
    schoolPositions: string[];
    associations: PersonAssociation[];
  };

export interface PageContentProps {
  person: PersonDetail;
}
