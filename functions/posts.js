export async function onRequestPost(context) {
  const { request, env } = context;
  const { password } = await request.json();

  const ADMIN_PASSWORD = env.ADMIN_PASSWORD || "admin123";
  const ADMIN_TOKEN = env.ADMIN_TOKEN || "cf_secret_token_888";

  if (password === ADMIN_PASSWORD) {
    return new Response(JSON.stringify({ success: true, token: ADMIN_TOKEN }), {
      headers: { "Content-Type": "application/json" }
    });
  }

  return new Response(JSON.stringify({ success: false, message: "密码错误" }), { status: 401 });
}
