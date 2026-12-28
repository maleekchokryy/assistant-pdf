import express from "express";

const app = express();
const KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

app.use(express.json({ limit: "15mb" }));
app.use(express.static("public"));

let count = 0;
setInterval(() => (count = 0), 60000);
app.use("/api/ask", (req, res, next) => {
  if (++count > 10) return res.status(429).json({ error: "Barcha as2la, stanna d9i9a 🌸" });
  next();
});

app.post("/api/ask", async (req, res) => {
  const { pdf, question } = req.body ?? {};
  if (!pdf || !question?.trim()) return res.status(400).json({ error: "PDF et question obligatoires." });
  if (!KEY) return res.status(500).json({ error: "GEMINI_API_KEY manque côté serveur." });

  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: "Réponds uniquement à partir du PDF, dans la langue de la question. Si la réponse n'y est pas, dis-le." }] },
        contents: [{ role: "user", parts: [{ inlineData: { mimeType: "application/pdf", data: pdf } }, { text: question }] }]
      })
    });
    const data = await r.json();
    if (!r.ok) return res.status(502).json({ error: data.error?.message || "Erreur de l'API." });
    const answer = data.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("");
    res.json({ answer: answer || "Aucune réponse. Reformule ta question." });
  } catch (e) {
    console.error(e);
    res.status(502).json({ error: "Impossible de joindre l'API. Vérifie ta connexion." });
  }
});

app.listen(process.env.PORT || 3000, () => console.log("Serveur yemchi"));