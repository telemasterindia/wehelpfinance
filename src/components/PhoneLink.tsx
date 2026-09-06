"use client";

// components/PhoneLink.tsx
//
// Sprint G.4C — a phone `tel:` link needs an onClick handler to fire
// the phone_number_click analytics event, but several pages that
// render one (about, contact) are plain Server Components (they export
// `metadata` and have no other reason to ship client JS). Rather than
// converting those whole pages to Client Components just for one link,
// this is the minimal client "island": a native <a href="tel:...">
// with the exact same attributes a caller would have written directly,
// plus the tracking call. No visual or accessibility change — same
// element, same href, same children, same className, same aria-label.
import type { AnchorHTMLAttributes, ReactNode } from "react";
import {
  trackPhoneClick,
  type PhoneClickContext,
  type PhoneClickPlacement,
} from "@/lib/calculators/track";

type PhoneLinkProps = {
  href: string;
  placement: PhoneClickPlacement;
  context?: PhoneClickContext;
  children: ReactNode;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "onClick" | "children">;

export function PhoneLink({ href, placement, context, children, ...rest }: PhoneLinkProps) {
  return (
    <a href={href} onClick={() => trackPhoneClick(placement, context)} {...rest}>
      {children}
    </a>
  );
}
