import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { createPublicClient } from "@/lib/supabase/public";
import { projects } from "./projects/projects";

export const revalidate = 60;

export default async function Home() {
  const supabase = createPublicClient();
  const { data: recentPosts, error } = await supabase
    .from("posts")
    .select("id, title, slug, summary, created_at")
    .eq("published", true)
    .order("created_at", { ascending: false })
    .limit(3);

  if (error) throw new Error("Failed to load public posts");

  return (
    <div className="pt-16">
      <section className="max-w-5xl mx-auto px-6 pt-24 pb-20">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-tight mb-6">
          Frontend Developer<span className="text-zinc-400">.</span>
        </h1>
        <p className="text-lg text-zinc-500 max-w-xl mb-10">
          웹과 모바일 서비스를 개발하고 운영하며 해결한 기술적 문제와 설계 경험을 기록합니다.
        </p>
        <div className="flex flex-wrap gap-4">
          <Link href="/projects" className="flex items-center gap-2 px-6 py-3 bg-black dark:bg-white text-white dark:text-black rounded-full text-sm font-medium hover:opacity-80 transition-opacity">
            프로젝트 <ArrowRight size={16} />
          </Link>
          <Link href="/blog" className="flex items-center gap-2 px-6 py-3 rounded-full border border-black/20 dark:border-white/20 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
            기술 블로그
          </Link>
          <Link href="/timeline" className="flex items-center gap-2 px-6 py-3 rounded-full border border-black/20 dark:border-white/20 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
            경력
          </Link>
        </div>
      </section>
      <section className="border-y border-black/10 dark:border-white/10">
        <div className="max-w-5xl mx-auto px-6 py-14">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">Projects</h2>
            <Link href="/projects" className="text-sm text-zinc-500 hover:underline">전체 보기</Link>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {projects.slice(0, 3).map((project) => (
              <Link key={project.slug} href={`/projects#${project.slug}`} className="block p-6 rounded-2xl border border-black/10 dark:border-white/10 hover:border-black/30 dark:hover:border-white/30 transition-colors">
                <p className="text-xs text-zinc-500 mb-3">{project.period}</p>
                <h3 className="font-semibold mb-3">{project.title}</h3>
                <p className="text-sm text-zinc-500 leading-relaxed mb-4">{project.problem}</p>
                <p className="text-xs text-zinc-500">{project.stack.join(" · ")}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="max-w-5xl mx-auto px-6 py-20">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-2xl font-bold">최근 포스트</h2>
          <Link href="/blog" className="text-sm text-zinc-500 hover:underline flex items-center gap-1">전체 보기 <ArrowRight size={14} /></Link>
        </div>
        {recentPosts?.length ? (
          <div className="grid md:grid-cols-3 gap-6">
            {recentPosts.map((post) => (
              <article key={post.id} className="p-6 rounded-2xl border border-black/10 dark:border-white/10 hover:border-black/30 dark:hover:border-white/30 transition-colors">
                <Link href={`/blog/${post.slug}`} className="block">
                  <h3 className="font-semibold mb-2">{post.title}</h3>
                  {post.summary && <p className="text-sm text-zinc-500 leading-relaxed mb-4 line-clamp-2">{post.summary}</p>}
                  <time dateTime={post.created_at} className="text-xs text-zinc-500">{new Date(post.created_at).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul" })}</time>
                </Link>
              </article>
            ))}
          </div>
        ) : <p className="text-zinc-500 text-sm">아직 발행된 포스트가 없습니다.</p>}
      </section>
    </div>
  );
}
