// The release line in src/consts.ts, held to the pipeline repository's tags
// (W-15, W-21). RELEASE_TAG is what the site announces as the current
// release, so on the way into main it has to exist there. On staging the
// next release's text may wait for its tag, so a missing one is only said.
// No answer from GitHub is never read as a missing tag: it fails either way.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { PIPELINE_REF } from './pipeline-ref.mjs';

const m = readFileSync('src/consts.ts', 'utf8').match(/^export const RELEASE_TAG = '(v\d+\.\d+\.\d+)';$/m);
if (!m) throw new Error('src/consts.ts does not state RELEASE_TAG as vN.N.N');
const tag = m[1];

const tags = execFileSync('git', ['ls-remote', '--tags', 'https://github.com/metricminellc/metricmine.git'], { encoding: 'utf8' });
if (!tags.includes('refs/tags/v')) throw new Error('GitHub listed no release tag at all');
const there = tags.split('\n').some((line) => line.endsWith(`\trefs/tags/${tag}`));

if (there) {
  console.log(`release: clean, ${tag} is tagged`);
} else if (PIPELINE_REF === 'staging') {
  const note = `${tag} is not tagged yet. This text can wait on staging, and a release to main will fail until the tag is there.`;
  if (process.env.GITHUB_ACTIONS) console.log(`::notice title=Release line::${note}`);
  console.log(`release: waiting, ${note}`);
} else {
  console.log(`release: ${tag} is not tagged in metricmine  <-- NOT RELEASED`);
  process.exit(1);
}
