import { DetailPage, detailMetadata } from "@/components/DetailPage";

export function generateMetadata({ params }: PageProps<"/movie/[id]">) {
  return detailMetadata("movie", params);
}

export default function Page({ params }: PageProps<"/movie/[id]">) {
  return <DetailPage type="movie" params={params} />;
}
