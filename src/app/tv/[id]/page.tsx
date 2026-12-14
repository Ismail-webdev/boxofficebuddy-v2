import { DetailPage, detailMetadata } from "@/components/DetailPage";

export function generateMetadata({ params }: PageProps<"/tv/[id]">) {
  return detailMetadata("tv", params);
}

export default function Page({ params }: PageProps<"/tv/[id]">) {
  return <DetailPage type="tv" params={params} />;
}
