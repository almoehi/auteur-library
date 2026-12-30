/**
 * WorkflowAgent E2E — h3_image_compose_nsfw (MiniMax H3 Image, ref2i: a NEW image from up to nine references)
 *
 * Three 2048x1152 renders on ONE provisioned h100 endpoint (ComfyUI >= 0.46: the harness must run with COMFY_VERSION=0.46.0),
 * submitted together (E2E_ONLY=A, or A,B, runs just those), seed 4242, neutral prompts:
 *   A. text-to-image: no reference picture (all nine optional inputs pruned)          -> out_t2i.png
 *   B. edit / compose: reference_image_1 = a location, reference_image_2 = a subject   -> out_two_refs.png
 *   C. gap:           reference_image_1 + reference_image_3 (port 2 absent: the pictures renumber) -> out_gap.png
 * Plus manifest checks (nine optional labelled inputs, prompt / width / height / steps / seed params, lora_1..4, image output).
 * For each render: phase succeeded, output returned and PNG, exactly 2048x1152. Outputs are saved next to this script.
 *
 * No bundle assets: the workflow is loaded with loadFromContent (workflow.json + workflow.yaml from disk).
 * The fixtures are the SFW fixtures of flux2_reference_compose (location) and flux2_image_edit (subject), not duplicated here.
 *
 * Cost: REAL GPU + S3. The first run downloads the H3 Image weights (hence the 90 min provision timeout). Teardown runs in
 * `finally`; still verify no orphaned provider resources afterwards (root CLAUDE.md "cloud resources"). Needs S3_BUCKET /
 * AWS_ACCESS_KEY / AWS_SECRET_KEY (+ AWS_REGION); COMPUTE_BACKEND defaults to modal.
 *
 * Run inside the harness container (fat image; `/tmp/deploy-app.env` holds the deployed golem env name):
 *   docker exec -it harness bash -c 'cd /golem-app && golem -E "$(cat /tmp/deploy-app.env)" \
 *     repl --script-file /work/workflows/h3_image_compose_nsfw/e2e-test.ts --yes'
 * (the container's /work/workflows is the monorepo's folder; a library branch's bundle is `docker cp`'d to
 * /tmp/h3work/workflows/<bundle> and run with WORK_DIR=/tmp/h3work, its fixtures next to it - see the spike notes).
 *
 * Dev-tree fallback (local golem server; fork golem binary):
 *   cd video-harness && source .env && export WORK_DIR="$(cd .. && pwd)" && \
 *     golem -L repl --script-file ../workflows/h3_image_compose_nsfw/e2e-test.ts --yes
 */

// ── CONFIG ────────────────────────────────────────────────────────────────────
const WF_NAME              = "h3_image_compose_nsfw";
const GPU_TYPE             = "h100";
const TIMEOUT_SEC          = 3600;
const PROVISION_TIMEOUT_MS = 5400000;          // 90 min — first-run model download
const RENDER_TIMEOUT_MS    = 1800000;          // 30 min per render (cold start loads ~40 GB of weights)
const RENDER_POLL_MS       = 20_000;

const COMPUTE_BACKEND = process.env.COMPUTE_BACKEND ?? 'modal';
const S3_BUCKET       = process.env.S3_BUCKET       ?? '';
const AWS_REGION      = process.env.AWS_REGION      ?? 'us-east-1';
const AWS_ACCESS_KEY  = process.env.AWS_ACCESS_KEY  ?? '';
const AWS_SECRET_KEY  = process.env.AWS_SECRET_KEY  ?? '';

const missing = [
  ['S3_BUCKET',      S3_BUCKET],
  ['AWS_ACCESS_KEY', AWS_ACCESS_KEY],
  ['AWS_SECRET_KEY', AWS_SECRET_KEY],
].filter(([, v]) => !v).map(([k]) => k);
if (missing.length) throw new Error(`Missing required env vars: ${missing.join(', ')}`);

// ── golem-ts-bridge //v1 double-slash workaround ──────────────────────────────
// The bridge concatenates `${baseUrl}/v1/...` verbatim while the CLI's server URL ends in "/".
const _origFetch = globalThis.fetch;
(globalThis as any).fetch = (input: any, init?: any) => {
  if (typeof input === 'string') input = input.replace(/([^:])\/\/v1\//, '$1/v1/');
  return _origFetch(input, init);
};

// ── Paths, expected sizes ─────────────────────────────────────────────────────
const _path   = require('node:path')   as typeof import('node:path');
const _crypto = require('node:crypto') as typeof import('node:crypto');
const _https  = require('node:https')  as typeof import('node:https');
const _nodeFs = require('node:fs')     as typeof import('node:fs');

const WORK_DIR    = process.env.WORK_DIR ?? '/work';
const FIXTURE_DIR = _path.join(WORK_DIR, 'workflows', WF_NAME);   // bundle files + saved outputs

const WIDTH  = 2048;
const HEIGHT = 1152;
const SEED   = 4242;

interface FixtureFile { bundle: string; file: string }
const LOCATION_FIXTURE: FixtureFile = { bundle: 'flux2_reference_compose', file: 'fixture_location_bedroom.png' };  // an empty bedroom
const SUBJECT_FIXTURE:  FixtureFile = { bundle: 'flux2_image_edit',        file: 'subject_image.png' };             // a clothed subject

const T2I_PROMPT =
  'The target image is a wide photograph of an empty modern kitchen taken from a camera at eye height: a long wooden island in the ' +
  'centre, white cabinets along the back wall, a window on the left letting in soft morning light, a potted plant on the island. ' +
  'No people appear. The image contains no text.';
const EDIT_PROMPT =
  'The room in <Picture 1> is <Subject 1>. The person in <Picture 2> is <Subject 2>. The target image is a wide photograph of <Subject 1> ' +
  'from a slightly higher camera viewpoint, with <Subject 2> standing near the window in a relaxed pose, looking toward the camera. ' +
  '<Subject 1> is fully preserved: walls, furniture and light. <Subject 2> keeps identity, hair and clothing; pose and expression change. ' +
  'No other people appear. The image contains no text.';

interface Scenario {
  label: string;
  /** reference port -> fixture; ports not listed are omitted (optional input pruned) */
  refs: Record<string, FixtureFile>;
  prompt: string;
  outFile: string;
}
const ALL_SCENARIOS: Scenario[] = [
  { label: 'A text-to-image', refs: {}, prompt: T2I_PROMPT, outFile: 'out_t2i.png' },
  { label: 'B two refs', refs: { reference_image_1: LOCATION_FIXTURE, reference_image_2: SUBJECT_FIXTURE }, prompt: EDIT_PROMPT, outFile: 'out_two_refs.png' },
  { label: 'C gap', refs: { reference_image_1: LOCATION_FIXTURE, reference_image_3: SUBJECT_FIXTURE }, prompt: EDIT_PROMPT, outFile: 'out_gap.png' },
];

const ONLY = process.env.E2E_ONLY ?? '';
const SCENARIOS = ALL_SCENARIOS.filter(sc => !ONLY || ONLY.split(',').includes(sc.label[0]));

const COMPUTE = { backend: COMPUTE_BACKEND, gpuType: GPU_TYPE, timeoutSec: TIMEOUT_SEC, maxAttempts: 2 };
const RENDER_PROFILE = { tier: 'standard', profile: { compute: COMPUTE } };

// ── S3 fixture helper (SigV4; uploads once to a stable prefix, returns a presigned GET URL) ──
function _hmac(k: Buffer | string, d: string): Buffer {
  return _crypto.createHmac('sha256', k).update(d).digest();
}
function _sigKey(day: string): Buffer {
  return _hmac(_hmac(_hmac(_hmac(`AWS4${AWS_SECRET_KEY}`, day), AWS_REGION), 's3'), 'aws4_request');
}
function _amzDate(): string {
  return new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
}
const S3_HOST = `${S3_BUCKET}.s3.${AWS_REGION}.amazonaws.com`;

function _s3PresignGet(key: string, expiresIn = 14400): string {
  const ts = _amzDate();
  const day = ts.slice(0, 8);
  const scope = `${day}/${AWS_REGION}/s3/aws4_request`;
  const canonQuery = [
    `X-Amz-Algorithm=AWS4-HMAC-SHA256`,
    `X-Amz-Credential=${encodeURIComponent(`${AWS_ACCESS_KEY}/${scope}`)}`,
    `X-Amz-Date=${ts}`,
    `X-Amz-Expires=${expiresIn}`,
    `X-Amz-SignedHeaders=host`,
  ].join('&');
  const canonReq = ['GET', '/' + key, canonQuery, `host:${S3_HOST}\n`, 'host', 'UNSIGNED-PAYLOAD'].join('\n');
  const sts = ['AWS4-HMAC-SHA256', ts, scope, _crypto.createHash('sha256').update(canonReq).digest('hex')].join('\n');
  const sig = _crypto.createHmac('sha256', _sigKey(day)).update(sts).digest('hex');
  return `https://${S3_HOST}/${key}?${canonQuery}&X-Amz-Signature=${sig}`;
}

function _s3Headers(method: string, key: string, body: Buffer, contentType?: string): Record<string, string> {
  const ts = _amzDate();
  const day = ts.slice(0, 8);
  const hash = _crypto.createHash('sha256').update(body).digest('hex');
  const pairs: [string, string][] = [['host', S3_HOST], ['x-amz-content-sha256', hash], ['x-amz-date', ts]];
  if (contentType) pairs.push(['content-type', contentType]);
  pairs.sort((a, b) => a[0].localeCompare(b[0]));
  const signedHdrs = pairs.map(([k]) => k).join(';');
  const canonHdrs  = pairs.map(([k, v]) => `${k}:${v}`).join('\n') + '\n';
  const canonReq   = [method, '/' + key, '', canonHdrs, signedHdrs, hash].join('\n');
  const scope      = `${day}/${AWS_REGION}/s3/aws4_request`;
  const sts = ['AWS4-HMAC-SHA256', ts, scope, _crypto.createHash('sha256').update(canonReq).digest('hex')].join('\n');
  const sig = _crypto.createHmac('sha256', _sigKey(day)).update(sts).digest('hex');
  return {
    ...Object.fromEntries(pairs),
    authorization: `AWS4-HMAC-SHA256 Credential=${AWS_ACCESS_KEY}/${scope}, SignedHeaders=${signedHdrs}, Signature=${sig}`,
  };
}

function _s3Req(method: string, key: string, body: Buffer, contentType?: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const hdrs: Record<string, string | number> = _s3Headers(method, key, body, contentType);
    if (body.length) hdrs['content-length'] = body.length;
    const req = _https.request({ hostname: S3_HOST, path: '/' + key, method, headers: hdrs },
      (res: any) => { res.resume(); res.on('end', () => resolve(res.statusCode ?? 0)); });
    req.on('error', reject);
    if (body.length) req.write(body);
    req.end();
  });
}

async function ensureFixture(s3Key: string, localPath: string): Promise<string> {
  if ((await _s3Req('HEAD', s3Key, Buffer.alloc(0))) !== 200) {
    const data = _nodeFs.readFileSync(localPath) as Buffer;
    const status = await _s3Req('PUT', s3Key, data, 'image/png');
    if (status !== 200) throw new Error(`S3 PUT failed for ${s3Key}: HTTP ${status}`);
    console.log(`  [upload] ${s3Key} (${data.length} bytes)`);
  } else {
    console.log(`  [skip]   ${s3Key}`);
  }
  return _s3PresignGet(s3Key);
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const failures: string[] = [];

function check(name: string, cond: boolean, detail: string): void {
  console.log(`  ${cond ? '✓' : '✗'} ${name} — ${detail}`);
  if (!cond) failures.push(`${name}: ${detail}`);
}
function sleep(ms: number): Promise<void> {
  return new Promise(r => setTimeout(r, ms));
}
function _isPng(b: Uint8Array): boolean {
  return b.length >= 4 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47;
}
interface PngSize { width: number; height: number }
/** Pixel size from the PNG IHDR chunk (big-endian width/height at byte 16 / 20). */
function _pngSize(b: Uint8Array): PngSize {
  const u32 = (o: number) => ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
  return { width: u32(16), height: u32(20) };
}

interface RenderSucceeded { ok: true; result: any }
interface RenderFailed { ok: false; error: string }
type RenderOutcome = RenderSucceeded | RenderFailed;

/** Polls one render to a terminal phase; never throws (a failed render must not abort the other). */
async function pollUntilDone(agent: WorkflowAgent, label: string, renderId: string): Promise<RenderOutcome> {
  const deadline = Date.now() + RENDER_TIMEOUT_MS;
  let lastPhase = '';
  while (Date.now() < deadline) {
    const result = JSON.parse((await agent.runStatus(renderId)) ?? 'null');
    if (!result) return { ok: false, error: `runStatus returned null for "${renderId}"` };
    if (result.phase !== lastPhase) {
      console.log(`    [${label}] phase=${result.phase}  attempts=${result.attempts ?? 0}`);
      lastPhase = result.phase;
    }
    if (result.phase === 'succeeded') return { ok: true, result };
    if (result.phase === 'failed') {
      const f = result.failure ?? {};
      return { ok: false, error: `kind=${f.kind ?? '?'} — ${f.message ?? '(no message)'}` };
    }
    await sleep(RENDER_POLL_MS);
  }
  return { ok: false, error: `timed out after ${RENDER_TIMEOUT_MS / 1000}s` };
}

/** Checks the single image output: present, downloadable, PNG, exactly WIDTHxHEIGHT. Returns its bytes. */
async function verifyComposedImage(label: string, result: any): Promise<Uint8Array | null> {
  const out = (result.outputs ?? []).find((o: any) =>
    (o.filename ?? '').replace(/\.[^./]+$/, '') === 'image') ?? (result.outputs ?? [])[0];
  check(`${label}: image returned`, !!out && (result.outputs?.length ?? 0) === 1, `${result.outputs?.length ?? 0} output(s)`);
  if (!out) return null;
  const r = await fetch(out.url);
  check(`${label}: image accessible`, r.ok, `HTTP ${r.status}`);
  const raw = new Uint8Array(await r.arrayBuffer());
  check(`${label}: image is PNG`, _isPng(raw), `${raw.length} bytes`);
  if (!_isPng(raw)) return null;
  const s = _pngSize(raw);
  check(`${label}: image is ${WIDTH}x${HEIGHT}`, s.width === WIDTH && s.height === HEIGHT, `${s.width}x${s.height}`);
  return raw;
}

// ── Agent ─────────────────────────────────────────────────────────────────────
const agent = await WorkflowAgent.get(WF_NAME, `e2e-${WF_NAME}-${Date.now()}`);

async function teardownAll(): Promise<void> {
  console.log('\n── Teardown ─────────────────────────────────────────────────────');
  try {
    await agent.teardown();
    console.log('  ✓ teardown() completed');
    const st = JSON.parse(await agent.backendStatus());
    check('status after teardown is not provisioned', st.status !== 'provisioned', st.status);
  } catch (err) {
    console.log(`  ✗ teardown() threw: ${err}`);
    failures.push(`teardown: ${err}`);
  }
}

// ── Test execution ────────────────────────────────────────────────────────────
try {
  console.log(`=== WorkflowAgent E2E — ${WF_NAME} ===\n`);

  // 1. Load workflow + manifest checks ─────────────────────────────────────────
  console.log('── 1. Load workflow from bundle ─────────────────────────────');
  const workflowJson = _nodeFs.readFileSync(_path.join(FIXTURE_DIR, 'workflow.json'), 'utf8') as string;
  const workflowYaml = _nodeFs.readFileSync(_path.join(FIXTURE_DIR, 'workflow.yaml'), 'utf8') as string;
  const manifest = JSON.parse(await agent.loadFromContent(WF_NAME, workflowJson, workflowYaml));
  if (manifest.error) throw new Error(`loadFromContent failed: ${manifest.error}`);
  check('manifest id matches', manifest.id === WF_NAME, manifest.id ?? '(null)');
  check('workflow_type is ref2i', (manifest.workflowType ?? manifest.workflow_type) === 'ref2i', String(manifest.workflowType ?? manifest.workflow_type));
  check('model_family is minimaxh3', (manifest.modelFamily ?? manifest.model_family) === 'minimaxh3', String(manifest.modelFamily ?? manifest.model_family));

  const inputByName = (n: string): any => manifest.inputs?.find((i: any) => i.name === n);
  for (let k = 1; k <= 9; k++) {
    const inp = inputByName(`reference_image_${k}`);
    check(`reference_image_${k} is an optional image input labelled "Picture ${k}"`, inp?.kind === 'image' && inp?.required === false && inp?.label === `Picture ${k}`, JSON.stringify(inp));
  }

  // LoRA ports: tolerate whichever manifest section carries them (loras / inputs / params).
  const portNames = new Set<string>(
    [...(manifest.loras ?? []), ...(manifest.loraPorts ?? []), ...(manifest.lora_ports ?? []), ...(manifest.inputs ?? []), ...(manifest.params ?? [])]
      .map((p: any) => p.name));
  for (const n of ['lora_1', 'lora_2', 'lora_3', 'lora_4']) check(`lora port ${n} declared`, portNames.has(n), [...portNames].join(','));

  const paramByName = (n: string): any => manifest.params?.find((p: any) => p.name === n);
  check('prompt_positive is a required string', paramByName('prompt_positive')?.kind === 'string' && paramByName('prompt_positive')?.required === true, JSON.stringify(paramByName('prompt_positive')));
  check('seed is a numeric seed param', paramByName('seed')?.seed === true && paramByName('seed')?.kind === 'int', JSON.stringify(paramByName('seed')));
  for (const n of ['width', 'height', 'steps', 'cfg', 'sampler']) check(`param ${n} is declared`, !!paramByName(n), JSON.stringify(paramByName(n)));

  const outputNames: string[] = (manifest.outputs ?? []).map((o: any) => o.name);
  check('declares exactly the image output', outputNames.length === 1 && outputNames[0] === 'image', JSON.stringify(outputNames));
  check('image is the primary output', manifest.outputs?.[0]?.role === 'primary', JSON.stringify(manifest.outputs?.[0]));

  // 2. Provision ───────────────────────────────────────────────────────────────
  console.log('\n── 2. Provision ' + GPU_TYPE + ' endpoint ─────────────────────');
  await agent.provision();
  const provDeadline = Date.now() + PROVISION_TIMEOUT_MS;
  let provisioned = false;
  while (Date.now() < provDeadline) {
    const st = JSON.parse(await agent.backendStatus());
    if (st.status === 'provisioned') { provisioned = true; break; }
    if (st.status === 'failed') throw new Error(`Provisioning failed: ${st.error}`);
    console.log(`  [${st.status}] dc=${st.dcIndex ?? 0}/${st.dcTotal ?? '?'}`);
    await sleep(25_000);
  }
  if (!provisioned) throw new Error(`Provision timed out after ${PROVISION_TIMEOUT_MS / 60_000} min`);
  check('provisioned', true, 'provisioned');

  // 3. Stage fixtures, submit all renders together ─────────────────────────────
  console.log('\n── 3. Stage fixtures + submit renders ───────────────────────────');
  const fixtureUrls: Record<string, string> = {};
  const stage = async (f: FixtureFile): Promise<string> =>
    (fixtureUrls[`${f.bundle}/${f.file}`] ??= await ensureFixture(
      `e2e-fixtures/${f.bundle}/${f.file}`, _path.join(WORK_DIR, 'workflows', f.bundle, f.file)));
  const renderIds: string[] = [];
  for (const sc of SCENARIOS) {
    const inputs: Record<string, string> = {};
    for (const [port, fx] of Object.entries(sc.refs)) inputs[port] = await stage(fx);
    const id: string = await agent.run(
      JSON.stringify(RENDER_PROFILE),
      JSON.stringify(inputs),
      JSON.stringify({ prompt_positive: sc.prompt, width: WIDTH, height: HEIGHT, seed: SEED }),
      undefined,      // promiseId
      undefined,      // promiseTimeoutMs
      undefined,      // loraJson
      undefined,      // notifyJson
    );
    console.log(`  [${sc.label}] renderId=${id}`);
    check(`${sc.label}: renderId non-empty`, id.length > 0, id);
    renderIds.push(id);
  }
  check('render ids differ', new Set(renderIds).size === renderIds.length, renderIds.join(' vs '));

  // 4. Poll concurrently, then verify ──────────────────────────────────────────
  console.log('\n── 4. Poll renders (concurrent) ─────────────────────────────────');
  const outcomes = await Promise.all(SCENARIOS.map((sc, i) => pollUntilDone(agent, sc.label, renderIds[i])));

  console.log('\n── 5. Verify outputs ────────────────────────────────────────────');
  for (let i = 0; i < SCENARIOS.length; i++) {
    const sc = SCENARIOS[i];
    const outcome = outcomes[i];
    check(`${sc.label}: render succeeded`, outcome.ok, outcome.ok ? 'succeeded' : outcome.error);
    if (!outcome.ok) continue;
    const bytes = await verifyComposedImage(sc.label, outcome.result);
    if (bytes) {
      const outPath = _path.join(FIXTURE_DIR, sc.outFile);
      _nodeFs.writeFileSync(outPath, bytes);
      console.log(`  [${sc.label}] saved for visual review: ${outPath}`);
    }
  }

  console.log(`\n=== ${failures.length === 0 ? 'PASS — ALL CHECKS PASSED ✓' : 'FAIL — ' + failures.length + ' CHECK(S) FAILED ✗'} ===`);
  for (const f of failures) console.log(`  ✗ ${f}`);

} finally {
  await teardownAll();
  if (failures.length > 0) throw new Error(`${failures.length} e2e check(s) failed:\n${failures.join('\n')}`);
}
