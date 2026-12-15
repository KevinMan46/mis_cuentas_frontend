import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import openapiTS, { astToString } from 'openapi-typescript';
const file = 'contracts/ledger.json',
  out = 'src/app/generated/api.ts';
function validate(schema) {
  if (!schema?.openapi?.startsWith('3.') || !schema.paths) throw Error('OpenAPI 3 requerido');
  JSON.stringify(schema, (key, value) => {
    if (
      ['$ref', '$dynamicRef', 'operationRef'].includes(key) &&
      (typeof value !== 'string' || !value.startsWith('#/'))
    )
      throw Error('Solo referencias locales');
    return value;
  });
  return openapiTS(schema);
}
if (!existsSync(file) && !process.argv.includes('--fetch')) {
  if (existsSync(out) || existsSync('src/app/features/ledger')) throw Error('Falta el snapshot');
  process.exit(0);
}
if (process.argv.includes('--fetch')) {
  const url = new URL(process.env.CONTRACT_URL);
  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !JSON.parse(readFileSync('contracts/allowed.json')).includes(url.href)
  )
    throw Error('Origen no aprobado');
  const r = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw Error('Contrato no disponible');
  const raw = await r.text();
  const data = JSON.parse(raw);
  await validate(data);
  writeFileSync(file, raw + '\n');
}
const schema = JSON.parse(readFileSync(file));
const source = astToString(await validate(schema));
mkdirSync('src/app/generated', { recursive: true });
if (process.argv.includes('--check')) {
  if (readFileSync(out, 'utf8').replaceAll('\r\n', '\n') !== source)
    throw Error('Regenerar contrato y revisar compatibilidad');
} else writeFileSync(out, source);
