module.exports = async (req, res) => {
  const token = process.env.TELEGRAM_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  // Діагностика: відкрий /api/send?test=1 у браузері
  if (req.method === "GET") {
    const info = {
      TELEGRAM_TOKEN_set: Boolean(token),
      TELEGRAM_TOKEN_has_colon: Boolean(token) && token.includes(":"),
      TELEGRAM_TOKEN_has_spaces: Boolean(token) && token !== token.trim(),
      TELEGRAM_CHAT_ID_set: Boolean(chatId),
    };
    if (req.query.test === "1" && token && chatId) {
      const r = await sendToTelegram("Тест із функції send ✅", token, chatId);
      info.telegram_status = r.status;
      info.telegram_answer = r.data.description || (r.ok ? "ok" : "unknown");
    }
    return res.status(200).json(info);
  }

  if (req.method !== "POST") {
    return res.status(405).send("Method Not Allowed");
  }

  const body = typeof req.body === "string" ? safeParse(req.body) : req.body;
  const text = (body && body.text) || "";

  const r = await sendToTelegram(text, token, chatId);
  if (r.ok) return res.status(200).send("ok");
  return res
    .status(502)
    .send(`Telegram error ${r.status}: ${r.data.description || ""}`);
};

function safeParse(s) {
  try {
    return JSON.parse(s);
  } catch (e) {
    return {};
  }
}

async function sendToTelegram(text, token, chatId) {
  const response = await fetch(
    `https://api.telegram.org/bot${token}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: String(text).slice(0, 4000),
      }),
    }
  );
  let data = {};
  try {
    data = await response.json();
  } catch (e) {}
  return { ok: response.ok, status: response.status, data };
}
