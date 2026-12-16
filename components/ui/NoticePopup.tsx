"use client";

import { CalendarDays } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { NoticePopupItem } from "@/app/(app)/layout.types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import SmartLink from "@/components/ui/SmartLink";
import { getRecentNoticePopups } from "@/lib/noticePopup";

const readNoticesStorageKey = "simple-school:read-notice-ids";
const publishedDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export default function NoticePopup({
  notices,
  daysToShow,
}: {
  notices: NoticePopupItem[];
  daysToShow: number;
}) {
  const pathname = usePathname();
  const isNoticeDetailPage = /^\/notices\/[^/]+\/?$/.test(pathname ?? "");
  const [readNoticeIds, setReadNoticeIds] = useState<Set<string> | null>(null);
  const [dismissedNoticeIds, setDismissedNoticeIds] = useState<Set<string>>(
    () => new Set(),
  );

  useEffect(() => {
    let ids: string[] = [];

    try {
      const storedIds = window.localStorage.getItem(readNoticesStorageKey);
      if (storedIds) {
        const parsedIds: unknown = JSON.parse(storedIds);
        if (Array.isArray(parsedIds)) {
          ids = parsedIds.filter((id): id is string => typeof id === "string");
        }
      }
    } catch {}

    setReadNoticeIds(new Set(ids));
  }, []);

  const notice =
    !isNoticeDetailPage && readNoticeIds
      ? getRecentNoticePopups(notices, daysToShow, new Date()).find(
          ({ id }) => !readNoticeIds.has(id) && !dismissedNoticeIds.has(id),
        )
      : undefined;

  function dismissNotice() {
    if (!notice) {
      return;
    }

    setDismissedNoticeIds((currentIds) => new Set(currentIds).add(notice.id));
  }

  function dismissAllNotices() {
    if (!notice || !readNoticeIds) {
      return;
    }

    const noticeIds = getRecentNoticePopups(notices, daysToShow, new Date())
      .filter(({ id }) => !readNoticeIds.has(id))
      .map(({ id }) => id);

    setDismissedNoticeIds(
      (currentIds) => new Set([...currentIds, ...noticeIds]),
    );
  }

  function markNoticeAsRead() {
    if (!notice || !readNoticeIds) {
      return;
    }

    const updatedIds = new Set(readNoticeIds).add(notice.id);
    setReadNoticeIds(updatedIds);

    try {
      window.localStorage.setItem(
        readNoticesStorageKey,
        JSON.stringify([...updatedIds]),
      );
    } catch {}
  }

  return (
    <Dialog
      open={Boolean(notice)}
      onOpenChange={(open, { reason }) => {
        if (!open) {
          if (reason === "outside-press") {
            dismissAllNotices();
          } else {
            dismissNotice();
          }
        }
      }}
    >
      {notice && (
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{notice.title}</DialogTitle>
            <DialogDescription>{notice.summary}</DialogDescription>
            <time
              dateTime={notice.date}
              className="flex items-center gap-1.5 text-xs text-muted-foreground"
            >
              <CalendarDays className="size-3.5" aria-hidden="true" />
              <span>
                {publishedDateFormatter.format(new Date(notice.date))}
              </span>
            </time>
          </DialogHeader>
          <DialogFooter>
            <SmartLink
              href={notice.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={markNoticeAsRead}
              className="text-primary underline underline-offset-4 hover:text-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Read full notice
            </SmartLink>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}
