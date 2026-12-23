"use client";

import Link from "next/link";
import { type ComponentProps } from "react";
import {
  track,
  type AnalyticsEventName,
  type AnalyticsPayload,
} from "@/lib/analytics";

type TrackedLinkProps = ComponentProps<typeof Link> & {
  event: AnalyticsEventName;
  eventPayload?: AnalyticsPayload;
};

export default function TrackedLink({
  event,
  eventPayload,
  onClick,
  ...props
}: TrackedLinkProps) {
  return (
    <Link
      {...props}
      onClick={(e) => {
        track(event, eventPayload);
        onClick?.(e);
      }}
    />
  );
}
