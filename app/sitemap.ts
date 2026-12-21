import { site } from "@/lib/profile";
export default function sitemap() {
  return [{ url: site + "/" }, { url: site + "/portfolio" }];
}
