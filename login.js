export async function onRequest(context) {
  const { request, env } = context;
  const method = request.method;
  const authHeader = request.headers.get("Authorization");
  const ADMIN_TOKEN = env.ADMIN_TOKEN || "cf_secret_token_888";

  // 读取 KV 数据库中的文章与媒体数据
  let posts = await env.BLOG_KV.get("posts_list", { type: "json" }) || [];

  if (method === "GET") {
    return new Response(JSON.stringify(posts), { headers: { "Content-Type": "application/json" } });
  }

  if (authHeader !== ADMIN_TOKEN) {
    return new Response(JSON.stringify({ message: "未授权操作" }), { status: 403 });
  }

  // 保存文章与媒体（照片/视频 base64 存入 KV）
  if (method === "POST") {
    const { title, content, mediaData } = await request.json();
    const newPost = {
      id: Date.now(),
      title,
      content,
      mediaData: mediaData || "",
      date: new Date().toLocaleString("zh-CN")
    };
    posts.unshift(newPost);
    await env.BLOG_KV.put("posts_list", JSON.stringify(posts));

    return new Response(JSON.stringify({ success: true, post: newPost }), {
      headers: { "Content-Type": "application/json" }
    });
  }

  // 删除文章
  if (method === "DELETE") {
    const url = new URL(request.url);
    const id = parseInt(url.searchParams.get("id"));
    posts = posts.filter(p => p.id !== id);
    await env.BLOG_KV.put("posts_list", JSON.stringify(posts));

    return new Response(JSON.stringify({ success: true }), { headers: { "Content-Type": "application/json" } });
  }
}
