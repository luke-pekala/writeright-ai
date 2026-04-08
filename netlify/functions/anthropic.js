export default async (request) => {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 })
  const apiKey = process.env.VITE_ANTHROPIC_API_KEY
  if (!apiKey) return new Response(JSON.stringify({ error: "API key not configured" }), { status: 500, headers: { "Content-Type": "application/json" } })
  const body = await request.text()
  const upstream = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
    body,
  })
  const responseBody = await upstream.arrayBuffer()
  return new Response(responseBody, {
    status: upstream.status,
    headers: { "Content-Type": upstream.headers.get("content-type") || "text/event-stream", "Cache-Control": "no-cache" },
  })
}
export const config = { path: "/api/anthropic/v1/messages" }