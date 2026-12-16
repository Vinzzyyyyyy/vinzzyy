import fetch from "node-fetch";
import { applyCors } from "../../lib/cors.js";

export default async function handler(req, res) {
  if (applyCors(req, res, "GET,OPTIONS")) return;
  if (req.method !== "GET") return res.status(405).json({ error: "Only GET allowed" });

  const id = req.url.split("/").pop();
  if (!id || isNaN(id)) return res.status(400).json({ error: "Invalid userId" });

  try {
    const resRoblox = await fetch(`https://users.roblox.com/v1/users/${id}`);
    if (!resRoblox.ok) throw new Error("Roblox API error");

    const data = await resRoblox.json();
    return res.status(200).json({ displayName: data.displayName });
  } catch (err) {
    console.error("❌ Roblox fetch error:", err);
    return res.status(500).json({ error: "Gagal ambil displayName", detail: err.message });
  }
}
