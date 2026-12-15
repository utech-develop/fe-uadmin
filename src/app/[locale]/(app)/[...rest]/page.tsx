import { notFound } from "next/navigation";

/** Catches URLs without a page, so the 404 keeps the sidebar and the language. */
export default function Page() {
  notFound();
}
