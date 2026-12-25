/**
 * Script de seed — popula o banco com dados iniciais.
 * Pode ser executado diretamente: node utils/seedData.cjs
 * Ou importado e chamado programaticamente (usado por app.cjs no primeiro
 * request, se o banco estiver vazio).
 *
 * O usuário admin é criado sempre — sem ele ninguém entra no painel de um
 * banco recém-criado. Os gatos de exemplo (Amêndoa, Tobias e companhia) são
 * ficção de desenvolvimento: em produção o banco tem que nascer vazio, para
 * a ONG cadastrar os gatos reais em vez de apagar seis inventados um por um.
 * Para ver o site preenchido num ambiente de produção (uma demonstração, por
 * exemplo), defina SEED_SAMPLE_CATS=true.
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { getClient, ensureSchema } = require('../config/database.cjs');
const { hashPassword } = require('./hashPassword.cjs');

const U = (id) => `https://images.unsplash.com/photo-${id}?w=800&h=600&fit=crop&auto=format`;

const SENHA_DE_DESENVOLVIMENTO = 'origem2026';

/**
 * Senha com que o admin nasce num banco vazio.
 *
 * A senha de desenvolvimento está no README, ou seja, é pública. Em produção,
 * ou em qualquer banco remoto (Turso), o seed para com um erro em vez de criar
 * um admin em que qualquer pessoa consegue entrar.
 *
 * @param {NodeJS.ProcessEnv} env
 * @returns {string}
 */
function senhaInicialDoAdmin(env = process.env) {
  const senha = env.SEED_ADMIN_PASSWORD;
  const exigeSenhaPropria = env.NODE_ENV === 'production' || Boolean(env.TURSO_DATABASE_URL);

  if (exigeSenhaPropria && (!senha || !senha.trim() || senha === SENHA_DE_DESENVOLVIMENTO)) {
    throw new Error(
      'Defina SEED_ADMIN_PASSWORD com uma senha própria para criar o admin em produção (ver docs/deploy.md).'
    );
  }

  return senha || SENHA_DE_DESENVOLVIMENTO;
}

async function seed() {
  await ensureSchema();
  const db = getClient();

  // ============================
  // Seed de Usuários
  // ============================
  const userCountResult = await db.execute('SELECT COUNT(*) as count FROM users');
  const userCount = Number(userCountResult.rows[0].count);
  let usersInserted = 0;

  if (userCount === 0) {
    console.log('[Seed] Inserindo usuário admin...');

    const senhaInicial = senhaInicialDoAdmin();
    const senhaVeioDoAmbiente = Boolean(process.env.SEED_ADMIN_PASSWORD);

    await db.execute({
      sql: 'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      args: ['Administrador', 'admin@origemanimal.org', hashPassword(senhaInicial), 'admin'],
    });

    usersInserted = 1;
    console.log(
      senhaVeioDoAmbiente
        ? '[Seed] ✓ Usuário admin criado (admin@origemanimal.org / senha de SEED_ADMIN_PASSWORD)'
        : '[Seed] ✓ Usuário admin criado (admin@origemanimal.org / origem2026)'
    );
  } else {
    console.log(`[Seed] Tabela users já possui ${userCount} registro(s). Pulando...`);
  }

  // ============================
  // Seed de Gatos (só fora de produção — ver nota no topo do arquivo)
  // ============================
  const sampleCatsEnabled =
    process.env.SEED_SAMPLE_CATS === 'true' ||
    (process.env.SEED_SAMPLE_CATS !== 'false' && process.env.NODE_ENV !== 'production');

  if (!sampleCatsEnabled) {
    console.log('[Seed] Gatos de exemplo desativados (produção). Banco pronto para os cadastros reais.');
    console.log(`\n[Seed] ✅ Seed concluído: ${usersInserted} usuário(s) e 0 gatos inseridos.`);
    return;
  }

  const catCountResult = await db.execute('SELECT COUNT(*) as count FROM cats');
  const catCount = Number(catCountResult.rows[0].count);
  let catsInserted = 0;

  if (catCount === 0) {
    console.log('[Seed] Inserindo gatos de exemplo...');

    const cats = [
      {
        name: 'Amêndoa',
        breed: 'SRD (Vira-lata)',
        age: '2 anos',
        age_months: 24,
        coat: 'Curta',
        color: 'Bicolor',
        castrated: 1,
        fiv_felv_tested: 1,
        gender: 'Fêmea',
        description: 'Tímida nos primeiros dias e depois não sai do colo. Convive bem com outros gatos, é caseira e usa a caixa de areia sem problema. Castrada, vermifugada e com FIV/FeLV negativo.',
        responsible_name: 'Helena Andrade',
        whatsapp: '5561999990001',
        photos: [U('1514888286974-6c03e2ca1dba'), U('1543852786-1cf6624b9987')],
      },
      {
        name: 'Tobias',
        breed: 'SRD tigrado',
        age: '3 anos',
        age_months: 36,
        coat: 'Curta',
        color: 'Tigrado',
        castrated: 1,
        fiv_felv_tested: 1,
        gender: 'Macho',
        description: 'Chegou desconfiado e hoje recebe visita na porta. Gosta de sol da manhã e de brincar de varinha. Bom para quem trabalha fora: se vira sozinho durante o dia. Castrado e testado.',
        responsible_name: 'Rafael Menezes',
        whatsapp: '5561999990002',
        photos: [U('1495360010541-f48722b34f7d'), U('1518791841217-8f162f1e1131')],
      },
      {
        name: 'Nuvem',
        breed: 'Siamês mix',
        age: '4 anos',
        age_months: 48,
        coat: 'Longa',
        color: 'Branco',
        castrated: 1,
        fiv_felv_tested: 1,
        gender: 'Fêmea',
        description: 'Miadora: responde quando falam com ela. O pelo é longo e precisa de escovação uma vez por semana. Muito apegada a gente — não gosta de ficar sozinha o dia inteiro. Castrada e testada.',
        responsible_name: 'Helena Andrade',
        whatsapp: '5561999990001',
        photos: [U('1472491235688-bdc81a63246e'), U('1526336024174-e58f5cdd8e13')],
      },
      {
        name: 'Pimenta',
        breed: 'SRD (Vira-lata)',
        age: '5 meses',
        age_months: 5,
        coat: 'Curta',
        color: 'Laranja',
        castrated: 0,
        fiv_felv_tested: 1,
        gender: 'Macho',
        description: 'Filhote, com toda a bagunça que isso quer dizer: sobe na cortina, derruba o que está na mesa e apaga em seguida. Já usa a caixa de areia e está com a primeira vacina em dia. A castração é agendada e paga pela ONG.',
        responsible_name: 'Camila Duarte',
        whatsapp: '5561999990003',
        photos: [U('1592194996308-7b43878e84a6'), U('1425082661705-1834bfd09dca')],
      },
      {
        name: 'Cacau',
        breed: 'Maine Coon mix',
        age: '4 anos',
        age_months: 48,
        coat: 'Longa',
        color: 'Laranja',
        castrated: 1,
        fiv_felv_tested: 1,
        gender: 'Macho',
        description: 'Gato grande e tranquilo, aceita colo de visita no primeiro dia. Se dá bem com crianças e com outros gatos. O pelo é longo e precisa de escovação frequente. Castrado, vacinado e com FIV/FeLV negativo.',
        responsible_name: 'Rafael Menezes',
        whatsapp: '5561999990002',
        photos: [U('1519052537078-e6302a4968d4'), U('1511044568932-338cba0ad803')],
      },
      {
        name: 'Fumaça',
        breed: 'SRD cinza',
        age: '6 anos',
        age_months: 72,
        coat: 'Curta',
        color: 'Cinza',
        castrated: 1,
        fiv_felv_tested: 1,
        gender: 'Macho',
        description: 'Calmo, silencioso, não sobe na bancada da cozinha. Perdeu a tutora e está esperando há mais tempo que os outros — gato adulto costuma demorar mais para ser adotado. Castrado e testado.',
        responsible_name: 'Camila Duarte',
        whatsapp: '5561999990003',
        photos: [U('1548247416-ec66f4900b2e'), U('1478098711619-5ab0b478d6e6')],
      },
    ];

    // NOTA: não usa `db.transaction()` (transação interativa) — bug conhecido
    // do `@libsql/client` ("invalid baton") em ambientes serverless. Ver
    // https://github.com/tursodatabase/libsql-client-ts/issues/119
    // Em vez disso: INSERT do gato isolado + `db.batch()` para as fotos.
    for (const cat of cats) {
      const result = await db.execute({
        sql: `INSERT INTO cats (name, breed, age, age_months, coat, color, castrated, fiv_felv_tested, gender, description, responsible_name, whatsapp, available)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        args: [
          cat.name, cat.breed, cat.age, cat.age_months, cat.coat, cat.color,
          cat.castrated, cat.fiv_felv_tested, cat.gender, cat.description,
          cat.responsible_name, cat.whatsapp,
        ],
      });

      const catId = Number(result.lastInsertRowid);

      if (cat.photos.length > 0) {
        await db.batch(
          cat.photos.map((url, i) => ({
            sql: 'INSERT INTO cat_photos (cat_id, url, display_order) VALUES (?, ?, ?)',
            args: [catId, url, i],
          })),
          'write'
        );
      }

      console.log(`[Seed]   ✓ ${cat.name} (${cat.breed})`);
      catsInserted++;
    }
  } else {
    console.log(`[Seed] Tabela cats já possui ${catCount} registro(s). Pulando...`);
  }

  // ============================
  // Resumo
  // ============================
  console.log(`\n[Seed] ✅ Seed concluído: ${usersInserted} usuário(s) e ${catsInserted} gato(s) inseridos.`);
}

// Executar se chamado diretamente
if (require.main === module) {
  seed()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('[Seed] ❌ Erro durante o seed:', error.message);
      process.exit(1);
    });
}

module.exports = seed;
module.exports.senhaInicialDoAdmin = senhaInicialDoAdmin;
