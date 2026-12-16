export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface ScopedContentDisplayProps {
  pageTitle?: string;
  breadcrumbs?: BreadcrumbItem[];
}

export const scopedContentTypes = {
  notices: {
    type: "notice",
    label: "Notices",
    description: "Browse announcements and important updates.",
  },
  activities: {
    type: "activity",
    label: "Activities",
    description: "Explore events, programs, and other activities.",
  },
  publications: {
    type: "publication",
    label: "Publications",
    description: "Browse journals, newsletters, and other publications.",
  },
} as const;

export type ScopedContentType = keyof typeof scopedContentTypes;
