'use strict';

/**
 * Generates cloutgency_database.sql (gitignored) with all tables and existing CMS data
 * for one-click import via Hostinger phpMyAdmin.
 */

const fs = require('fs');
const path = require('path');
const defaultSeed = require('../db/seedData');

const DATA_DIR = path.join(__dirname, '..', 'data');
const STORE_PATH = fs.existsSync(path.join(DATA_DIR, 'cms_store.json'))
  ? path.join(DATA_DIR, 'cms_store.json')
  : path.join(DATA_DIR, 'cms_seed.json');
const OUT_PATH = path.join(__dirname, '..', 'cloutgency_database.sql');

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

function sqlStr(val) {
  if (val === null || val === undefined) return 'NULL';
  const s = String(val)
    .replace(/\\/g, '\\\\')
    .replace(/\0/g, '\\0')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\x1a/g, '\\Z')
    .replace(/'/g, "\\'");
  return `'${s}'`;
}

function sqlTs(isoOrMs) {
  const d = isoOrMs ? new Date(isoOrMs) : new Date();
  if (Number.isNaN(d.getTime())) return sqlStr(new Date().toISOString().slice(0, 19).replace('T', ' '));
  return sqlStr(d.toISOString().slice(0, 19).replace('T', ' '));
}

function main() {
  const store = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
  const lines = [];

  lines.push('-- ============================================================================');
  lines.push('-- Cloutgency Complete MySQL Database Export (Schema + All Existing Data)');
  lines.push(`-- Generated: ${new Date().toISOString()}`);
  lines.push('-- Import this file in Hostinger hPanel -> Databases -> phpMyAdmin -> Import');
  lines.push('-- ============================================================================');
  lines.push('');
  lines.push('SET NAMES utf8mb4;');
  lines.push('SET FOREIGN_KEY_CHECKS = 0;');
  lines.push("SET SQL_MODE = 'NO_AUTO_VALUE_ON_ZERO';");
  lines.push('');

  // 1. Form submission tables
  lines.push(`CREATE TABLE IF NOT EXISTS contact_submissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  company VARCHAR(255),
  service VARCHAR(255),
  budget VARCHAR(100),
  message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`);
  lines.push('');

  lines.push(`CREATE TABLE IF NOT EXISTS career_applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  role VARCHAR(255) NOT NULL,
  portfolio VARCHAR(500),
  resume VARCHAR(500),
  onsite VARCHAR(50),
  linkedin VARCHAR(500),
  message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`);
  lines.push('');

  // 2. CMS Core Tables
  lines.push(`CREATE TABLE IF NOT EXISTS cms_users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'editor',
  privileges JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`);
  lines.push('');

  lines.push(`CREATE TABLE IF NOT EXISTS cms_seo_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(100) NOT NULL UNIQUE,
  data_json LONGTEXT NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`);
  lines.push('');

  lines.push(`CREATE TABLE IF NOT EXISTS cms_page_content (
  id INT AUTO_INCREMENT PRIMARY KEY,
  page_slug VARCHAR(100) NOT NULL,
  section_key VARCHAR(100) NOT NULL,
  content_json LONGTEXT NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_page_section (page_slug, section_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`);
  lines.push('');

  for (const tbl of Object.values(COLLECTION_TABLES)) {
    lines.push(`CREATE TABLE IF NOT EXISTS ${tbl} (
  id INT AUTO_INCREMENT PRIMARY KEY,
  item_id INT NOT NULL,
  data_json LONGTEXT NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_item (item_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`);
    lines.push('');
  }

  lines.push(`CREATE TABLE IF NOT EXISTS site_traffic (
  id INT AUTO_INCREMENT PRIMARY KEY,
  path VARCHAR(255) NOT NULL,
  ip_hash VARCHAR(100),
  user_agent VARCHAR(500),
  referrer VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`);
  lines.push('');

  lines.push(`CREATE TABLE IF NOT EXISTS cms_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(100) NOT NULL UNIQUE,
  data_json LONGTEXT NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`);
  lines.push('');

  // Populate Users
  const users = Array.isArray(store.users) ? store.users : [];
  for (const u of users) {
    const privJson = JSON.stringify(Array.isArray(u.privileges) ? u.privileges : []);
    lines.push(
      `INSERT INTO cms_users (username, email, password, role, privileges, created_at) VALUES (${sqlStr(u.username)}, ${sqlStr(u.email)}, ${sqlStr(u.password)}, ${sqlStr(u.role || 'editor')}, ${sqlStr(privJson)}, ${sqlTs(u.createdAt)}) ON DUPLICATE KEY UPDATE username = VALUES(username), password = VALUES(password), role = VALUES(role), privileges = VALUES(privileges);`
    );
  }
  lines.push('');

  // Populate SEO
  const seo = store.seo || defaultSeed.seo;
  if (seo) {
    const globalJson = JSON.stringify(seo);
    lines.push(
      `INSERT INTO cms_seo_settings (setting_key, data_json) VALUES ('global_seo', ${sqlStr(globalJson)}) ON DUPLICATE KEY UPDATE data_json = VALUES(data_json);`
    );
    for (const [pagePath, seoObj] of Object.entries(seo.pages || {})) {
      lines.push(
        `INSERT INTO cms_seo_settings (setting_key, data_json) VALUES (${sqlStr(`page_seo_${pagePath}`)}, ${sqlStr(JSON.stringify(seoObj))}) ON DUPLICATE KEY UPDATE data_json = VALUES(data_json);`
      );
    }
  }
  lines.push('');

  // Populate Page Content
  const pages = store.pages || defaultSeed.pages || {};
  for (const [slug, sections] of Object.entries(pages)) {
    for (const [secKey, val] of Object.entries(sections || {})) {
      lines.push(
        `INSERT INTO cms_page_content (page_slug, section_key, content_json) VALUES (${sqlStr(slug)}, ${sqlStr(secKey)}, ${sqlStr(JSON.stringify(val))}) ON DUPLICATE KEY UPDATE content_json = VALUES(content_json);`
      );
    }
  }
  lines.push('');

  // Populate Collections + Seed Markers
  const seededAt = new Date().toISOString();
  const settingsEntries = [
    ['seeded_seo', { seededAt }],
    ['seeded_pages', { seededAt }]
  ];

  for (const [key, tbl] of Object.entries(COLLECTION_TABLES)) {
    const items = (Array.isArray(store[key]) && store[key].length)
      ? store[key]
      : (Array.isArray(defaultSeed[key]) ? defaultSeed[key] : []);
    for (const item of items) {
      const id = parseInt(item.id, 10) || 0;
      if (!id) continue;
      lines.push(
        `INSERT INTO ${tbl} (item_id, data_json) VALUES (${id}, ${sqlStr(JSON.stringify(item))}) ON DUPLICATE KEY UPDATE data_json = VALUES(data_json);`
      );
    }
    settingsEntries.push([`seeded_collection_${key}`, { seededAt }]);
    lines.push('');
  }

  // Populate System Settings (SMTP, Integrations, Lead Settings, Markers)
  if (store.smtp) settingsEntries.push(['smtp_config', store.smtp]);
  if (store.integrations && Object.keys(store.integrations).length) {
    settingsEntries.push(['integrations_config', { items: store.integrations, updatedAt: store.integrationsUpdatedAt || seededAt }]);
  }
  if (store.leadSettings) settingsEntries.push(['lead_settings', store.leadSettings]);

  for (const [k, v] of settingsEntries) {
    lines.push(
      `INSERT INTO cms_settings (setting_key, data_json) VALUES (${sqlStr(k)}, ${sqlStr(JSON.stringify(v))}) ON DUPLICATE KEY UPDATE data_json = VALUES(data_json);`
    );
  }
  lines.push('');

  // Populate Existing Submissions
  const contacts = store.submissions && Array.isArray(store.submissions.contact) ? store.submissions.contact : [];
  for (const c of contacts) {
    lines.push(
      `INSERT INTO contact_submissions (name, email, phone, company, service, budget, message, created_at) VALUES (${sqlStr(c.name || '')}, ${sqlStr(c.email || '')}, ${sqlStr(c.phone || '')}, ${sqlStr(c.company || '')}, ${sqlStr(c.service || '')}, ${sqlStr(c.budget || '')}, ${sqlStr(c.message || '')}, ${sqlTs(c.createdAt)});`
    );
  }
  const careersSub = store.submissions && Array.isArray(store.submissions.careers) ? store.submissions.careers : [];
  for (const c of careersSub) {
    lines.push(
      `INSERT INTO career_applications (name, email, phone, role, portfolio, resume, onsite, linkedin, message, created_at) VALUES (${sqlStr(c.name || '')}, ${sqlStr(c.email || '')}, ${sqlStr(c.phone || '')}, ${sqlStr(c.role || '')}, ${sqlStr(c.portfolio || '')}, ${sqlStr(c.resume || '')}, ${sqlStr(c.onsite || '')}, ${sqlStr(c.linkedin || '')}, ${sqlStr(c.message || '')}, ${sqlTs(c.createdAt)});`
    );
  }

  lines.push('');
  lines.push('SET FOREIGN_KEY_CHECKS = 1;');
  lines.push('');

  fs.writeFileSync(OUT_PATH, lines.join('\n'), 'utf8');
  console.log(`Generated ${OUT_PATH} (${(Buffer.byteLength(lines.join('\n')) / 1024).toFixed(1)} KB)`);
}

main();
