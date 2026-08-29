/**
 * Exporta todos os dados (usuários — sem senha — e gatos com fotos) para um
 * arquivo JSON. Serve como rede de segurança complementar: o Turso já cuida
 * de backup/point-in-time recovery do banco em si (ver documentação do seu
 * plano em https://docs.turso.tech), mas um dump em JSON é útil como cópia
 * portátil e legível, independente do provedor de banco.
 *
 * Uso:
 *   node utils/exportData.cjs
 *   (ou, a partir da raiz do repo)  npm run export-data
 *
 * Mantém por padrão os 14 exports mais recentes e apaga os mais antigos.
 */
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { getClient, ensureSchema } = require('../config/database.cjs');

const EXPORT_DIR = path.join(__dirname, '..', 'database', 'exports');
const MAX_EXPORTS = Number(process.env.DATA_EXPORT_RETENTION || 14);
const FILE_PREFIX = 'origem_animal-export-';

function timestampForFilename() {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

function cleanupOldExports() {
  const files = fs
    .readdirSync(EXPORT_DIR)
    .filter((f) => f.startsWith(FILE_PREFIX) && f.endsWith('.json'))
    .sort((a, b) => b.localeCompare(a));

  for (const name of files.slice(MAX_EXPORTS)) {
    fs.unlinkSync(path.join(EXPORT_DIR, name));
    console.log(`[Export] Removido export antigo: ${name}`);
  }
}

async function exportData() {
  await ensureSchema();
  const db = getClient();

  const usersResult = await db.execute(
    'SELECT id, name, email, role, created_at, updated_at FROM users'
  );
  const catsResult = await db.execute('SELECT * FROM cats ORDER BY id ASC');

  const cats = [];
  for (const catRow of catsResult.rows) {
    const photosResult = await db.execute({
      sql: 'SELECT url, display_order FROM cat_photos WHERE cat_id = ? ORDER BY display_order ASC',
      args: [catRow.id],
    });
    cats.push({ ...catRow, photos: photosResult.rows });
  }

  const dump = {
    exportedAt: new Date().toISOString(),
    users: usersResult.rows,
    cats,
  };

  if (!fs.existsSync(EXPORT_DIR)) {
    fs.mkdirSync(EXPORT_DIR, { recursive: true });
  }

  const destPath = path.join(EXPORT_DIR, `${FILE_PREFIX}${timestampForFilename()}.json`);
  fs.writeFileSync(destPath, JSON.stringify(dump, null, 2), 'utf-8');

  console.log(`[Export] Dados exportados para: ${destPath}`);
  cleanupOldExports();

  return destPath;
}

if (require.main === module) {
  exportData()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('[Export] Erro ao exportar dados:', error.message);
      process.exit(1);
    });
}

module.exports = exportData;
