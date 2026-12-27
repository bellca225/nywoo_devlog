import { createPublicClient } from "@/lib/supabase/public";
import BlogList from "./BlogList";

export const revalidate = 60;

export default async function BlogPage() {
  const supabase = createPublicClient();

  const { data: posts, error } = await supabase
    .from("posts")
    .select(`
      id, title, slug, summary, published, view_count, created_at,
      profiles(username),
      post_tags(tags(id, name))
    `)
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error) throw new Error("Failed to load public posts");

  return <BlogList initialPosts={posts ?? []} />;
}
