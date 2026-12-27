import { projects } from "./projects";

export const metadata = {
  title: "Projects — nywoo.dev",
  description: "웹·모바일·커머스 서비스의 실무 프로젝트와 기술 문제 해결 경험",
};

export default function ProjectsPage() {
  return (
    <div className="max-w-5xl mx-auto px-6 pt-28 pb-24">
      <h1 className="text-4xl font-bold mb-3">Projects</h1>
      <p className="text-zinc-500 mb-12">문제 정의부터 구현, 검증, 운영까지.</p>
      <div className="grid gap-8">
        {projects.map((project) => (
          <article key={project.slug} id={project.slug} className="scroll-mt-24 rounded-2xl border border-black/10 dark:border-white/10 p-6 md:p-8">
            <p className="text-xs text-zinc-500 mb-2">{project.period}</p>
            <h2 className="text-2xl font-bold mb-4">{project.title}</h2>
            <div className="flex flex-wrap gap-2 mb-6">
              {project.stack.map((stack) => <span key={stack} className="text-xs px-2.5 py-1 rounded-lg border border-black/10 dark:border-white/10">{stack}</span>)}
            </div>
            <dl className="grid gap-5">
              <div><dt className="font-medium mb-1">문제</dt><dd className="text-sm leading-relaxed text-zinc-500">{project.problem}</dd></div>
              <div><dt className="font-medium mb-1">해결</dt><dd className="text-sm leading-relaxed text-zinc-500">{project.solution}</dd></div>
              <div><dt className="font-medium mb-1">결과 및 검증 범위</dt><dd className="text-sm leading-relaxed text-zinc-500">{project.result}</dd></div>
            </dl>
          </article>
        ))}
      </div>
    </div>
  );
}
