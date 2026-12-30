import fs from 'node:fs';
import path from 'node:path';

/**
 * Dependency license guard.
 * Blocks strong copyleft (GPL/AGPL) and non-commercial (CC-BY-NC) packages
 * from entering the static bundle or dependencies without explicit review.
 */

const NODE_MODULES_DIR = path.resolve(process.cwd(), 'node_modules');
const BLOCKED_LICENSE_PATTERNS = [
  /\bAGPL\b/i,
  /\bGPL(?:-[0-9.]+)?\b/i,
  /\bCC-BY-NC\b/i,
  /\bSSPL\b/i,
];

// Exceptions for explicitly dual-licensed packages where MIT/Apache-2.0 is chosen
const ALLOWED_DUAL_LICENSE_EXCEPTIONS = new Set([
  'jszip', // MIT OR GPL-3.0-or-later (we prefer fflate anyway)
]);

const findings = [];
const scannedCount = { value: 0 };

function extractLicenseString(pkg) {
  if (typeof pkg.license === 'string') return pkg.license;
  if (pkg.license && typeof pkg.license.type === 'string') return pkg.license.type;
  if (Array.isArray(pkg.licenses)) {
    return pkg.licenses.map((entry) => entry.type || entry).join(' OR ');
  }
  return 'UNKNOWN';
}

function isPermissiveAlternativePresent(licenseText) {
  return /\b(?:MIT|Apache-2\.0|BSD|ISC)\b/i.test(licenseText) && /\bOR\b/i.test(licenseText);
}

function scanDirectory(dirPath) {
  if (!fs.existsSync(dirPath)) return;

  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    if (entry.name === '.bin' || entry.name === '.vite') continue;

    const fullPath = path.join(dirPath, entry.name);
    if (entry.name.startsWith('@')) {
      scanDirectory(fullPath);
      continue;
    }

    const pkgPath = path.join(fullPath, 'package.json');
    if (fs.existsSync(pkgPath)) {
      scannedCount.value += 1;
      try {
        const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
        const licenseText = extractLicenseString(pkg);
        const pkgName = pkg.name || entry.name;

        const hasBlockedPattern = BLOCKED_LICENSE_PATTERNS.some((pattern) =>
          pattern.test(licenseText),
        );

        if (
          hasBlockedPattern &&
          !ALLOWED_DUAL_LICENSE_EXCEPTIONS.has(pkgName) &&
          !isPermissiveAlternativePresent(licenseText)
        ) {
          findings.push({ name: pkgName, version: pkg.version, license: licenseText, path: pkgPath });
        }
      } catch (err) {
        console.warn(`Warning: Failed to parse ${pkgPath}:`, err.message);
      }
    }

    const nestedModules = path.join(fullPath, 'node_modules');
    if (fs.existsSync(nestedModules)) {
      scanDirectory(nestedModules);
    }
  }
}

if (!fs.existsSync(NODE_MODULES_DIR)) {
  console.error('node_modules not found. Run npm install first.');
  process.exit(1);
}

scanDirectory(NODE_MODULES_DIR);

if (findings.length > 0) {
  console.error(`\nLicense audit FAILED (${findings.length} blocked package(s) across ${scannedCount.value} scanned):`);
  for (const item of findings) {
    console.error(` - ${item.name}@${item.version} [${item.license}] (${item.path})`);
  }
  process.exit(1);
}

console.log(`License audit PASSED: ${scannedCount.value} installed packages checked; zero blocked GPL/AGPL/CC-BY-NC packages found.`);
