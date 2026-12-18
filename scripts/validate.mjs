#!/usr/bin/env node
// Checks the public Self-Portrait Creative Director package on every push and pull request (no dependencies, Node 20+).
// The package is built from the studio's private repository by scripts/build-ai-distribution.mjs.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const json = (rel) => { try { return JSON.parse(read(rel)); } catch (e) { problems.push(`${rel}: ${e.message}`); return {}; } };
const MCP_URL = 'https://hqportraits.com/mcp';

const marketplace = json('.claude-plugin/marketplace.json');
const entry = (marketplace.plugins || [])[0] || {};
const pluginDir = String(entry.source || '').replace(/^\.\//, '');
check(pluginDir && fs.existsSync(path.join(root, pluginDir)), 'marketplace source folder missing');
const claude = json(`${pluginDir}/.claude-plugin/plugin.json`);
const portable = json(`${pluginDir}/plugin.json`);
check(claude.name === entry.name && portable.name === entry.name, 'plugin names differ');
check(claude.version === portable.version && claude.version === entry.version, 'plugin versions differ');
check(json(`${pluginDir}/.mcp.json`).mcpServers?.['hq-portraits']?.url === MCP_URL, '.mcp.json does not point at the studio MCP server');
const mcp = json(`${pluginDir}/mcp.json`).mcpServers?.['hq-portraits'];
check(mcp?.url === MCP_URL && mcp?.type === 'streamable-http', 'mcp.json does not point at the studio MCP server');
for (const icon of [claude.icon, portable.extensions?.['com.openai']?.interface?.logo]) check(icon && fs.existsSync(path.join(root, pluginDir, icon)), `missing image ${icon}`);
const server = json('server.json');
check(server.remotes?.[0]?.url === MCP_URL, 'server.json remote');
check(String(server.description || '').length <= 100, 'server.json description over 100 characters');

const skillsDir = path.join(root, pluginDir, 'skills');
const skills = fs.readdirSync(skillsDir);
check(skills.length === 1, 'expected one skill');
for (const name of skills) {
  const text = fs.readFileSync(path.join(skillsDir, name, 'SKILL.md'), 'utf8');
  const front = text.match(/^---\nname: ([^\n]+)\ndescription: ([^\n]+)\n---\n/);
  check(front && front[1] === name, `${name}: frontmatter name must match the folder`);
  check(front && front[2].length <= 1024 && !/[<>]/.test(front[2]), `${name}: description`);
  for (const ref of new Set(text.match(/references\/[a-z-]+\.md/g) || [])) check(fs.existsSync(path.join(skillsDir, name, ref)), `${name}: missing ${ref}`);
  const zip = path.join(root, 'dist', `${name}.zip`);
  check(fs.existsSync(zip), `missing dist/${name}.zip`);
  if (fs.existsSync(zip)) {
    const listed = execFileSync('unzip', ['-Z1', zip], { encoding: 'utf8' }).split('\n').filter((l) => l && !l.endsWith('/')).sort();
    const onDisk = [];
    const walk = (dir, rel) => { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const r = `${rel}/${e.name}`; if (e.isDirectory()) walk(path.join(dir, e.name), r); else onDisk.push(r); } };
    walk(path.join(skillsDir, name), name);
    check(JSON.stringify(listed) === JSON.stringify(onDisk.sort()), `dist/${name}.zip does not match the skill folder`);
    for (const file of onDisk) {
      const inZip = execFileSync('unzip', ['-p', zip, file]);
      check(inZip.equals(fs.readFileSync(path.join(skillsDir, file))), `dist/${name}.zip: ${file} differs`);
    }
  }
}

const walkAll = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.name === '.git' ? [] : e.isDirectory() ? walkAll(path.join(dir, e.name)) : [path.join(dir, e.name)]));
for (const file of walkAll(root).filter((f) => /\.(md|json|mjs|yml)$/.test(f))) {
  if (file.endsWith('validate.mjs')) continue;
  check(!/hqpmcp_|sk_live_|sk_test_|service_role|SUPABASE_|BEGIN [A-Z ]*PRIVATE KEY/.test(fs.readFileSync(file, 'utf8')), `${path.relative(root, file)}: looks like a secret`);
}

if (problems.length) {
  console.error(`✖ ${problems.length} problem(s):\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`✔ ${entry.name} ${entry.version}: manifests, MCP address, skill, ZIP and secrets checked`);
