/**
 * Backend do enviar.html: grava cada foto recebida numa pasta do Google Drive.
 *
 * Instalação (uma vez):
 *  1. script.google.com → Novo projeto → cole este arquivo.
 *  2. Preencha PASTA_ID com o ID da pasta do Drive (o trecho da URL depois de /folders/).
 *  3. (Opcional) defina TOKEN e use o mesmo valor no link: enviar.html?t=<TOKEN>
 *  4. Implantar → Nova implantação → Tipo "App da Web"
 *       Executar como: Eu   |   Quem pode acessar: Qualquer pessoa
 *  5. Copie a URL /exec e abra: enviar.html?u=<URL>
 */
const PASTA_ID = "COLE_AQUI_O_ID_DA_PASTA";
const TOKEN = ""; // vazio = sem conferência

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (TOKEN && d.token !== TOKEN) return resp({ ok: false, erro: "token inválido" });
    if (!d.dados) return resp({ ok: false, erro: "sem arquivo" });

    const raiz = DriveApp.getFolderById(PASTA_ID);
    const nomePasta = (d.nome || "sem-nome") + (d.sessao ? " (" + d.sessao + ")" : "");
    const it = raiz.getFoldersByName(nomePasta);
    const pasta = it.hasNext() ? it.next() : raiz.createFolder(nomePasta);

    const blob = Utilities.newBlob(Utilities.base64Decode(d.dados), d.mime || "image/jpeg", d.arquivo || "foto.jpg");
    const f = pasta.createFile(blob);
    f.setDescription([
      d.obs ? "Obs: " + d.obs : "",
      "Tirada em: " + (d.tiradaEm || "?") + (d.dataDoExif ? "" : " (data do arquivo)"),
      "Recebida em: " + new Date().toISOString()
    ].filter(String).join("\n"));

    return resp({ ok: true, id: f.getId() });
  } catch (err) {
    return resp({ ok: false, erro: String(err) });
  }
}

function doGet() {
  return resp({ ok: true, servico: "enviar-fotos" });
}

function resp(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
