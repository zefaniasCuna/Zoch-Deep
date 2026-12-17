export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat" && request.method === "POST") {
      if (!env.OPENROUTER_API_KEY) {
        return Response.json(
          { error: "ZOCH AI ainda não está configurada." },
          { status: 503 }
        );
      }

      try {
        const body = await request.json();

        const response = await fetch(
          "https://openrouter.ai/api/v1/chat/completions",
          {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${env.OPENROUTER_API_KEY}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              model: "openrouter/free",
              messages: [
                {
                  role: "system",
                  content: "És o ZOCH AI, assistente virtual da plataforma ZOCH DEEP. Responde em português, com clareza e respeito."
                },
                {
                  role: "user",
                  content: String(body.message || "").slice(0, 4000)
                }
              ]
            })
          }
        );

        const data = await response.json();

        if (!response.ok) {
          return Response.json(
            { error: "Não foi possível obter resposta da IA." },
            { status: 502 }
          );
        }

        return Response.json({
          reply: data.choices?.[0]?.message?.content || "Não consegui responder."
        });
      } catch {
        return Response.json(
          { error: "Erro ao processar a mensagem." },
          { status: 500 }
        );
      }
    }

    return env.ASSETS.fetch(request);
  }
};
