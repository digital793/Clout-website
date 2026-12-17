'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const bcrypt = require('bcryptjs');
const { getPool } = require('./index');
const defaultSeed = require('./seedData');
const { migrateBlogsFromWebflow } = require('./blogExportMigration');
const { INTEGRATIONS_BY_ID } = require('../constants/integrationsCatalog');

const DATA_DIR = path.join(__dirname, '..', 'data');
const SEED_FILE = path.join(DATA_DIR, 'cms_seed.json');
const LEGACY_STORE_FILE = path.join(DATA_DIR, 'cms_store.json');

const COLLECTION_TABLES = {
  services: 'cms_services',
  works: 'cms_works',
  caseStudies: 'cms_case_studies',
  blogs: 'cms_blogs',
  team: 'cms_team',
  testimonials: 'cms_testimonials',
  serviceCube: 'cms_service_cube',
  careers: 'cms_careers'
};

/**
 * Resolve runtime JSON store path outside Git-replaced build directories in production
 * when possible, while keeping local development at data/cms_store.json.
 */
function resolveStoreFile() {
  if (process.env.CMS_STORE_PATH) {
    return path.resolve(process.env.CMS_STORE_PATH);
  }
  if (process.env.CMS_DATA_DIR) {
    return path.join(path.resolve(process.env.CMS_DATA_DIR), 'cms_store.json');
  }
  if (process.env.NODE_ENV === 'production') {
    const homeDir = os.homedir();
    if (homeDir && homeDir !== '/' && !__dirname.startsWith(path.join(homeDir, '.cloutgency-data'))) {
      const persistentDir = path.join(homeDir, '.cloutgency-data');
      try {
        fs.mkdirSync(persistentDir, { recursive: true });
        fs.accessSync(persistentDir, fs.constants.W_OK);
        return path.join(persistentDir, 'cms_store.json');
      } catch {
        // Fall back to workspace data/cms_store.json when homeDir is not writable
      }
    }
  }
  return LEGACY_STORE_FILE;
}

const STORE_FILE = resolveStoreFile();
const STORE_DIR = path.dirname(STORE_FILE);
if (!fs.existsSync(STORE_DIR)) {
  fs.mkdirSync(STORE_DIR, { recursive: true });
}

// In-memory cache & MySQL initialization state
let cache = null;
let mysqlHydrated = false;
let initPromise = null;

// Initialize or load JSON store
function loadJsonStore() {
  if (cache) return cache;

  const initialReadPath = fs.existsSync(STORE_FILE)
    ? STORE_FILE
    : (fs.existsSync(LEGACY_STORE_FILE) ? LEGACY_STORE_FILE : (fs.existsSync(SEED_FILE) ? SEED_FILE : null));

  if (initialReadPath) {
    try {
      const raw = fs.readFileSync(initialReadPath, 'utf8');
      cache = JSON.parse(raw);
      // Persist immediately when bootstrapping STORE_FILE from seed/legacy snapshot
      if (initialReadPath !== STORE_FILE) {
        saveJsonStore(cache);
      }
    } catch (e) {
      console.warn('✦ CMS: Error parsing existing store JSON, generating fresh copy from seed');
      cache = null;
    }
  }

  const legacyWorkTitles = [
    'Naturals Brand Campaign',
    'DRA Luxury Residences',
    'Dr. B Aesthetics',
    'KKIX Customs Sneaker Showcase',
    'Soft Serve Ice Creamery',
    'Super Chennai Cultural Initiative'
  ];
  if (
    cache &&
    Array.isArray(cache.works) &&
    cache.works.length === legacyWorkTitles.length &&
    cache.works.every((item, index) => item.title === legacyWorkTitles[index])
  ) {
    cache.works = JSON.parse(JSON.stringify(defaultSeed.works));
    saveJsonStore(cache);
  }

  const legacyBlogEntries = [
    { id: 1, slug: 'psychology-of-colour-in-branding', title: 'The Psychology of Colour in Modern Brand Design' },
    { id: 2, slug: 'how-to-choose-a-creative-agency-for-brand-strategy', title: 'How to Choose a Creative Agency for Brand Strategy in 2026' },
    { id: 3, slug: 'why-gen-z-ignores-traditional-ads', title: 'Why Gen Z Ignores Traditional Advertisements' }
  ];
  if (
    cache &&
    Array.isArray(cache.blogs) &&
    cache.blogs.length === legacyBlogEntries.length &&
    cache.blogs.every((item, index) =>
      String(item.id) === String(legacyBlogEntries[index].id) &&
      item.slug === legacyBlogEntries[index].slug &&
      item.title === legacyBlogEntries[index].title
    )
  ) {
    const existingContentBySlug = new Map(
      cache.blogs.filter(item => item.content).map(item => [item.slug, item.content])
    );
    cache.blogs = JSON.parse(JSON.stringify(defaultSeed.blogs)).map(item => ({
      ...item,
      content: existingContentBySlug.get(item.slug) || item.content || ''
    }));
    saveJsonStore(cache);
  }
  if (cache && migrateBlogsFromWebflow(cache)) {
    saveJsonStore(cache);
  }

  // Ensure careers collection exists before MySQL hydration
  if (cache && !mysqlHydrated && (!cache.careers || !Array.isArray(cache.careers) || cache.careers.length === 0)) {
    cache.careers = JSON.parse(JSON.stringify(defaultSeed.careers || []));
    saveJsonStore(cache);
  }

  if (!cache) {
    cache = {
      users: [
        {
          id: 1,
          username: 'superadmin',
          email: 'admin@cloutgency.com',
          // Default password is 'admin'
          password: bcrypt.hashSync('admin', 10),
          role: 'superadmin',
          privileges: [
            'dashboard',
            'forms',
            'pages',
            'seo',
            'services',
            'works',
            'case_studies',
            'blogs',
            'team',
            'testimonials',
            'careers',
            'assets',
            'smtp',
            'integrations',
            'users'
          ],
          createdAt: new Date().toISOString()
        }
      ],
      seo: JSON.parse(JSON.stringify(defaultSeed.seo)),
      pages: JSON.parse(JSON.stringify(defaultSeed.pages)),
      services: JSON.parse(JSON.stringify(defaultSeed.services)),
      works: JSON.parse(JSON.stringify(defaultSeed.works)),
      caseStudies: JSON.parse(JSON.stringify(defaultSeed.caseStudies)),
      blogs: JSON.parse(JSON.stringify(defaultSeed.blogs)),
      team: JSON.parse(JSON.stringify(defaultSeed.team)),
      testimonials: JSON.parse(JSON.stringify(defaultSeed.testimonials || [])),
      careers: JSON.parse(JSON.stringify(defaultSeed.careers || [])),
      submissions: {
        contact: [],
        careers: []
      },
      traffic: []
    };
    migrateBlogsFromWebflow(cache);
    saveJsonStore(cache);
  }

  return cache;
}

function saveJsonStore(data) {
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('✦ CMS: Failed to write to JSON store:', err.message);
  }
}

function parseJsonSafe(raw, fallback = null) {
  if (raw == null) return fallback;
  if (typeof raw !== 'string') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function upsertSetting(conn, key, value) {
  const json = JSON.stringify(value);
  await conn.query(
    'INSERT INTO cms_settings (setting_key, data_json) VALUES (?, ?) ON DUPLICATE KEY UPDATE data_json = ?',
    [key, json, json]
  );
}

async function syncCollectionsFromMysql(conn, settingsMap) {
  for (const [key, tbl] of Object.entries(COLLECTION_TABLES)) {
    const [rows] = await conn.query(`SELECT item_id, data_json FROM ${tbl} ORDER BY item_id ASC`);
    const dbItems = rows.map(r => parseJsonSafe(r.data_json)).filter(Boolean);
    const seedKey = `seeded_collection_${key}`;

    if (settingsMap.has(seedKey)) {
      cache[key] = dbItems;
      continue;
    }

    const baseList = Array.isArray(cache[key]) && cache[key].length
      ? cache[key]
      : JSON.parse(JSON.stringify(defaultSeed[key] || []));

    if (dbItems.length > 0) {
      // Preserve existing baseline entries while letting legacy DB rows win on matching IDs
      const mergedMap = new Map(baseList.map(item => [String(item.id), item]));
      for (const dbItem of dbItems) {
        mergedMap.set(String(dbItem.id), dbItem);
      }
      cache[key] = Array.from(mergedMap.values());
    } else {
      cache[key] = baseList;
    }

    for (const item of cache[key]) {
      const json = JSON.stringify(item);
      await conn.query(
        `INSERT INTO ${tbl} (item_id, data_json) VALUES (?, ?) ON DUPLICATE KEY UPDATE data_json = ?`,
        [item.id, json, json]
      );
    }
    await upsertSetting(conn, seedKey, { seededAt: new Date().toISOString() });
  }
}

async function syncPagesFromMysql(conn, settingsMap) {
  const [rows] = await conn.query('SELECT page_slug, section_key, content_json FROM cms_page_content');
  if (!cache.pages) cache.pages = {};

  if (rows.length > 0 || settingsMap.has('seeded_pages')) {
    const dbSlugs = new Map();
    for (const row of rows) {
      const parsed = parseJsonSafe(row.content_json);
      if (parsed === null) continue;
      if (!cache.pages[row.page_slug]) cache.pages[row.page_slug] = {};
      cache.pages[row.page_slug][row.section_key] = parsed;
      dbSlugs.set(`${row.page_slug}::${row.section_key}`, true);
    }
    if (!settingsMap.has('seeded_pages')) {
      for (const [slug, sections] of Object.entries(cache.pages)) {
        for (const [secKey, val] of Object.entries(sections || {})) {
          if (!dbSlugs.has(`${slug}::${secKey}`)) {
            const json = JSON.stringify(val);
            await conn.query(
              'INSERT INTO cms_page_content (page_slug, section_key, content_json) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE content_json = ?',
              [slug, secKey, json, json]
            );
          }
        }
      }
      await upsertSetting(conn, 'seeded_pages', { seededAt: new Date().toISOString() });
    }
    return;
  }

  for (const [slug, sections] of Object.entries(cache.pages)) {
    for (const [secKey, val] of Object.entries(sections || {})) {
      const json = JSON.stringify(val);
      await conn.query(
        'INSERT INTO cms_page_content (page_slug, section_key, content_json) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE content_json = ?',
        [slug, secKey, json, json]
      );
    }
  }
  await upsertSetting(conn, 'seeded_pages', { seededAt: new Date().toISOString() });
}

async function syncSeoFromMysql(conn, settingsMap) {
  const [rows] = await conn.query('SELECT setting_key, data_json FROM cms_seo_settings');
  if (!cache.seo) cache.seo = JSON.parse(JSON.stringify(defaultSeed.seo));
  if (!cache.seo.pages) cache.seo.pages = {};

  if (rows.length > 0 || settingsMap.has('seeded_seo')) {
    for (const row of rows) {
      const parsed = parseJsonSafe(row.data_json);
      if (!parsed) continue;
      if (row.setting_key === 'global_seo') {
        const existingPages = cache.seo.pages;
        cache.seo = { ...cache.seo, ...parsed, pages: parsed.pages || existingPages };
      } else if (row.setting_key.startsWith('page_seo_')) {
        const pagePath = row.setting_key.slice('page_seo_'.length);
        cache.seo.pages[pagePath] = parsed;
      }
    }
    if (!settingsMap.has('seeded_seo')) {
      await upsertSetting(conn, 'seeded_seo', { seededAt: new Date().toISOString() });
    }
    return;
  }

  const globalJson = JSON.stringify(cache.seo);
  await conn.query(
    'INSERT INTO cms_seo_settings (setting_key, data_json) VALUES (?, ?) ON DUPLICATE KEY UPDATE data_json = ?',
    ['global_seo', globalJson, globalJson]
  );
  for (const [pagePath, seoObj] of Object.entries(cache.seo.pages || {})) {
    const json = JSON.stringify(seoObj);
    await conn.query(
      'INSERT INTO cms_seo_settings (setting_key, data_json) VALUES (?, ?) ON DUPLICATE KEY UPDATE data_json = ?',
      [`page_seo_${pagePath}`, json, json]
    );
  }
  await upsertSetting(conn, 'seeded_seo', { seededAt: new Date().toISOString() });
}

async function syncUsersFromMysql(conn) {
  const [rows] = await conn.query(
    'SELECT id, username, email, password, role, privileges, created_at as createdAt FROM cms_users ORDER BY id ASC'
  );
  if (rows.length === 0) {
    for (const u of (cache.users || [])) {
      await conn.query(
        'INSERT INTO cms_users (username, email, password, role, privileges) VALUES (?, ?, ?, ?, ?)',
        [u.username, u.email, u.password, u.role, JSON.stringify(u.privileges || [])]
      );
    }
    if (cache.users && cache.users.length) {
      console.log('✦ CMS: Seeded admin users into MySQL');
    }
    return;
  }

  cache.users = rows.map(r => ({
    id: r.id,
    username: r.username,
    email: r.email,
    password: r.password,
    role: r.role,
    privileges: parseJsonSafe(r.privileges, []) || [],
    createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString()
  }));
}

async function syncSettingsFromMysql(conn, settingsMap) {
  const smtpDb = settingsMap.get('smtp_config');
  if (smtpDb) {
    const localTime = cache.smtp && cache.smtp.updatedAt ? Date.parse(cache.smtp.updatedAt) : 0;
    const dbTime = smtpDb.updatedAt ? Date.parse(smtpDb.updatedAt) : 0;
    if (!cache.smtp || !cache.smtp.pass || dbTime >= localTime) {
      cache.smtp = smtpDb;
    }
  } else if (cache.smtp) {
    await upsertSetting(conn, 'smtp_config', cache.smtp);
  }

  const intDb = settingsMap.get('integrations_config');
  if (intDb && typeof intDb === 'object') {
    const localUpdated = cache.integrationsUpdatedAt ? Date.parse(cache.integrationsUpdatedAt) : 0;
    const dbUpdated = intDb.updatedAt ? Date.parse(intDb.updatedAt) : 0;
    if (!cache.integrations || Object.keys(cache.integrations).length === 0 || dbUpdated >= localUpdated) {
      cache.integrations = intDb.items || {};
      cache.integrationsUpdatedAt = intDb.updatedAt || new Date().toISOString();
    }
  } else if (cache.integrations && Object.keys(cache.integrations).length > 0) {
    await upsertSetting(conn, 'integrations_config', {
      items: cache.integrations,
      updatedAt: cache.integrationsUpdatedAt || new Date().toISOString()
    });
  }

  const leadDb = settingsMap.get('lead_settings');
  if (leadDb && typeof leadDb === 'object') {
    const localLeadTime = cache.leadSettings && cache.leadSettings.updatedAt ? Date.parse(cache.leadSettings.updatedAt) : 0;
    const dbLeadTime = leadDb.updatedAt ? Date.parse(leadDb.updatedAt) : 0;
    if (!cache.leadSettings || dbLeadTime >= localLeadTime) {
      cache.leadSettings = leadDb;
    }
  } else if (cache.leadSettings) {
    await upsertSetting(conn, 'lead_settings', cache.leadSettings);
  }
}

async function syncTrafficFromMysql(conn) {
  const [rows] = await conn.query(
    'SELECT path, ip_hash AS ip, referrer, UNIX_TIMESTAMP(created_at) * 1000 AS time FROM site_traffic ORDER BY id DESC LIMIT 10000'
  );
  if (rows.length > 0) {
    cache.traffic = rows.reverse();
  }
}

// ─── MySQL Initialization & Auto Schema ──────────────────────────────────────
async function runInitCmsDatabase() {
  loadJsonStore();
  const pool = getPool();
  if (!pool) {
    console.log(`✦ CMS: Running on local store (${STORE_FILE})`);
    return;
  }

  let conn;
  try {
    conn = await pool.getConnection();

    // 1. Users Table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS cms_users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'editor',
        privileges JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 2. SEO Settings Table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS cms_seo_settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        setting_key VARCHAR(100) NOT NULL UNIQUE,
        data_json LONGTEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 3. Page Content Table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS cms_page_content (
        id INT AUTO_INCREMENT PRIMARY KEY,
        page_slug VARCHAR(100) NOT NULL,
        section_key VARCHAR(100) NOT NULL,
        content_json LONGTEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_page_section (page_slug, section_key)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 4. Dynamic Collections Tables
    for (const tbl of Object.values(COLLECTION_TABLES)) {
      await conn.query(`
        CREATE TABLE IF NOT EXISTS ${tbl} (
          id INT AUTO_INCREMENT PRIMARY KEY,
          item_id INT NOT NULL,
          data_json LONGTEXT NOT NULL,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          UNIQUE KEY uq_item (item_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `);
    }

    // 5. Traffic Analytics Table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS site_traffic (
        id INT AUTO_INCREMENT PRIMARY KEY,
        path VARCHAR(255) NOT NULL,
        ip_hash VARCHAR(100),
        user_agent VARCHAR(500),
        referrer VARCHAR(500),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 6. System Settings Table (SMTP, Integrations, Lead Settings, Seed Markers)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS cms_settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        setting_key VARCHAR(100) NOT NULL UNIQUE,
        data_json LONGTEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    const [allSettings] = await conn.query('SELECT setting_key, data_json FROM cms_settings');
    const settingsMap = new Map();
    for (const row of allSettings) {
      const parsed = parseJsonSafe(row.data_json);
      if (parsed !== null) settingsMap.set(row.setting_key, parsed);
    }

    await syncUsersFromMysql(conn);
    await syncSettingsFromMysql(conn, settingsMap);
    await syncSeoFromMysql(conn, settingsMap);
    await syncPagesFromMysql(conn, settingsMap);
    await syncCollectionsFromMysql(conn, settingsMap);
    await syncTrafficFromMysql(conn);

    mysqlHydrated = true;
    saveJsonStore(cache);
    console.log('✦ CMS: MySQL tables verified & full store synchronized');
  } catch (err) {
    console.warn('✦ CMS MySQL initialization warning:', err.message);
  } finally {
    if (conn) conn.release();
  }
}

function initCmsDatabase() {
  if (!initPromise) {
    initPromise = runInitCmsDatabase();
  }
  return initPromise;
}

// ─── Data Access API ─────────────────────────────────────────────────────────

const cmsStore = {
  // Store initialization (shared promise so callers can await hydration cleanly)
  init: initCmsDatabase,
  ready() {
    return initPromise || initCmsDatabase();
  },

  // ── SEO ───────────────────────────────────────────────────────────────────
  getSeo() {
    const data = loadJsonStore();
    return data.seo || defaultSeed.seo;
  },

  async updateGlobalSeo(updates) {
    const data = loadJsonStore();
    data.seo = { ...data.seo, ...updates };
    saveJsonStore(data);

    const pool = getPool();
    if (pool) {
      try {
        await pool.query(
          'INSERT INTO cms_seo_settings (setting_key, data_json) VALUES (?, ?) ON DUPLICATE KEY UPDATE data_json = ?',
          ['global_seo', JSON.stringify(data.seo), JSON.stringify(data.seo)]
        );
      } catch (e) {
        console.warn('MySQL SEO sync notice:', e.message);
      }
    }
    return data.seo;
  },

  async updatePageSeo(pagePath, seoData) {
    const data = loadJsonStore();
    if (!data.seo.pages) data.seo.pages = {};
    data.seo.pages[pagePath] = { ...(data.seo.pages[pagePath] || {}), ...seoData };
    saveJsonStore(data);

    const pool = getPool();
    if (pool) {
      try {
        await pool.query(
          'INSERT INTO cms_seo_settings (setting_key, data_json) VALUES (?, ?) ON DUPLICATE KEY UPDATE data_json = ?',
          [`page_seo_${pagePath}`, JSON.stringify(data.seo.pages[pagePath]), JSON.stringify(data.seo.pages[pagePath])]
        );
      } catch (e) {
        console.warn('MySQL Page SEO sync notice:', e.message);
      }
    }
    return data.seo.pages[pagePath];
  },

  getPageSeo(pagePath) {
    const seo = this.getSeo();
    return (seo.pages && seo.pages[pagePath]) || null;
  },

  // ── Page Sections ──────────────────────────────────────────────────────────
  getPageContent(pageSlug) {
    const data = loadJsonStore();
    return (data.pages && data.pages[pageSlug]) || defaultSeed.pages[pageSlug] || {};
  },

  getAllPagesContent() {
    const data = loadJsonStore();
    return data.pages || defaultSeed.pages;
  },

  // Replace a section outright (used for studio drafts, where removed keys must go away)
  async replacePageSection(pageSlug, sectionKey, content) {
    const data = loadJsonStore();
    if (!data.pages) data.pages = {};
    if (!data.pages[pageSlug]) data.pages[pageSlug] = {};
    data.pages[pageSlug][sectionKey] = content;
    saveJsonStore(data);

    const pool = getPool();
    if (pool) {
      try {
        await pool.query(
          'INSERT INTO cms_page_content (page_slug, section_key, content_json) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE content_json = ?',
          [pageSlug, sectionKey, JSON.stringify(content), JSON.stringify(content)]
        );
      } catch (e) {
        console.warn('MySQL Section sync notice:', e.message);
      }
    }
    return content;
  },

  async updatePageSection(pageSlug, sectionKey, content) {
    const data = loadJsonStore();
    if (!data.pages) data.pages = {};
    if (!data.pages[pageSlug]) data.pages[pageSlug] = {};

    data.pages[pageSlug][sectionKey] = {
      ...(data.pages[pageSlug][sectionKey] || {}),
      ...content
    };
    saveJsonStore(data);

    const pool = getPool();
    if (pool) {
      try {
        await pool.query(
          'INSERT INTO cms_page_content (page_slug, section_key, content_json) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE content_json = ?',
          [pageSlug, sectionKey, JSON.stringify(data.pages[pageSlug][sectionKey]), JSON.stringify(data.pages[pageSlug][sectionKey])]
        );
      } catch (e) {
        console.warn('MySQL Section sync notice:', e.message);
      }
    }
    return data.pages[pageSlug][sectionKey];
  },

  // ── Collections (Services, Works, Case Studies, Blogs, Team) ───────────────
  getCollection(name) {
    const data = loadJsonStore();
    return data[name] || defaultSeed[name] || [];
  },

  getItem(collectionName, id) {
    const items = this.getCollection(collectionName);
    return items.find(item => String(item.id) === String(id)) || null;
  },

  async saveItem(collectionName, item) {
    const data = loadJsonStore();
    // a collection added after the store was created starts from its seed entries
    if (!data[collectionName]) data[collectionName] = JSON.parse(JSON.stringify(defaultSeed[collectionName] || []));

    let updatedItem = null;
    if (item.id) {
      const idx = data[collectionName].findIndex(x => String(x.id) === String(item.id));
      if (idx !== -1) {
        data[collectionName][idx] = { ...data[collectionName][idx], ...item };
        updatedItem = data[collectionName][idx];
      }
    }

    if (!updatedItem) {
      const maxId = data[collectionName].reduce((max, x) => Math.max(max, parseInt(x.id) || 0), 0);
      updatedItem = { ...item, id: maxId + 1 };
      data[collectionName].push(updatedItem);
    }

    saveJsonStore(data);

    const pool = getPool();
    if (pool) {
      const tbl = COLLECTION_TABLES[collectionName];
      if (tbl) {
        try {
          await pool.query(
            `INSERT INTO ${tbl} (item_id, data_json) VALUES (?, ?) ON DUPLICATE KEY UPDATE data_json = ?`,
            [updatedItem.id, JSON.stringify(updatedItem), JSON.stringify(updatedItem)]
          );
        } catch (e) {
          console.warn(`MySQL saveItem ${collectionName} warning:`, e.message);
        }
      }
    }

    return updatedItem;
  },

  async deleteItem(collectionName, id) {
    const data = loadJsonStore();
    if (!data[collectionName]) {
      if (!defaultSeed[collectionName]) return false;
      data[collectionName] = JSON.parse(JSON.stringify(defaultSeed[collectionName]));
    }
    const initialLen = data[collectionName].length;
    data[collectionName] = data[collectionName].filter(x => String(x.id) !== String(id));
    saveJsonStore(data);

    const pool = getPool();
    if (pool) {
      const tbl = COLLECTION_TABLES[collectionName];
      if (tbl) {
        try {
          await pool.query(`DELETE FROM ${tbl} WHERE item_id = ?`, [id]);
        } catch (e) {
          console.warn(`MySQL deleteItem ${collectionName} warning:`, e.message);
        }
      }
    }

    return data[collectionName].length < initialLen;
  },

  // ── Users & Privileges ─────────────────────────────────────────────────────
  async getUsers() {
    const pool = getPool();
    if (pool) {
      try {
        const [rows] = await pool.query('SELECT id, username, email, role, privileges, created_at as createdAt FROM cms_users ORDER BY id ASC');
        if (rows.length > 0) {
          return rows.map(r => ({
            ...r,
            privileges: typeof r.privileges === 'string' ? JSON.parse(r.privileges) : (r.privileges || [])
          }));
        }
      } catch (e) {
        console.warn('MySQL getUsers fallback to memory:', e.message);
      }
    }
    const data = loadJsonStore();
    return (data.users || []).map(u => ({
      id: u.id,
      username: u.username,
      email: u.email,
      role: u.role,
      privileges: u.privileges || [],
      createdAt: u.createdAt
    }));
  },

  async getUserByEmail(email) {
    const input = (email || '').toLowerCase().trim();
    const pool = getPool();
    if (pool) {
      try {
        const [rows] = await pool.query('SELECT * FROM cms_users WHERE LOWER(email) = ? OR LOWER(username) = ?', [input, input]);
        if (rows.length > 0) {
          const user = rows[0];
          return {
            ...user,
            privileges: typeof user.privileges === 'string' ? JSON.parse(user.privileges) : (user.privileges || [])
          };
        }
      } catch (e) {
        console.warn('MySQL getUserByEmail fallback to memory:', e.message);
      }
    }
    const data = loadJsonStore();
    return (data.users || []).find(u =>
      (u.email && u.email.toLowerCase() === input) ||
      (u.username && u.username.toLowerCase() === input)
    ) || null;
  },

  async getUserById(id) {
    const pool = getPool();
    if (pool) {
      try {
        const [rows] = await pool.query('SELECT * FROM cms_users WHERE id = ?', [id]);
        if (rows.length > 0) {
          const user = rows[0];
          return {
            ...user,
            privileges: typeof user.privileges === 'string' ? JSON.parse(user.privileges) : (user.privileges || [])
          };
        }
      } catch (e) {
        console.warn('MySQL getUserById fallback:', e.message);
      }
    }
    const data = loadJsonStore();
    return (data.users || []).find(u => String(u.id) === String(id)) || null;
  },

  async createUser({ username, email, password, role = 'editor', privileges = [] }) {
    const hash = await bcrypt.hash(password, 10);
    const data = loadJsonStore();
    const maxId = (data.users || []).reduce((max, u) => Math.max(max, parseInt(u.id) || 0), 0);
    const newUser = {
      id: maxId + 1,
      username: username.trim(),
      email: email.toLowerCase().trim(),
      password: hash,
      role,
      privileges: Array.isArray(privileges) ? privileges : [],
      createdAt: new Date().toISOString()
    };

    data.users.push(newUser);
    saveJsonStore(data);

    const pool = getPool();
    if (pool) {
      try {
        await pool.query(
          'INSERT INTO cms_users (username, email, password, role, privileges) VALUES (?, ?, ?, ?, ?)',
          [newUser.username, newUser.email, newUser.password, newUser.role, JSON.stringify(newUser.privileges)]
        );
      } catch (e) {
        console.warn('MySQL createUser sync notice:', e.message);
      }
    }

    return {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      role: newUser.role,
      privileges: newUser.privileges,
      createdAt: newUser.createdAt
    };
  },

  async updateUserPrivileges(id, privileges, role) {
    const data = loadJsonStore();
    const user = (data.users || []).find(u => String(u.id) === String(id));
    if (user) {
      user.privileges = Array.isArray(privileges) ? privileges : [];
      if (role) user.role = role;
      saveJsonStore(data);
    }

    const pool = getPool();
    if (pool) {
      try {
        if (role) {
          await pool.query('UPDATE cms_users SET privileges = ?, role = ? WHERE id = ?', [JSON.stringify(privileges), role, id]);
        } else {
          await pool.query('UPDATE cms_users SET privileges = ? WHERE id = ?', [JSON.stringify(privileges), id]);
        }
      } catch (e) {
        console.warn('MySQL updateUserPrivileges sync notice:', e.message);
      }
    }
    return user;
  },

  async deleteUser(id) {
    const data = loadJsonStore();
    const initialLen = data.users.length;
    data.users = data.users.filter(u => String(u.id) !== String(id) && u.role !== 'superadmin');
    saveJsonStore(data);

    const pool = getPool();
    if (pool) {
      try {
        await pool.query('DELETE FROM cms_users WHERE id = ? AND role != "superadmin"', [id]);
      } catch (e) {
        console.warn('MySQL deleteUser notice:', e.message);
      }
    }
    return data.users.length < initialLen;
  },

  // ── Form Submissions ───────────────────────────────────────────────────────
  async addSubmission(type, payload) {
    const data = loadJsonStore();
    if (!data.submissions) data.submissions = { contact: [], careers: [] };
    if (!data.submissions[type]) data.submissions[type] = [];

    const item = {
      id: Date.now(),
      ...payload,
      createdAt: new Date().toISOString()
    };
    data.submissions[type].unshift(item);
    if (data.submissions[type].length > 500) data.submissions[type].pop();
    saveJsonStore(data);
    return item;
  },

  async getSubmissions(type = null) {
    const pool = getPool();
    let contactRows = [];
    let careerRows = [];

    if (pool) {
      try {
        if (!type || type === 'contact') {
          const [rows] = await pool.query('SELECT * FROM contact_submissions ORDER BY created_at DESC LIMIT 200');
          contactRows = rows.map(r => ({ ...r, type: 'contact' }));
        }
        if (!type || type === 'careers') {
          const [rows] = await pool.query('SELECT * FROM career_applications ORDER BY created_at DESC LIMIT 200');
          careerRows = rows.map(r => ({ ...r, type: 'career' }));
        }
      } catch (e) {
        console.warn('MySQL getSubmissions fallback:', e.message);
      }
    }

    const data = loadJsonStore();
    const localContact = (data.submissions?.contact || []).map(r => ({ ...r, type: 'contact' }));
    const localCareers = (data.submissions?.careers || []).map(r => ({ ...r, type: 'career' }));

    const contacts = contactRows.length > 0 ? contactRows : localContact;
    const careers = careerRows.length > 0 ? careerRows : localCareers;

    if (type === 'contact') return contacts;
    if (type === 'careers') return careers;
    return { contact: contacts, careers: careers, totalCount: contacts.length + careers.length };
  },

  // ── Traffic Analytics ──────────────────────────────────────────────────────
  logTraffic({ path: reqPath, ip, userAgent, referrer }) {
    if (reqPath.startsWith('/public') || reqPath.startsWith('/images') || reqPath.startsWith('/css') || reqPath.startsWith('/js') || reqPath.startsWith('/videos') || reqPath.startsWith('/fonts') || reqPath.startsWith('/admin')) {
      return;
    }

    const data = loadJsonStore();
    if (!data.traffic) data.traffic = [];

    data.traffic.push({
      path: reqPath,
      ip: ip ? ip.substring(0, 16) : '',
      referrer: referrer || '',
      time: Date.now()
    });

    // Keep last 10,000 hits in memory
    if (data.traffic.length > 10000) {
      data.traffic = data.traffic.slice(-10000);
    }
    saveJsonStore(data);

    const pool = getPool();
    if (pool) {
      pool.query(
        'INSERT INTO site_traffic (path, ip_hash, user_agent, referrer) VALUES (?, ?, ?, ?)',
        [reqPath, ip ? ip.substring(0, 32) : '', userAgent ? userAgent.substring(0, 255) : '', referrer ? referrer.substring(0, 255) : '']
      ).catch(() => {});
    }
  },

  getTrafficStats() {
    const data = loadJsonStore();
    const traffic = data.traffic || [];
    const now = Date.now();
    const oneDayAgo = now - 24 * 60 * 60 * 1000;
    const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;

    const totalViews = traffic.length;
    const views24h = traffic.filter(t => t.time >= oneDayAgo).length;
    const views7d = traffic.filter(t => t.time >= sevenDaysAgo).length;

    // Top visited pages
    const pathCounts = {};
    traffic.forEach(t => {
      pathCounts[t.path] = (pathCounts[t.path] || 0) + 1;
    });

    const topPages = Object.entries(pathCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([path, count]) => ({ path, count }));

    // Hourly distribution for last 24h
    const hourly = new Array(24).fill(0);
    traffic.filter(t => t.time >= oneDayAgo).forEach(t => {
      const hour = new Date(t.time).getHours();
      hourly[hour]++;
    });

    return {
      totalViews,
      views24h,
      views7d,
      topPages,
      hourly
    };
  },

  // ── SMTP Configuration & Delivery Telemetry ───────────────────────────────
  getSmtpConfig() {
    const data = loadJsonStore();
    return data.smtp || null;
  },

  getSafeSmtpConfig() {
    const smtp = this.getSmtpConfig() || {};
    const { pass, ...rest } = smtp;
    return {
      ...rest,
      hasPassword: Boolean(pass)
    };
  },

  async updateSmtpConfig(payload = {}) {
    const data = loadJsonStore();
    const existing = data.smtp || {};
    const host = String(payload.host !== undefined ? payload.host : (existing.host || 'smtp.gmail.com')).trim();
    const provider = String(payload.provider !== undefined ? payload.provider : (existing.provider || (host.includes('gmail') ? 'gmail' : 'custom'))).trim();
    const port = parseInt(payload.port !== undefined ? payload.port : (existing.port || 465), 10) || 465;
    const secure = payload.secure !== undefined
      ? (payload.secure === true || payload.secure === 'true')
      : (existing.secure !== undefined ? Boolean(existing.secure) : port === 465);

    let pass = existing.pass || '';
    if (payload.clearPassword === true || payload.clearPassword === 'true') {
      pass = '';
    } else if (typeof payload.pass === 'string' && payload.pass.trim().length > 0) {
      // Google displays 16-char App Passwords in 4-char space-separated groups; strip spaces for Gmail
      pass = (provider === 'gmail' || host.toLowerCase().includes('gmail'))
        ? payload.pass.replace(/\s+/g, '').trim()
        : payload.pass;
    }

    const updated = {
      enabled: payload.enabled !== undefined ? (payload.enabled === true || payload.enabled === 'true') : (existing.enabled !== false),
      provider,
      host,
      port,
      secure,
      user: String(payload.user !== undefined ? payload.user : (existing.user || '')).trim(),
      pass,
      fromName: String(payload.fromName !== undefined ? payload.fromName : (existing.fromName || 'Cloutgency')).trim() || 'Cloutgency',
      fromEmail: String(payload.fromEmail !== undefined ? payload.fromEmail : (existing.fromEmail || '')).trim(),
      leadReceiver: String(payload.leadReceiver !== undefined ? payload.leadReceiver : (existing.leadReceiver || '')).trim(),
      autoReplyContact: payload.autoReplyContact !== undefined
        ? (payload.autoReplyContact === true || payload.autoReplyContact === 'true')
        : (existing.autoReplyContact !== false),
      autoReplyCareers: payload.autoReplyCareers !== undefined
        ? (payload.autoReplyCareers === true || payload.autoReplyCareers === 'true')
        : (existing.autoReplyCareers !== false),
      contactReplySubject: String(payload.contactReplySubject !== undefined ? payload.contactReplySubject : (existing.contactReplySubject || 'We received your message — Cloutgency')).trim(),
      contactReplyMessage: String(payload.contactReplyMessage !== undefined ? payload.contactReplyMessage : (existing.contactReplyMessage || '')).trim(),
      careerReplySubject: String(payload.careerReplySubject !== undefined ? payload.careerReplySubject : (existing.careerReplySubject || 'Application received for {{role}} — Cloutgency')).trim(),
      careerReplyMessage: String(payload.careerReplyMessage !== undefined ? payload.careerReplyMessage : (existing.careerReplyMessage || '')).trim(),
      updatedAt: new Date().toISOString(),
      updatedBy: payload.updatedBy || existing.updatedBy || 'admin'
    };

    data.smtp = updated;
    saveJsonStore(data);

    const pool = getPool();
    if (pool) {
      try {
        await pool.query(
          'INSERT INTO cms_settings (setting_key, data_json) VALUES (?, ?) ON DUPLICATE KEY UPDATE data_json = ?',
          ['smtp_config', JSON.stringify(updated), JSON.stringify(updated)]
        );
      } catch (e) {
        console.warn('MySQL SMTP save notice:', e.message);
      }
    }

    const { pass: _hidden, ...safe } = updated;
    return { ...safe, hasPassword: Boolean(_hidden) };
  },

  getSmtpStatus() {
    const data = loadJsonStore();
    return data.smtpStatus || null;
  },

  recordSmtpStatus({ ok, error = '', lastEvent = '' }) {
    const data = loadJsonStore();
    data.smtpStatus = {
      ok: Boolean(ok),
      error: ok ? '' : String(error || '').slice(0, 500),
      lastEvent: String(lastEvent || '').slice(0, 120),
      at: new Date().toISOString()
    };
    saveJsonStore(data);
    return data.smtpStatus;
  },

  // ── Marketplace Integrations ──────────────────────────────────────────────
  getIntegrations() {
    const data = loadJsonStore();
    return data.integrations && typeof data.integrations === 'object' ? data.integrations : {};
  },

  sanitizeIntegrationForAdmin(appId, entry) {
    if (!entry || typeof entry !== 'object') return null;
    const def = INTEGRATIONS_BY_ID.get(appId);
    const secretKeys = new Set((def && def.fields ? def.fields : []).filter(f => f.secret).map(f => f.key));
    const safeFields = {};
    const savedSecrets = {};
    const srcFields = entry.fields && typeof entry.fields === 'object' ? entry.fields : {};

    for (const [k, v] of Object.entries(srcFields)) {
      if (secretKeys.has(k)) {
        savedSecrets[k] = Boolean(v);
      } else {
        safeFields[k] = v;
      }
    }

    return {
      connected: Boolean(entry.connected),
      enabled: entry.enabled !== false,
      events: Array.isArray(entry.events) ? entry.events : ['contact', 'careers'],
      fields: safeFields,
      savedSecrets,
      lastStatus: entry.lastStatus || null,
      updatedAt: entry.updatedAt || null,
      updatedBy: entry.updatedBy || null
    };
  },

  getSafeIntegrations() {
    const raw = this.getIntegrations();
    const out = {};
    for (const [appId, entry] of Object.entries(raw)) {
      const safe = this.sanitizeIntegrationForAdmin(appId, entry);
      if (safe) out[appId] = safe;
    }
    return out;
  },

  async syncIntegrationsToMysql(data) {
    const pool = getPool();
    if (!pool) return;
    try {
      const payload = {
        items: data.integrations || {},
        updatedAt: data.integrationsUpdatedAt || new Date().toISOString()
      };
      await pool.query(
        'INSERT INTO cms_settings (setting_key, data_json) VALUES (?, ?) ON DUPLICATE KEY UPDATE data_json = ?',
        ['integrations_config', JSON.stringify(payload), JSON.stringify(payload)]
      );
    } catch (e) {
      console.warn('MySQL Integrations sync notice:', e.message);
    }
  },

  async saveIntegration(appId, payload = {}) {
    const def = INTEGRATIONS_BY_ID.get(appId);
    if (!def) throw new Error(`Unknown integration: ${appId}`);

    const data = loadJsonStore();
    if (!data.integrations || typeof data.integrations !== 'object') data.integrations = {};

    const existing = data.integrations[appId] || { fields: {}, events: ['contact', 'careers'] };
    const existingFields = existing.fields && typeof existing.fields === 'object' ? existing.fields : {};
    const incomingFields = payload.fields && typeof payload.fields === 'object' ? payload.fields : {};
    const nextFields = {};

    for (const fieldDef of def.fields || []) {
      const key = fieldDef.key;
      const hasIncoming = Object.prototype.hasOwnProperty.call(incomingFields, key);
      const rawVal = hasIncoming ? String(incomingFields[key] ?? '').trim() : '';

      if (fieldDef.secret) {
        if (payload.clearSecrets && Array.isArray(payload.clearSecrets) && payload.clearSecrets.includes(key)) {
          nextFields[key] = '';
        } else if (rawVal.length > 0) {
          nextFields[key] = rawVal;
        } else if (existingFields[key]) {
          nextFields[key] = existingFields[key];
        } else {
          nextFields[key] = '';
        }
      } else {
        nextFields[key] = hasIncoming ? rawVal : String(existingFields[key] || '');
      }
    }

    // Validate required fields when connecting/enabling
    const enabled = payload.enabled !== undefined ? Boolean(payload.enabled) : true;
    if (enabled) {
      for (const fieldDef of def.fields || []) {
        if (fieldDef.required && !nextFields[fieldDef.key]) {
          throw new Error(`${fieldDef.label} is required for ${def.name}.`);
        }
      }
    }

    const events = Array.isArray(payload.events)
      ? payload.events.filter(e => e === 'contact' || e === 'careers')
      : (Array.isArray(existing.events) ? existing.events : ['contact', 'careers']);

    const entry = {
      connected: true,
      enabled,
      events,
      fields: nextFields,
      lastStatus: existing.lastStatus || null,
      updatedAt: new Date().toISOString(),
      updatedBy: payload.updatedBy || existing.updatedBy || 'admin'
    };

    data.integrations[appId] = entry;
    data.integrationsUpdatedAt = entry.updatedAt;
    saveJsonStore(data);
    await this.syncIntegrationsToMysql(data);

    return this.sanitizeIntegrationForAdmin(appId, entry);
  },

  async toggleIntegration(appId, enabled, updatedBy = 'admin') {
    const data = loadJsonStore();
    if (!data.integrations || !data.integrations[appId]) {
      throw new Error('Configure this integration first before toggling it.');
    }
    data.integrations[appId].enabled = Boolean(enabled);
    data.integrations[appId].updatedAt = new Date().toISOString();
    data.integrations[appId].updatedBy = updatedBy;
    data.integrationsUpdatedAt = data.integrations[appId].updatedAt;
    saveJsonStore(data);
    await this.syncIntegrationsToMysql(data);
    return this.sanitizeIntegrationForAdmin(appId, data.integrations[appId]);
  },

  async disconnectIntegration(appId) {
    const data = loadJsonStore();
    if (data.integrations && data.integrations[appId]) {
      delete data.integrations[appId];
      data.integrationsUpdatedAt = new Date().toISOString();
      saveJsonStore(data);
      await this.syncIntegrationsToMysql(data);
      return true;
    }
    return false;
  },

  recordIntegrationStatus(appId, { ok, error = '', event = '' }) {
    const data = loadJsonStore();
    if (data.integrations && data.integrations[appId]) {
      data.integrations[appId].lastStatus = {
        ok: Boolean(ok),
        error: ok ? '' : String(error || '').slice(0, 300),
        event: String(event || '').slice(0, 80),
        at: new Date().toISOString()
      };
      saveJsonStore(data);
    }
  },

  // ── Lead Notification Emails & Thank-You Settings ─────────────────────────
  getLeadSettings() {
    const data = loadJsonStore();
    const s = data.leadSettings && typeof data.leadSettings === 'object' ? data.leadSettings : {};
    const fr = s.formReceivers && typeof s.formReceivers === 'object' ? s.formReceivers : {};
    const recipients = (Array.isArray(s.recipients) ? s.recipients : []).map(r => ({
      ...r,
      contact: r.contact !== false,
      careers_job: r.careers_job !== undefined ? Boolean(r.careers_job) : (r.careers !== false),
      careers_internship: r.careers_internship !== undefined ? Boolean(r.careers_internship) : (r.careers !== false),
      active: r.active !== false
    }));

    return {
      senderReceivesAll: s.senderReceivesAll !== false,
      formReceivers: {
        contact: String(fr.contact || '').trim(),
        careers_job: String(fr.careers_job || '').trim(),
        careers_internship: String(fr.careers_internship || '').trim()
      },
      legacyLeadReceiver: String((data.smtp && data.smtp.leadReceiver) || '').trim(),
      recipients,
      thankYouContactCaption: String(s.thankYouContactCaption !== undefined ? s.thankYouContactCaption : 'For more details, contact').trim(),
      thankYouContactNumber: String(s.thankYouContactNumber !== undefined ? s.thankYouContactNumber : '+91 99627 08049').trim(),
      contactSuccessMessage: String(s.contactSuccessMessage !== undefined ? s.contactSuccessMessage : "Your message has been sent! We'll get back to you within 24 hours.").trim(),
      careerSuccessMessage: String(s.careerSuccessMessage !== undefined ? s.careerSuccessMessage : "Application received! We'll review your profile and get in touch soon.").trim(),
      updatedAt: s.updatedAt || null,
      updatedBy: s.updatedBy || null
    };
  },

  async updateLeadSettings(payload = {}) {
    const data = loadJsonStore();
    const existing = this.getLeadSettings();

    const cleanEmailList = (raw, label) => {
      const items = String(raw || '')
        .split(/[,;\n]+/)
        .map(x => x.trim())
        .filter(Boolean);
      const invalid = items.filter(email => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
      if (invalid.length) {
        throw new Error(`Invalid email address(es) in ${label}: ${invalid.join(', ')}`);
      }
      const seen = new Set();
      return items.filter(e => {
        const lower = e.toLowerCase();
        if (seen.has(lower)) return false;
        seen.add(lower);
        return true;
      }).join(', ');
    };

    const incomingFr = payload.formReceivers && typeof payload.formReceivers === 'object' ? payload.formReceivers : null;
    const formReceivers = {
      contact: incomingFr && incomingFr.contact !== undefined
        ? cleanEmailList(incomingFr.contact, 'Contact Us Form')
        : existing.formReceivers.contact,
      careers_job: incomingFr && incomingFr.careers_job !== undefined
        ? cleanEmailList(incomingFr.careers_job, 'Job Application Form')
        : existing.formReceivers.careers_job,
      careers_internship: incomingFr && incomingFr.careers_internship !== undefined
        ? cleanEmailList(incomingFr.careers_internship, 'Internship Forms')
        : existing.formReceivers.careers_internship
    };

    const rawRecipients = Array.isArray(payload.recipients) ? payload.recipients : existing.recipients;
    const seenRec = new Set();
    const recipients = [];
    for (let i = 0; i < rawRecipients.length; i++) {
      const r = rawRecipients[i] || {};
      const email = String(r.email || '').trim();
      if (!email) continue;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error(`Invalid recipient email: ${email}`);
      }
      const lower = email.toLowerCase();
      if (seenRec.has(lower)) continue;
      seenRec.add(lower);
      recipients.push({
        id: r.id || (Date.now() + i),
        email,
        label: String(r.label || '').trim().slice(0, 80),
        contact: r.contact !== false,
        careers_job: r.careers_job !== undefined ? Boolean(r.careers_job) : (r.careers !== false),
        careers_internship: r.careers_internship !== undefined ? Boolean(r.careers_internship) : (r.careers !== false),
        active: r.active !== false
      });
    }

    const senderReceivesAll = payload.senderReceivesAll !== undefined
      ? (payload.senderReceivesAll === true || payload.senderReceivesAll === 'true')
      : existing.senderReceivesAll;

    const updated = {
      senderReceivesAll,
      formReceivers,
      recipients,
      thankYouContactCaption: String(payload.thankYouContactCaption !== undefined ? payload.thankYouContactCaption : existing.thankYouContactCaption).trim().slice(0, 120) || 'For more details, contact',
      thankYouContactNumber: String(payload.thankYouContactNumber !== undefined ? payload.thankYouContactNumber : existing.thankYouContactNumber).trim().slice(0, 60),
      contactSuccessMessage: String(payload.contactSuccessMessage !== undefined ? payload.contactSuccessMessage : existing.contactSuccessMessage).trim().slice(0, 500) || "Your message has been sent! We'll get back to you within 24 hours.",
      careerSuccessMessage: String(payload.careerSuccessMessage !== undefined ? payload.careerSuccessMessage : existing.careerSuccessMessage).trim().slice(0, 500) || "Application received! We'll review your profile and get in touch soon.",
      updatedAt: new Date().toISOString(),
      updatedBy: payload.updatedBy || existing.updatedBy || 'admin'
    };

    data.leadSettings = updated;
    if (payload.clearLegacyLeadReceiver && data.smtp && data.smtp.leadReceiver) {
      data.smtp.leadReceiver = '';
    }
    saveJsonStore(data);

    const pool = getPool();
    if (pool) {
      try {
        await pool.query(
          'INSERT INTO cms_settings (setting_key, data_json) VALUES (?, ?) ON DUPLICATE KEY UPDATE data_json = ?',
          ['lead_settings', JSON.stringify(updated), JSON.stringify(updated)]
        );
      } catch (e) {
        console.warn('MySQL Lead Settings sync notice:', e.message);
      }
    }
    return this.getLeadSettings();
  }
};

module.exports = cmsStore;
