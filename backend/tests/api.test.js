const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-secret-do-not-use-in-prod';

const app = require('../src/app');
const { evaluateIrrigationDecision } = require('../src/services/agronomyService');
const { analyzeLeafImage } = require('../src/services/diseaseAiService');
const { generateAdvisory } = require('../src/services/advisoryService');

test('GET /api/health returns service status and honest DB state', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.service, 'AgriSense-AI Backend API');
  assert.equal(typeof res.body.database.connected, 'boolean');
  if (!process.env.MONGODB_URI) {
    assert.equal(res.body.database.connected, false);
  }
});

test('Unknown routes return structured 404 JSON', async () => {
  const res = await request(app).get('/api/does-not-exist');
  assert.equal(res.status, 404);
  assert.equal(res.body.success, false);
  assert.match(res.body.message, /Route not found/);
});

test('Protected routes reject unauthenticated requests with 401', async () => {
  const endpoints = [
    '/api/farms',
    '/api/fields',
    '/api/sensors',
    '/api/readings',
    '/api/dashboard',
    '/api/crops',
    '/api/irrigation',
    '/api/water',
    '/api/notifications',
    '/api/reports/summary',
  ];

  for (const path of endpoints) {
    const res = await request(app).get(path);
    assert.equal(res.status, 401, `Expected 401 for ${path}, got ${res.status}`);
    assert.equal(res.body.success, false);
  }
});

test('Auth validation rejects invalid register and login payloads with 400', async () => {
  const regRes = await request(app)
    .post('/api/auth/register')
    .send({ farmerName: '', email: 'not-an-email', password: '123' });
  assert.equal(regRes.status, 400);
  assert.equal(regRes.body.success, false);
  assert.ok(Array.isArray(regRes.body.errors));

  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email: 'bad', password: '' });
  assert.equal(loginRes.status, 400);
  assert.equal(loginRes.body.success, false);
});

test('Register returns honest 503 when MONGODB_URI is not configured', async () => {
  if (process.env.MONGODB_URI) return;
  const res = await request(app).post('/api/auth/register').send({
    farmerName: 'Test Farmer',
    email: 'farmer@example.com',
    password: 'password123',
  });
  assert.equal(res.status, 503);
  assert.equal(res.body.success, false);
  assert.match(res.body.message, /Database is not connected/);
});

test('POST /api/simulator/what-if calculates outcomes and validates bounds', async () => {
  const okRes = await request(app).post('/api/simulator/what-if').send({
    moisture: 35,
    temperature: 30,
    humidity: 55,
    durationMin: 20,
  });
  assert.equal(okRes.status, 200);
  assert.equal(okRes.body.success, true);
  assert.equal(okRes.body.data.isSimulation, true);
  assert.equal(okRes.body.data.outcomes.recommendedAction, 'Irrigate');
  assert.equal(okRes.body.data.outcomes.estimatedWaterL, 200);

  const badRes = await request(app).post('/api/simulator/what-if').send({
    moisture: 150,
    temperature: 30,
    humidity: 55,
    durationMin: 20,
  });
  assert.equal(badRes.status, 400);
});

test('POST /api/recommendations returns rule-based demo crop matches and validates pH', async () => {
  const okRes = await request(app).post('/api/recommendations').send({
    soilType: 'Loam',
    ph: 6.5,
    moisture: 60,
    temperature: 28,
    humidity: 70,
    sunlightHours: 7,
  });
  assert.equal(okRes.status, 200);
  assert.equal(okRes.body.data.isRuleBasedDemo, true);
  assert.ok(okRes.body.data.recommendations.length >= 3);
  assert.equal(okRes.body.data.recommendations[0].cropName, 'Tomato (Hybrid)');

  const badRes = await request(app).post('/api/recommendations').send({
    soilType: 'Loam',
    ph: 20,
    moisture: 60,
    temperature: 28,
    humidity: 70,
    sunlightHours: 7,
  });
  assert.equal(badRes.status, 400);
});

test('Irrigation decision logic evaluates Irrigate, Hold, and Delay accurately', () => {
  const dry = evaluateIrrigationDecision({ moisture: 28, temperature: 31, humidity: 55 });
  assert.equal(dry.action, 'Irrigate');
  assert.ok(dry.durationMin > 0);
  assert.equal(dry.isSimulated, true);

  const ok = evaluateIrrigationDecision({ moisture: 55, temperature: 27, humidity: 70 });
  assert.equal(ok.action, 'Hold');
  assert.equal(ok.durationMin, 0);

  const wet = evaluateIrrigationDecision({ moisture: 78, temperature: 25, humidity: 80 });
  assert.equal(wet.action, 'Delay');
  assert.equal(wet.durationMin, 0);
});

test('Disease AI service does not fabricate confidence when external model is unconfigured', async () => {
  const prev = process.env.DISEASE_AI_SERVICE_URL;
  delete process.env.DISEASE_AI_SERVICE_URL;
  const result = await analyzeLeafImage({ filePath: 'uploads/sample.jpg', originalName: 'sample.jpg', cropName: 'Tomato' });
  assert.equal(result.modelConfigured, false);
  assert.equal(result.isDemoResult, true);
  assert.equal(result.confidence, null);
  if (prev) process.env.DISEASE_AI_SERVICE_URL = prev;
});

test('Advisory service supports English, Tamil, and Hindi templates', () => {
  for (const lang of ['en', 'ta', 'hi']) {
    const adv = generateAdvisory({ language: lang, category: 'irrigation', crop: 'Tomato', moisture: 38 });
    assert.equal(adv.language, lang);
    assert.equal(adv.isTemplateResponse, true);
    assert.ok(adv.message.length > 10);
  }
});
