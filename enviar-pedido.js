exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Método não permitido" };
  }

  try {
    const p = JSON.parse(event.body);

    if (
      !p.nome ||
      !p.endereco ||
      !p.pagamento ||
      !Array.isArray(p.itens) ||
      p.itens.length === 0 ||
      p.itens.length > 50
    ) {
      return { statusCode: 400, body: "Pedido inválido" };
    }

    const brl = (v) => "R$ " + v.toFixed(2).replace(".", ",");

    const itens = p.itens.map((i) => ({
      nome: String(i.nome).slice(0, 100),
      marca: String(i.marca || "").slice(0, 50),
      qtd: Math.max(1, Math.min(99, Number(i.qtd) || 1)),
      preco: Number(i.preco) || 0
    }));

    const total = itens.reduce((s, i) => s + i.qtd * i.preco, 0);

    const linhas = itens
      .map((i) => `• ${i.qtd}x ${i.nome} (${i.marca}) - ${brl(i.qtd * i.preco)}`)
      .join("\n");

    const compl = p.complemento ? ` (${String(p.complemento).slice(0, 100)})` : "";

    const texto =
      `🛒 *Novo pedido*\n\n` +
      `Cliente: ${String(p.nome).slice(0, 80)}\n\n` +
      `${linhas}\n\n` +
      `*Total: ${brl(total)}*\n` +
      `Pagamento: ${String(p.pagamento).slice(0, 40)}\n` +
      `Endereço: ${String(p.endereco).slice(0, 200)}${compl}`;

    const { OMNI_CANAL, OMNI_SECRET_KEY, MEU_NUMERO } = process.env;

    const r = await fetch(
      `https://api.omni.z-api.io/v1/channels/${OMNI_CANAL}/messages`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OMNI_SECRET_KEY}`
        },
        body: JSON.stringify({
          recipient: { identifier: MEU_NUMERO },
          content: { type: "TEXT", body: { message: texto } }
        })
      }
    );

    if (!r.ok) {
      console.error("Omni Z-API:", r.status, await r.text());
      return { statusCode: 502, body: "Falha ao enviar" };
    }
    return { statusCode: 200, body: "ok" };
  } catch (e) {
    console.error(e);
    return { statusCode: 500, body: "Erro interno" };
  }
};
