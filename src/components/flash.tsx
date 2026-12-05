import { Suspense } from "react";
import { allMessages, type Lang } from "@/lib/i18n";
import { Flash } from "./ui";

export function FlashMessages({ lang }: { lang: Lang }) {
  return (
    <Suspense fallback={null}>
      <Flash messages={allMessages(lang)} />
    </Suspense>
  );
}
