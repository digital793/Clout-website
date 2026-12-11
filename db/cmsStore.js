'use strict';

const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { getPool } = require('./index');
const defaultSeed = require('./seedData');
const { migrateBlogsFromWebflow } = require('./blogExportMigration');
const { INTEGRATIONS_BY_ID } = require('../constants/integrationsCatalog');

const DATA_DIR = path.join(__dirname, '..', 'data');
const STORE_FILE = path.join(DATA_DIR, 'cms_store.json');

// Ensure data folder exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// In-memory cache
let cache = null;

// Initialize or load JSON store
function loadJsonStore() {
  if (cache) return cache;

  if (fs.existsSync(STORE_FILE)) {
    try {
      const raw = fs.readFileSync(STORE_FILE, 'utf8');
      cache = JSON.parse(raw);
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

  // Ensure careers collection exists
  if (cache && (!cache.careers || !Array.isArray(cache.careers) || cache.careers.length === 0)) {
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

// ─── MySQL Initialization & Auto Schema ──────────────────────────────────────
async function initCmsDatabase() {
  loadJsonStore();
  const pool = getPool();
  if (!pool) {
    console.log('✦ CMS: Running on local high-performance store (MySQL pool idle)');
    return;
  }

  try {
    const conn = await pool.getConnection();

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
    const collections = [
      'cms_services',
      'cms_works',
      'cms_case_studies',
      'cms_blogs',
      'cms_team',
      'cms_testimonials',
      'cms_careers'
    ];
    for (const tbl of collections) {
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

    // 6. System Settings Table (SMTP configuration, etc.)
    await conn.query(`
      CREATE TABLE IF NOT EXISTS cms_settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        setting_key VARCHAR(100) NOT NULL UNIQUE,
        data_json LONGTEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Sync SMTP, Integrations, Lead Settings, and Secret Santa config from MySQL if missing or newer locally
    try {
      const [settingRows] = await conn.query(
        'SELECT setting_key, data_json FROM cms_settings WHERE setting_key IN (?, ?, ?, ?)',
        ['smtp_config', 'integrations_config', 'lead_settings', 'secret_santa_config']
      );
      for (const row of settingRows) {
        if (!row.data_json) continue;
        const parsed = JSON.parse(row.data_json);
        if (row.setting_key === 'smtp_config') {
          const localTime = cache && cache.smtp && cache.smtp.updatedAt ? Date.parse(cache.smtp.updatedAt) : 0;
          const dbTime = parsed && parsed.updatedAt ? Date.parse(parsed.updatedAt) : 0;
          if (parsed && (!cache.smtp || !cache.smtp.pass || dbTime > localTime)) {
            cache.smtp = parsed;
            saveJsonStore(cache);
          }
        } else if (row.setting_key === 'integrations_config' && parsed && typeof parsed === 'object') {
          const localUpdated = cache && cache.integrationsUpdatedAt ? Date.parse(cache.integrationsUpdatedAt) : 0;
          const dbUpdated = parsed.updatedAt ? Date.parse(parsed.updatedAt) : 0;
          if (!cache.integrations || Object.keys(cache.integrations).length === 0 || dbUpdated > localUpdated) {
            cache.integrations = parsed.items || {};
            cache.integrationsUpdatedAt = parsed.updatedAt || new Date().toISOString();
            saveJsonStore(cache);
          }
        } else if (row.setting_key === 'lead_settings' && parsed && typeof parsed === 'object') {
          const localLeadTime = cache && cache.leadSettings && cache.leadSettings.updatedAt ? Date.parse(cache.leadSettings.updatedAt) : 0;
          const dbLeadTime = parsed.updatedAt ? Date.parse(parsed.updatedAt) : 0;
          if (!cache.leadSettings || dbLeadTime > localLeadTime) {
            cache.leadSettings = parsed;
            saveJsonStore(cache);
          }
        } else if (row.setting_key === 'secret_santa_config' && parsed && typeof parsed === 'object') {
          const localSantaTime = cache && cache.secretSantaSettings && cache.secretSantaSettings.updatedAt ? Date.parse(cache.secretSantaSettings.updatedAt) : 0;
          const dbSantaTime = parsed.updatedAt ? Date.parse(parsed.updatedAt) : 0;
          if (!cache.secretSantaSettings || dbSantaTime > localSantaTime) {
            cache.secretSantaSettings = parsed;
            saveJsonStore(cache);
          }
        }
      }
    } catch (syncErr) {
      console.warn('MySQL settings sync notice:', syncErr.message);
    }

    // Seed default super admin if none exists
    const [userRows] = await conn.query('SELECT COUNT(*) as cnt FROM cms_users');
    if (userRows[0].cnt === 0 && cache && cache.users && cache.users.length > 0) {
      const u = cache.users[0];
      await conn.query(
        'INSERT INTO cms_users (username, email, password, role, privileges) VALUES (?, ?, ?, ?, ?)',
        [u.username, u.email, u.password, u.role, JSON.stringify(u.privileges)]
      );
      console.log('✦ CMS: Seeded Super Admin into MySQL');
    }

    conn.release();
    console.log('✦ CMS: MySQL tables verified & synchronized');
  } catch (err) {
    console.warn('✦ CMS MySQL initialization warning:', err.message);
  }
}

// ─── Data Access API ─────────────────────────────────────────────────────────

const cmsStore = {
  // Store initialization
  init: initCmsDatabase,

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
      const collectionToTable = {
        services: 'cms_services',
        works: 'cms_works',
        caseStudies: 'cms_case_studies',
        blogs: 'cms_blogs',
        team: 'cms_team',
        testimonials: 'cms_testimonials',
        careers: 'cms_careers'
      };
      const tbl = collectionToTable[collectionName];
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
      const collectionToTable = {
        services: 'cms_services',
        works: 'cms_works',
        caseStudies: 'cms_case_studies',
        blogs: 'cms_blogs',
        team: 'cms_team',
        testimonials: 'cms_testimonials',
        careers: 'cms_careers'
      };
      const tbl = collectionToTable[collectionName];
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
  },

  // ── Temporary Secret Santa Wishlist Form ───────────────────────────────────
  getSecretSantaSettings() {
    const data = loadJsonStore();
    const s = data.secretSantaSettings && typeof data.secretSantaSettings === 'object' ? data.secretSantaSettings : {};
    return {
      enabled: s.enabled !== false,
      title: String(s.title !== undefined ? s.title : 'Secret Santa Wishlist').trim(),
      subtitle: String(s.subtitle !== undefined ? s.subtitle : 'Drop your name, email, and gift wishlist for our Cloutgency Secret Santa exchange!').trim(),
      closedMessage: String(s.closedMessage !== undefined ? s.closedMessage : 'Secret Santa wishlist submissions are currently closed. Stay tuned for the gift reveal!').trim(),
      updatedAt: s.updatedAt || null,
      updatedBy: s.updatedBy || null
    };
  },

  async updateSecretSantaSettings(payload = {}) {
    const data = loadJsonStore();
    const existing = this.getSecretSantaSettings();
    const updated = {
      enabled: payload.enabled !== undefined ? (payload.enabled === true || payload.enabled === 'true') : existing.enabled,
      title: String(payload.title !== undefined ? payload.title : existing.title).trim().slice(0, 120) || 'Secret Santa Wishlist',
      subtitle: String(payload.subtitle !== undefined ? payload.subtitle : existing.subtitle).trim().slice(0, 300) || 'Drop your name, email, and gift wishlist for our Cloutgency Secret Santa exchange!',
      closedMessage: String(payload.closedMessage !== undefined ? payload.closedMessage : existing.closedMessage).trim().slice(0, 300) || 'Secret Santa wishlist submissions are currently closed.',
      updatedAt: new Date().toISOString(),
      updatedBy: payload.updatedBy || existing.updatedBy || 'admin'
    };

    data.secretSantaSettings = updated;
    saveJsonStore(data);

    const pool = getPool();
    if (pool) {
      try {
        await pool.query(
          'INSERT INTO cms_settings (setting_key, data_json) VALUES (?, ?) ON DUPLICATE KEY UPDATE data_json = ?',
          ['secret_santa_config', JSON.stringify(updated), JSON.stringify(updated)]
        );
      } catch (e) {
        console.warn('MySQL Secret Santa settings notice:', e.message);
      }
    }
    return updated;
  },

  async addSecretSantaEntry({ name, email, wishlist }) {
    const data = loadJsonStore();
    if (!data.submissions) data.submissions = { contact: [], careers: [] };
    if (!Array.isArray(data.submissions.secretSanta)) data.submissions.secretSanta = [];

    const entry = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      name,
      email,
      wishlist,
      createdAt: new Date().toISOString()
    };
    data.submissions.secretSanta.unshift(entry);
    saveJsonStore(data);

    const pool = getPool();
    if (pool) {
      try {
        const [res] = await pool.query(
          'INSERT INTO secret_santa_entries (name, email, wishlist) VALUES (?, ?, ?)',
          [name, email, wishlist]
        );
        if (res && res.insertId) entry.mysqlId = res.insertId;
      } catch (e) {
        console.warn('MySQL Secret Santa insert notice:', e.message);
      }
    }
    return entry;
  },

  async getSecretSantaEntries() {
    const pool = getPool();
    if (pool) {
      try {
        const [rows] = await pool.query('SELECT id, name, email, wishlist, created_at as createdAt FROM secret_santa_entries ORDER BY created_at DESC LIMIT 500');
        if (rows.length > 0) return rows;
      } catch (e) {
        console.warn('MySQL Secret Santa fetch fallback:', e.message);
      }
    }
    const data = loadJsonStore();
    return Array.isArray(data.submissions?.secretSanta) ? data.submissions.secretSanta : [];
  },

  async deleteSecretSantaEntry(id) {
    const data = loadJsonStore();
    let deleted = false;
    if (data.submissions && Array.isArray(data.submissions.secretSanta)) {
      const before = data.submissions.secretSanta.length;
      data.submissions.secretSanta = data.submissions.secretSanta.filter(x => String(x.id) !== String(id) && String(x.mysqlId) !== String(id));
      deleted = data.submissions.secretSanta.length < before;
      saveJsonStore(data);
    }
    const pool = getPool();
    if (pool) {
      try {
        const [res] = await pool.query('DELETE FROM secret_santa_entries WHERE id = ?', [id]);
        if (res && res.affectedRows > 0) deleted = true;
      } catch (e) {
        console.warn('MySQL Secret Santa delete notice:', e.message);
      }
    }
    return deleted;
  }
};

module.exports = cmsStore;
