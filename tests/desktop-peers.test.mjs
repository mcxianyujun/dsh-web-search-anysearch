import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import semver from 'semver';

const { peerDependencies, devDependencies } = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
);

for (const name of ['credentials', 'launch-environment', 'settings', 'web']) {
  const id = '@deepseek-ai/dsh-' + name;
  test(id + ' accepts desktop and legacy Harness releases', () => {
    for (const version of ['0.1.2-rc.1', '0.2.1-rc.3', '0.3.0-rc.2', devDependencies[id]]) {
      assert.ok(semver.satisfies(version, peerDependencies[id]), version);
    }
    assert.equal(semver.satisfies('0.4.0', peerDependencies[id]), false);
  });
}
