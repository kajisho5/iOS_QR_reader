import { Page, pageMetadata } from "@/components/Pages";

export const metadata = pageMetadata("en", "terms");

export default function EnglishTermsPage() {
  return <Page lang="en" page="terms" />;
}
