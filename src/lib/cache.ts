import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";

/** Tag on every cached public query. */
export const CONTENT_TAG = "content";

/** Called after any admin change: public pages show the new data on the next visit. */
export function refreshSite() {
  revalidateTag(CONTENT_TAG, { expire: 0 });
  revalidatePath("/", "layout");
}
