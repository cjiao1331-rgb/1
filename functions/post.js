export async function onRequestGet(context) {
    try {
        const { BLOG_KV } = context.env;
        const data = await BLOG_KV.get("posts_list");
        const posts = data ? JSON.parse(data) : [];
        return new Response(JSON.stringify(posts), {
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (err) {
        return new Response(JSON.stringify([]), { headers: { 'Content-Type': 'application/json' } });
    }
}

export async function onRequestPost(context) {
    try {
        const { request, env } = context;
        const { BLOG_KV, PASSWORD, ADMIN_PASSWORD } = env;
        const body = await request.json();

        // 1. 获取在 Cloudflare 后台设置的密码（支持 PASSWORD 或 ADMIN_PASSWORD，默认密码为 1234）
        const correctPassword = PASSWORD || ADMIN_PASSWORD || "1234";

        // 2. 校验用户输入的密码是否正确
        if (body.password !== correctPassword) {
            return new Response(JSON.stringify({ error: "管理员密码错误，发布失败！" }), { 
                status: 401, 
                headers: { 'Content-Type': 'application/json' } 
            });
        }

        // 3. 密码正确，开始获取 KV 数据库中原有的文章
        const existingData = await BLOG_KV.get("posts_list");
        const posts = existingData ? JSON.parse(existingData) : [];

        // 4. 将新发布的内容置顶加入数组
        posts.unshift({
            text: body.text,
            mediaUrl: body.mediaUrl,
            mediaType: body.mediaType,
            time: body.time
        });

        // 5. 保存回 KV 数据库
        await BLOG_KV.put("posts_list", JSON.stringify(posts));

        return new Response(JSON.stringify({ success: true }), {
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), { 
            status: 500, 
            headers: { 'Content-Type': 'application/json' } 
        });
    }
}
