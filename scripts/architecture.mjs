import ts from 'typescript';
import fs from 'node:fs';
import { posix as path } from 'node:path';
import assert from 'node:assert/strict';
import { satisfies } from 'semver';
const pkg = JSON.parse(fs.readFileSync('package.json'));
assert(satisfies(process.versions.node, pkg.engines.node));
for (const [name, range] of Object.entries({ ...pkg.dependencies, ...pkg.devDependencies })) {
  const version = JSON.parse(fs.readFileSync('node_modules/' + name + '/package.json')).version;
  assert(satisfies(version, range), name);
}
const graph = new Map();
for (const file of fs
  .globSync('src/app/**/*.ts')
  .map((f) => f.replaceAll('\\', '/'))
  .filter((f) => !f.endsWith('.spec.ts'))) {
  const text = fs.readFileSync(file, 'utf8');
  assert(!/bypassSecurityTrust|\.innerHTML\s*=|\b(?:localStorage|indexedDB)\b/.test(text), file);
  const deps = [];
  const layer = file.split('/')[2];
  const allowed = {
    core: ['core', 'generated'],
    shared: ['shared', 'core', 'generated'],
    layout: ['layout', 'shared', 'core'],
    features: ['features', 'shared', 'core', 'generated'],
    generated: ['generated'],
  };
  function visit(node) {
    if (
      ts.isStringLiteral(node) &&
      (ts.isImportDeclaration(node.parent) ||
        ts.isExportDeclaration(node.parent) ||
        (ts.isCallExpression(node.parent) &&
          node.parent.expression.kind === ts.SyntaxKind.ImportKeyword))
    ) {
      const name = node.text;
      if (name.startsWith('.')) {
        const dep = path.join(path.dirname(file), name) + '.ts';
        const parts = dep.split('/');
        assert(
          !Object.hasOwn(allowed, layer) || allowed[layer].includes(parts[2]),
          file + ' -> ' + dep,
        );
        if (layer === 'features' && parts[2] === 'features')
          assert.equal(parts[3], file.split('/')[3], file);
        deps.push(dep);
      } else assert(!name.startsWith('src/'));
    }
    ts.forEachChild(node, visit);
  }
  visit(ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true));
  graph.set(file, deps);
}
function check(file, stack = []) {
  assert(!stack.includes(file), 'Cycle ' + [...stack, file].join(' -> '));
  for (const dep of graph.get(file) ?? []) check(dep, [...stack, file]);
}
for (const file of graph.keys()) check(file);
