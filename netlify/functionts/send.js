exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  let text = "";
  try {
    text = JSON.parse(event.body || "{}").text || "";
  } catch (e) {
    return { statusCode: 400, body: "Bad JSON" };
  }

  const response = await fetch(
    `https://api.telegram.org/bot${process.env.TELEGRAM_TOKEN}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: process.env.TELEGRAM_CHAT_ID,
        text: String(text).slice(0, 4000),
      }),
    }
  );

  return {
    statusCode: response.ok ? 200 : 502,
    body: response.ok ? "ok" : "Telegram error",
  };
};
