// Google Drive spreadsheet inventory for an existing bound Google Sheet.
const SHEET_NAME = 'Drive Inventory';
const RULES = [
  ['Finance', ['finance','budget','invoice','expense','revenue','accounting','tax']],
  ['Sales', ['sales','pipeline','crm','customer','leads']],
  ['HR', ['hr','employee','attendance','hiring','payroll']],
  ['Marketing', ['marketing','campaign','advertising','seo']],
  ['Operations', ['inventory','stock','operations','logistics','procurement']],
  ['Projects', ['project','projects','milestone','sprint']],
  ['Reports', ['report','reports','dashboard','status','analytics','goal']]
];

function detectCategory(name) {
  const words = ' ' + String(name).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  for (const [category, terms] of RULES) {
    if (terms.some(term => words.includes(' ' + term + ' '))) return category;
  }
  return 'Uncategorized';
}

function inventorySheet() {
  const id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (!id) throw new Error('Run setupInventory first.');
  const sheet = SpreadsheetApp.openById(id).getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('Existing Drive Inventory tab required.');
  return sheet;
}

function setupInventory() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss.getSheetByName(SHEET_NAME)) throw new Error('Existing Drive Inventory tab required.');
  const p = PropertiesService.getScriptProperties();
  p.setProperty('SHEET_ID', ss.getId());
  for (const trigger of ScriptApp.getProjectTriggers()) {
    if (['startInventory','inventoryWorker'].includes(trigger.getHandlerFunction())) {
      ScriptApp.deleteTrigger(trigger);
    }
  }
  ScriptApp.newTrigger('startInventory').timeBased().everyDays(1).create();
  ScriptApp.newTrigger('inventoryWorker').timeBased().everyMinutes(5).create();
  p.deleteProperty('TOKEN');
  p.deleteProperty('RUNNING');
  startInventory();
  formatInventory();
}

function startInventory() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    const p = PropertiesService.getScriptProperties();
    if (p.getProperty('RUNNING')) return;
    const s = inventorySheet();
    s.getRange('A1:F1').setValues([['File name','Type','Last modified','Open file','File ID','Category']]);
    p.deleteProperty('TOKEN');
    p.setProperty('RUNNING','yes');
  } finally { lock.releaseLock(); }
}

function inventoryWorker() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    const p = PropertiesService.getScriptProperties();
    if (!p.getProperty('RUNNING')) return;
    const s = inventorySheet();
    const token = p.getProperty('TOKEN');
    const files = token ? DriveApp.continueFileIterator(token) : DriveApp.getFiles();
    const ownId = s.getParent().getId();
    const index = new Map();
    if (s.getLastRow() > 1) {
      s.getRange(2,5,s.getLastRow()-1,1).getDisplayValues()
        .forEach(([id], i) => { if (id) index.set(id, i+2); });
    }
    const deadline = Date.now() + 180000;
    while (Date.now() < deadline && files.hasNext()) {
      const file = files.next();
      const id = file.getId();
      const name = file.getName();
      const google = file.getMimeType() === 'application/vnd.google-apps.spreadsheet';
      if (id !== ownId && !file.isTrashed() &&
          (google || /\.(xlsx|xls|xlsm|xlsb|csv|tsv|ods)$/i.test(name))) {
        const row = index.get(id) || s.getLastRow()+1;
        if (row > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(),100);
        const type = google ? 'Google Sheets' : name.split('.').pop().toUpperCase();
        const safeName = /^[=+@-]/.test(name) ? "'" + name : name;
        s.getRange(row,1,1,3).setValues([[safeName,type,file.getLastUpdated()]]);
        s.getRange(row,4).setRichTextValue(SpreadsheetApp.newRichTextValue()
          .setText('Open file').setLinkUrl(file.getUrl()).build());
        s.getRange(row,5).setValue(id);
        if (!index.has(id) || !s.getRange(row,6).getValue()) {
          s.getRange(row,6).setValue(detectCategory(name));
        }
        index.set(id,row);
      }
      // Save progress periodically to resume large scans.
      p.setProperty('TOKEN',files.getContinuationToken());
    }
    if (!files.hasNext()) {
      p.deleteProperty('TOKEN');
      p.deleteProperty('RUNNING');
      formatInventory();
    }
  } finally { lock.releaseLock(); }
}

function categoryColors(name) {
  const text = String(name).trim().toLowerCase();
  if (!text || text === 'uncategorized') return ['#E5E7EB','#374151'];
  let hash = 0;
  for (const ch of text) hash = (hash*31 + ch.charCodeAt(0)) | 0;
  const hue = ((hash%360)+360)%360;
  return [hslHex(hue,65,90),hslHex(hue,70,24)];
}

function hslHex(h,s,l) {
  s /= 100; l /= 100;
  const c = (1-Math.abs(2*l-1))*s;
  const x = c*(1-Math.abs((h/60)%2-1));
  const m = l-c/2;
  const rgb = h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:
    h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];
  return '#' + rgb.map(v => Math.round((v+m)*255).toString(16).padStart(2,'0')).join('');
}

function paintCategories(s, first, count) {
  if (count < 1) return;
  const r = s.getRange(first,6,count,1);
  const colors = r.getDisplayValues().map(([v]) => categoryColors(v));
  r.setBackgrounds(colors.map(c => [c[0]]))
    .setFontColors(colors.map(c => [c[1]]))
    .setFontWeight('bold').setHorizontalAlignment('center');
}

function formatInventory() {
  const s = inventorySheet();
  s.setHiddenGridlines(true);
  s.setFrozenRows(1);
  s.setTabColor('#17365D');
  [460,155,155,125,180,175].forEach((w,i) => s.setColumnWidth(i+1,w));
  s.getRange('A1:F1').setBackground('#17365D').setFontColor('#FFFFFF')
    .setFontFamily('Arial').setFontSize(11).setFontWeight('bold');
  s.setRowHeight(1,42);
  const n = s.getLastRow()-1;
  if (n > 0) {
    s.getRange(2,1,n,6).setFontFamily('Arial').setFontSize(10)
      .setFontColor('#24344B').setVerticalAlignment('middle')
      .setBackgrounds(Array.from({length:n},(_,i) => Array(6).fill(i%2?'#F1F5FA':'#FFFFFF')));
    s.setRowHeights(2,n,34);
    s.getRange(2,1,n,1).setWrap(true).setFontWeight('bold');
    s.getRange(2,3,n,1).setNumberFormat('dd mmm yyyy');
    s.getRange(2,4,n,1).setFontColor('#1D4ED8').setFontWeight('bold');
    paintCategories(s,2,n);
  }
  s.hideColumns(5);
  if (!s.getFilter()) s.getRange(1,1,Math.max(2,n+1),6).createFilter();
}

function onEdit(e) {
  if (!e || !e.range) return;
  const r = e.range, s = r.getSheet();
  if (s.getName() !== SHEET_NAME || r.getColumn()>6 || r.getLastColumn()<6) return;
  const first = Math.max(2,r.getRow());
  paintCategories(s,first,r.getLastRow()-first+1);
}

// Run after changing RULES. This replaces manually selected categories.
function refreshCategories() {
  const s = inventorySheet(), n = s.getLastRow()-1;
  if (n < 1) return;
  const names = s.getRange(2,1,n,1).getDisplayValues();
  s.getRange(2,6,n,1).setValues(names.map(([v]) => [v ? detectCategory(v) : '']));
  paintCategories(s,2,n);
}
