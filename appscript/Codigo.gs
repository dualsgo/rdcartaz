const SHEET_NAME = 'Produtos';

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('RD Cartaz — Gerador de Cartazes')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getProdutosSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('Aba "' + SHEET_NAME + '" não encontrada.');
  return sheet;
}

/**
 * Busca rápida de 1 produto por código SAP (col A) ou EAN (col B) usando TextFinder.
 */
function buscarProduto(codigo) {
  const q = String(codigo || '').trim();
  if (!q) return null;

  const sheet = getProdutosSheet_();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return null;

  let cell = sheet
    .getRange(2, 1, lastRow - 1, 1)
    .createTextFinder(q)
    .matchEntireCell(true)
    .findNext();

  if (!cell) {
    cell = sheet
      .getRange(2, 2, lastRow - 1, 1)
      .createTextFinder(q)
      .matchEntireCell(true)
      .findNext();
  }

  if (!cell) return null;

  const row = cell.getRow();
  const [code, ean, description, reference, supplier] = sheet
    .getRange(row, 1, 1, 5)
    .getValues()[0];

  return {
    code: String(code || '').trim(),
    ean: String(ean || '').trim(),
    description: String(description || '').trim(),
    reference: String(reference || '').trim(),
    supplier: String(supplier || '').trim(),
  };
}

/**
 * Busca em lote para a automatização (Sem Giro / Excel / CSV).
 */
function buscarLote(codigos) {
  if (!Array.isArray(codigos) || codigos.length === 0) return {};

  const wanted = new Set(
    codigos.map((c) => String(c || '').trim()).filter(Boolean)
  );
  if (wanted.size === 0) return {};

  const sheet = getProdutosSheet_();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return {};

  const values = sheet.getRange(2, 1, lastRow - 1, 5).getValues();
  const result = {};

  for (let i = 0; i < values.length; i++) {
    const code = String(values[i][0] || '').trim();
    const ean = String(values[i][1] || '').trim();

    const matchCode = code && wanted.has(code);
    const matchEan = ean && wanted.has(ean);

    if (!matchCode && !matchEan) continue;

    const item = {
      code,
      ean,
      description: String(values[i][2] || '').trim(),
      reference: String(values[i][3] || '').trim(),
      supplier: String(values[i][4] || '').trim(),
    };

    if (matchCode) result[code] = item;
    if (matchEan) result[ean] = item;
  }

  return result;
}

function testarBusca() {
  const sheet = getProdutosSheet_();
  const sampleCode = sheet.getRange('A2').getValue();
  const t0 = Date.now();
  const found = buscarProduto(sampleCode);
  const ms = Date.now() - t0;
  Logger.log('Código testado: ' + sampleCode + ' (' + ms + ' ms)');
  Logger.log(JSON.stringify(found));
}
