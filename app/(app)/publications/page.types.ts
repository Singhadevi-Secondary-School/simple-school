import type { ScopedContentDisplayProps } from "@/app/(app)/scopedContent.types";
import type { TModel as ContentsModel } from "@/configuration/contents";

export interface PageContentProps extends ScopedContentDisplayProps {
  publicationsConfig: ContentsModel["list"];
}
