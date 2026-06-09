exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { post_text, platform } = JSON.parse(event.body);

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [{
          role: "user",
          content: `أنت خبير في وسائل التواصل الاجتماعي للمنظمات الخيرية في الكويت.

حلّل هذا المنشور من منصة "${platform}" لجمعية الهداية الخيرية (@hedayakw):

"${post_text}"

أجب بـ JSON فقط بدون أي نص خارجه:
{
  "score": رقم 0-100,
  "verdict": "جملة واحدة تلخص المنشور",
  "strengths": ["نقطة 1", "نقطة 2", "نقطة 3"],
  "weaknesses": ["نقطة 1", "نقطة 2"],
  "fixes": ["إصلاح 1", "إصلاح 2", "إصلاح 3"],
  "improved_post": "نسخة محسّنة جاهزة للنشر"
}`
        }],
      }),
    });

    const data = await response.json();
    const text = data.content?.find(b => b.type === "text")?.text || "{}";
    const clean = text.replace(/```json|```/g, "").trim();

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: clean,
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
};