/**
 * Banco de dados dos decks nesta planilha.
 * Cole este arquivo inteiro em Extensões > Apps Script, salve e siga o passo a passo do LEIA-ME.
 * A chave fica guardada aqui, nas propriedades do script. Ela nunca vai para o GitHub.
 */
var ABAS = ['Decks', 'Cartas', 'Coleção', 'Salvas', 'Notas', 'Tags', 'Marcadas'];

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Decks').addItem('Ver chave', 'verChave').addItem('Trocar chave', 'trocarChave').addToUi();
}

/** Rode esta função uma vez no editor: ela liga o script à planilha, cria a chave e mostra no registro. */
function configurar() {
  PropertiesService.getScriptProperties().setProperty('planilha', SpreadsheetApp.getActiveSpreadsheet().getId());
  console.log('Sua chave: ' + chave_());
}
function verChave() {
  SpreadsheetApp.getUi().alert('Chave', chave_(), SpreadsheetApp.getUi().ButtonSet.OK);
}
function trocarChave() {
  PropertiesService.getScriptProperties().deleteProperty('chave');
  verChave();
}
function chave_() {
  var p = PropertiesService.getScriptProperties(), k = p.getProperty('chave');
  if (!k) { k = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').slice(0, 40); p.setProperty('chave', k); }
  return k;
}
function planilha_() {
  var id = PropertiesService.getScriptProperties().getProperty('planilha');
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}

function doGet() { return resposta_({ ok: true, aviso: 'Está no ar. Cole este link no site.' }); }

function doPost(e) {
  var trava = LockService.getScriptLock();
  try {
    var p = JSON.parse(e.postData.contents);
    if (!p.chave || p.chave !== chave_()) return resposta_({ erro: 'Chave errada' });
    if (!trava.tryLock(20000)) return resposta_({ erro: 'Planilha ocupada' });
    var pl = planilha_(), abas = ler_(pl), rev = revisao_(abas);
    if (p.acao === 'ler') return resposta_({ rev: rev, abas: abas });
    if (p.acao === 'gravar') {
      if (p.rev !== rev) return resposta_({ conflito: true });
      gravar_(pl, p.abas);
      SpreadsheetApp.flush();
      return resposta_({ ok: true });
    }
    return resposta_({ erro: 'Pedido desconhecido' });
  } catch (err) {
    return resposta_({ erro: 'Erro na planilha: ' + err.message });
  } finally {
    trava.releaseLock();
  }
}

function ler_(pl) {
  var r = {};
  ABAS.forEach(function (n) {
    var a = pl.getSheetByName(n);
    r[n] = a && a.getLastRow() > 0 ? a.getDataRange().getDisplayValues() : [];
  });
  return r;
}
function gravar_(pl, abas) {
  ABAS.forEach(function (n) {
    var v = abas[n];
    if (!v || !v.length) return;
    var a = pl.getSheetByName(n) || pl.insertSheet(n), larg = v[0].length;
    // o apóstrofo impede que um texto como "=isso" vire fórmula; ele não aparece na célula
    v = v.map(function (l) { return l.map(function (x) { x = String(x == null ? '' : x); return /^[=+\-@']/.test(x) ? "'" + x : x; }); });
    var antes = a.getLastRow();
    if (a.getMaxRows() < v.length) a.insertRowsAfter(a.getMaxRows(), v.length - a.getMaxRows());
    if (a.getMaxColumns() < larg) a.insertColumnsAfter(a.getMaxColumns(), larg - a.getMaxColumns());
    a.getRange(1, 1, v.length, larg).setNumberFormat('@').setValues(v);
    if (antes > v.length) a.getRange(v.length + 1, 1, antes - v.length, a.getMaxColumns()).clearContent();
    a.setFrozenRows(1);
    a.getRange(1, 1, 1, larg).setFontWeight('bold');
  });
}
function revisao_(abas) {
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, JSON.stringify(abas), Utilities.Charset.UTF_8));
}
function resposta_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
