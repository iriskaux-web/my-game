const tg = async (text) => {
  const token = process.env.TELEGRAM_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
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
};

exports.handler = async (event) => {
  const token = process.env.TELEGRAM_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  // Діагностика: відкрий адресу функції в браузері
  if (event.httpMethod === "GET") {
    const params = event.queryStringParameters || {};
    const info = {
      TELEGRAM_TOKEN_set: Boolean(token),
      TELEGRAM_TOKEN_has_colon: Boolean(token) && token.includes(":"),
      TELEGRAM_TOKEN_has_spaces: Boolean(token) && token !== token.trim(),
      TELEGRAM_CHAT_ID_set: Boolean(chatId),
    };
    if (params.test === "1" && token && chatId) {
      const r = await tg("Тест із функції send ✅");
      info.telegram_status = r.status;
      info.telegram_answer = r.data.description || (r.ok ? "ok" : "unknown");
    }
    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(info, null, 2),
    };
  }

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  let text = "";
  try {
    text = JSON.parse(event.body || "{}").text || "";
  } catch (e) {
    return { statusCode: 400, body: "Bad JSON" };
  }

  const r = await tg(text);
  return {
    statusCode: r.ok ? 200 : 502,
    body: r.ok ? "ok" : `Telegram error ${r.status}: ${r.data.description || ""}`,
  };
};
