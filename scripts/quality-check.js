import { execSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

function getJsFiles(dir) {
  let results = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      results = results.concat(getJsFiles(fullPath));
    } else if (fullPath.endsWith('.js')) {
      results.push(fullPath);
    }
  }
  return results;
}

const files = [...getJsFiles('src'), ...getJsFiles('scripts')];
let hasError = false;

for (const file of files) {
  try {
    execSync(`node --check "${file}"`, { stdio: 'pipe' });
  } catch (err) {
    console.error(`[SYNTAX ERROR] ${file}:`, err.stderr.toString());
    hasError = true;
  }

  const content = readFileSync(file, 'utf-8');
  const lines = content.split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (/\s+$/.test(line)) {
      console.error(`[LINT ERROR] ${file}:${idx + 1} - Felesleges szóköz a sor végén (trailing whitespace).`);
      hasError = true;
    }
    if (line.includes('\t')) {
      console.error(`[LINT ERROR] ${file}:${idx + 1} - Tabulátor használata szóköz helyett.`);
      hasError = true;
    }
  });
}

if (hasError) {
  process.exit(1);
}

console.log(`Quality check OK (${files.length} fajl ellenorizve, 0 hiba).`);
