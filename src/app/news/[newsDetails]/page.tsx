import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import PublicArticle from "@/components/custom/PublicArticle";
import { db } from "../../../../db/connect";

type Props = { params: { newsDetails: string } };
export const dynamic = "force-dynamic";

const load = cache(async (id: string) => {
  if (!/^[a-f0-9]{24}$/i.test(id)) return null;
  return db.newsBlock.findFirst({ where: { id, status: "APPROVED" } });
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await load(params.newsDetails);
  return article
    ? { title: article.title, alternates: { canonical: "/news/" + article.id } }
    : { title: "Page not found", robots: { index: false, follow: false } };
}

export default async function ArticlePage({ params }: Props) {
  const article = await load(params.newsDetails);
  if (!article) notFound();
  return <PublicArticle article={article} section="news" />;
}
