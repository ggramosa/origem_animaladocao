-- ============================================
-- Origem Animal — Schema do Banco de Dados
-- SQLite3 / libSQL
-- ============================================

-- Habilitar foreign keys
PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

-- ============================================
-- Tabela: users (administradores do sistema)
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    email       TEXT    NOT NULL UNIQUE,
    password    TEXT    NOT NULL,
    role        TEXT    NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'superadmin')),
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Índice para busca rápida por email
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- ============================================
-- Tabela: cats (gatos para adoção)
-- ============================================
-- `color` (coloração) é o filtro da página pública: é por ela que a maioria
-- das pessoas procura um gato. `coat` (pelagem) continua registrada, mas só
-- aparece na ficha e no cadastro — quase todos os gatos daqui são de pelo
-- curto, então filtrar por pelagem não separava nada. `fiv_felv_tested`
-- registra o teste de FIV/FeLV, que a adoção responsável praticamente
-- sempre exige.
CREATE TABLE IF NOT EXISTS cats (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    name              TEXT    NOT NULL,
    breed             TEXT    NOT NULL,
    age               TEXT    NOT NULL,
    age_months        INTEGER NOT NULL DEFAULT 0,
    coat              TEXT    NOT NULL CHECK (coat IN ('Curta', 'Média', 'Longa')),
    color             TEXT    NOT NULL CHECK (color IN ('Preto', 'Branco', 'Cinza', 'Laranja', 'Tigrado', 'Bicolor', 'Tricolor')),
    castrated         INTEGER NOT NULL DEFAULT 0 CHECK (castrated IN (0, 1)),
    fiv_felv_tested   INTEGER NOT NULL DEFAULT 0 CHECK (fiv_felv_tested IN (0, 1)),
    gender            TEXT    NOT NULL CHECK (gender IN ('Macho', 'Fêmea')),
    description       TEXT    NOT NULL,
    responsible_name  TEXT    NOT NULL,
    whatsapp          TEXT    NOT NULL,
    available         INTEGER NOT NULL DEFAULT 1 CHECK (available IN (0, 1)),
    created_at        TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at        TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Índices para filtros comuns
CREATE INDEX IF NOT EXISTS idx_cats_color     ON cats(color);
CREATE INDEX IF NOT EXISTS idx_cats_gender    ON cats(gender);
CREATE INDEX IF NOT EXISTS idx_cats_available ON cats(available);

-- ============================================
-- Tabela: cat_photos (fotos dos gatos - 1:N)
-- ============================================
CREATE TABLE IF NOT EXISTS cat_photos (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    cat_id         INTEGER NOT NULL,
    url            TEXT    NOT NULL,
    display_order  INTEGER NOT NULL DEFAULT 0,
    created_at     TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (cat_id) REFERENCES cats(id) ON DELETE CASCADE
);

-- Índice para busca de fotos por gato
CREATE INDEX IF NOT EXISTS idx_cat_photos_cat_id ON cat_photos(cat_id);

-- ============================================
-- Trigger: atualizar updated_at dos cats
-- ============================================
CREATE TRIGGER IF NOT EXISTS trg_cats_updated_at
AFTER UPDATE ON cats
FOR EACH ROW
BEGIN
    UPDATE cats SET updated_at = datetime('now') WHERE id = OLD.id;
END;

-- ============================================
-- Trigger: atualizar updated_at dos users
-- ============================================
CREATE TRIGGER IF NOT EXISTS trg_users_updated_at
AFTER UPDATE ON users
FOR EACH ROW
BEGIN
    UPDATE users SET updated_at = datetime('now') WHERE id = OLD.id;
END;
