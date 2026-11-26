import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium, type Page } from 'playwright';

const root = 'https://ekal-english.haikals1230.workers.dev';
const options = { skip: process.env.RUN_CLOUD_BROWSER_TESTS !== '1', timeout: 180_000 };
const storageKey = 'ekal-english-progress-v1';

async function navigate(page: Page, label: string) {
  await page.getByRole('button', { name: 'Buka menu', exact: true }).click();
  await page.getByRole('button', { name: label, exact: true }).click();
}
async function login(page: Page) {
  await page.goto(root);
  await navigate(page, 'Pengaturan');
  await page.getByLabel('Kunci akses online (bukan password Cloudflare)').fill(readFileSync('.cloud-access-key', 'utf8').trim());
  await page.getByRole('button', { name: 'Hubungkan', exact: true }).click();
  await page.getByText('Terhubung', { exact: true }).waitFor();
  assert.equal(await page.getByLabel('Kunci akses online (bukan password Cloudflare)').inputValue(), '');
}

test('mobile cloud login, synthetic microphone, AI conversation and persistent progress', options, async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const forbidden: string[] = [];
  page.on('request', (request) => {
    if (['localhost', '127.0.0.1'].includes(new URL(request.url()).hostname)) forbidden.push(request.url());
  });
  try {
    await page.goto(root);
    await navigate(page, 'Pengaturan');
    const input = page.getByLabel('Kunci akses online (bukan password Cloudflare)');
    await input.fill('incorrect-key-long-enough-to-submit-123');
    await page.getByRole('button', { name: 'Hubungkan', exact: true }).click();
    await page.getByText(/Kunci akses salah/).waitFor();
    await login(page);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    assert.equal(overflow, false, 'Mobile layout must not scroll horizontally');
    const audio = await fetch(root + '/api/voice', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Local-Key': readFileSync('.cloud-access-key', 'utf8').trim() },
      body: JSON.stringify({ text: 'I enjoy learning English because it helps me communicate with people from different countries.' }),
    });
    assert.equal(audio.status, 200);
    const bytes = Array.from(new Uint8Array(await audio.arrayBuffer()));
    await navigate(page, 'Speaking Studio AI');
    await page.getByLabel('Bacakan balasan Ava secara otomatis').uncheck();
    const duration = await page.evaluate(async (sample) => {
      const audioContext = new AudioContext();
      const decoded = await audioContext.decodeAudioData(new Uint8Array(sample).buffer);
      const destination = audioContext.createMediaStreamDestination();
      navigator.mediaDevices.getUserMedia = async () => {
        await audioContext.resume();
        const source = audioContext.createBufferSource();
        source.buffer = decoded;
        source.connect(destination);
        source.start();
        return destination.stream;
      };
      return decoded.duration;
    }, bytes);
    await page.getByRole('button', { name: 'Rekam jawaban', exact: true }).click();
    await page.waitForTimeout(Math.ceil(duration * 1000) + 700);
    await page.getByRole('button', { name: 'Selesai merekam', exact: true }).click();
    await page.waitForFunction(() => /learning English/i.test((document.querySelector('#answer') as HTMLTextAreaElement).value), undefined, { timeout: 60_000 });
    assert.match(await page.locator('#answer').inputValue(), /different countries/i);
    await page.getByRole('button', { name: 'Kirim', exact: true }).click();
    await page.getByText('Catatan dari Ava', { exact: true }).waitFor({ timeout: 90_000 });
    const reply = page.locator('.chat-message.assistant').last();
    assert.match(await reply.innerText(), /\?/);
    await reply.getByRole('button', { name: 'Dengarkan', exact: true }).click();
    await page.getByRole('button', { name: 'Ava sedang berbicara. Hentikan', exact: true }).waitFor({ timeout: 30_000 });
    await page.getByRole('button', { name: 'Ava sedang berbicara. Hentikan', exact: true }).click();
    await page.reload();
    const progress = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}'), storageKey);
    assert.equal(progress.activities.length, 1);
    assert.equal(progress.activities[0].skill, 'speaking');
    assert.deepEqual(forbidden, [], 'Cloud UI must never contact the laptop');
  } finally { await context.close(); await browser.close(); }
});

test('mobile cloud reading, writing feedback, visa references and progress survive reload', options, async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  try {
    await login(page);
    await navigate(page, 'Latihan IELTS');
    await page.getByRole('tab', { name: 'Reading', exact: true }).click();
    await page.locator('.exercise-card').first().click();
    const questions = page.locator('fieldset.question');
    for (let index = 0; index < await questions.count(); index++) await questions.nth(index).getByRole('radio').first().check();
    await page.getByRole('button', { name: 'Periksa jawabanku', exact: true }).click();
    await page.locator('.quiz-result').waitFor();
    assert.equal(await page.locator('.answer-explanation').count(), 4);
    await page.getByRole('tab', { name: 'Writing', exact: true }).click();
    await page.getByLabel('Jawaban writing').fill('The number of people using buses increased steadily. In contrast, car use fell during the same period. Overall, public transport became more popular because it was cheaper and more convenient.');
    await page.getByRole('button', { name: 'Minta feedback dari Ava', exact: true }).click();
    await page.getByText('Task review', { exact: true }).waitFor({ timeout: 90_000 });
    await navigate(page, 'Panduan Visa');
    const sources = await page.locator('.source-list a').evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).href));
    assert.ok(sources.some((source) => source.startsWith('https://immi.homeaffairs.gov.au/')));
    await page.reload();
    const progress = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}'), storageKey);
    assert.deepEqual(progress.activities.map((activity: { skill: string }) => activity.skill).sort(), ['reading', 'writing']);
  } finally { await context.close(); await browser.close(); }
});
