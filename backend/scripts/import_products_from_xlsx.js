const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

function normalizeString(v) {
  if (v === undefined || v === null) return '';
  return String(v).trim();
}

function parseNumber(v) {
  if (v === undefined || v === null) return null;
  const n = Number(String(v).replace(/\s+/g, '').replace(/,/g, '.'));
  return Number.isFinite(n) ? n : null;
}

async function importXlsx(xlsxPath) {
  if (!fs.existsSync(xlsxPath)) {
    console.error('File not found:', xlsxPath);
    process.exit(1);
  }

  const workbook = xlsx.readFile(xlsxPath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const raw = xlsx.utils.sheet_to_json(worksheet, { defval: null });


  console.log('Rows found:', raw.length);

  const products = raw.map((row, idx) => {
    const name = normalizeString(row['Название'] ?? row['name'] ?? row['Наименование'] ?? row['Product'] ?? Object.values(row)[0]);
    const typeRaw = normalizeString(row['Тип'] ?? row['type'] ?? row['Категория'] ?? row['Category'] ?? '');
    const rate = parseNumber(row['Ставка'] ?? row['rate'] ?? row['Процент'] ?? row['Rate']);
    const termMonths = parseNumber(row['Срок(мес)'] ?? row['termMonths'] ?? row['Срок'] ?? row['Term']);
    const minAmount = parseNumber(row['Мин. сумма'] ?? row['minAmount'] ?? row['Минимальная сумма'] ?? row['MinAmount']);
    const description = normalizeString(row['Описание'] ?? row['description'] ?? row['Details'] ?? '');

    const type = typeRaw.toLowerCase().includes('вклад') || typeRaw.toLowerCase().includes('депозит') ? 'deposit'
               : typeRaw.toLowerCase().includes('кредит') ? 'credit'
               : typeRaw.toLowerCase().includes('инвест') ? 'investment'
               : (typeRaw || 'other');

    return {
      id: idx + 1,
      name,
      type,
      rate: rate === null ? null : Number(rate),
      termMonths: termMonths === null ? null : Number(termMonths),
      minAmount: minAmount === null ? 0 : Number(minAmount),
      description
    };
  });

  const outDir = path.join(__dirname, '..', 'data');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'products.json');

  fs.writeFileSync(outPath, JSON.stringify(products, null, 2), 'utf8');
  console.log('Saved products to', outPath, 'count:', products.length);
}
const arg = process.argv[2];
if (!arg) {
  console.error('Usage: node scripts/import_products_from_xlsx.js "C:\\path\\to\\file.xlsx"');
  process.exit(1);
}
importXlsx(arg).catch(err => { console.error(err); process.exit(2); });
