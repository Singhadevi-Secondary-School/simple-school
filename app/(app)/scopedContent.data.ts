import {
  type ScopedContentType,
  scopedContentTypes,
} from "@/app/(app)/scopedContent.types";
import { ContentsConfig } from "@/configuration";

export function getScopedContentItems(
  contentType: ScopedContentType,
  organizationId: string,
) {
  return getContentItems(contentType).filter((item) =>
    item.associatedOrganisationIds.includes(organizationId),
  );
}

export function getContentItems(contentType: ScopedContentType) {
  return ContentsConfig.list.filter(
    (item) => item.type === scopedContentTypes[contentType].type,
  );
}
