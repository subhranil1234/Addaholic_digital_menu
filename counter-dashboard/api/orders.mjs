// Serverless Orders API with CORS, Supabase REST, and local dev shared store.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const VALID_STATUSES = new Set(['new', 'preparing', 'ready', 'served']);
const DEV_STORE_FILE = path.join(os.tmpdir(), 'addaholic-counter-orders-dev.json');

function getIstDateString() {
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 10);
}

function getMemoryStore() {
  if (!globalThis.__addaholicOrderStore) {
    globalThis.__addaholicOrderStore = {
      orders: [],
      lastDate: getIstDateString(),
      seq: 0,
    };
  }
  return globalThis.__addaholicOrderStore;
}

async function readLocalStore() {
  if (process.env.VERCEL === '1') {
    return getMemoryStore();
  }
  try {
    const raw = await fs.readFile(DEV_STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.orders)) {
      return parsed;
    }
  } catch {
    // First run
  }
  return { orders: [], lastDate: getIstDateString(), seq: 0 };
}

async function writeLocalStore(store) {
  if (process.env.VERCEL === '1') return;
  await fs.writeFile(DEV_STORE_FILE, JSON.stringify(store), 'utf8');
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    if (req.body && typeof req.body === 'object') {
      resolve(req.body);
      return;
    }
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function mapSupabaseRow(row) {
  const isTakeaway = String(row.table_number || '').toUpperCase() === 'TAKEAWAY';
  return {
    id: row.id,
    tokenNumber: row.token_number,
    orderType: isTakeaway ? 'takeaway' : 'dine-in',
    tableNumber: isTakeaway ? 'TAKEAWAY' : row.table_number,
    items: Array.isArray(row.items) ? row.items : [],
    notes: row.notes || undefined,
    totalAmount: Number(row.total_amount),
    status: row.status,
    createdAt: row.created_at,
  };
}

async function handleSupabase(req, res, url, serviceKey) {
  const base = `${url.replace(/\/+$/, '')}/rest/v1/addaholic_orders`;
  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    'Content-Type': 'application/json',
  };

  if (req.method === 'GET') {
    const resp = await fetch(`${base}?order=created_at.desc&limit=100`, { headers });
    if (!resp.ok) throw new Error(`Supabase GET failed: ${resp.status}`);
    const rows = await resp.json();
    res.statusCode = 200;
    res.end(JSON.stringify({ mode: 'supabase', orders: rows.map(mapSupabaseRow) }));
    return;
  }

  if (req.method === 'POST') {
    const body = await readJsonBody(req);
    const today = getIstDateString();
    const latestResp = await fetch(
      `${base}?token_date=eq.${today}&select=token_number&order=token_number.desc&limit=1`,
      { headers }
    );
    if (!latestResp.ok) throw new Error(`Supabase token lookup failed: ${latestResp.status}`);
    const latestRows = await latestResp.json();
    const nextToken = latestRows.length > 0 ? Number(latestRows[0].token_number) + 1 : 1;

    const isTakeaway =
      body.orderType === 'takeaway' ||
      String(body.tableNumber || '').trim().toUpperCase() === 'TAKEAWAY';

    const newRow = {
      id: `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      token_number: nextToken,
      token_date: today,
      table_number: isTakeaway ? 'TAKEAWAY' : String(body.tableNumber || '').trim(),
      items: body.items || [],
      notes: body.notes ? String(body.notes).trim() : null,
      total_amount: Number(body.totalAmount || 0),
      status: 'new',
    };

    const insertResp = await fetch(base, {
      method: 'POST',
      headers: { ...headers, Prefer: 'return=representation' },
      body: JSON.stringify(newRow),
    });
    if (!insertResp.ok) throw new Error(`Supabase INSERT failed: ${insertResp.status}`);
    const inserted = await insertResp.json();
    res.statusCode = 201;
    res.end(JSON.stringify({ mode: 'supabase', order: mapSupabaseRow(inserted[0]) }));
    return;
  }

  if (req.method === 'PATCH') {
    const body = await readJsonBody(req);
    if (!body.id || !VALID_STATUSES.has(body.status)) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'Invalid order id or status' }));
      return;
    }
    const patchResp = await fetch(
      `${base}?id=eq.${encodeURIComponent(body.id)}`,
      {
        method: 'PATCH',
        headers: { ...headers, Prefer: 'return=representation' },
        body: JSON.stringify({ status: body.status }),
      }
    );
    if (!patchResp.ok) throw new Error(`Supabase PATCH failed: ${patchResp.status}`);
    const updated = await patchResp.json();
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        mode: 'supabase',
        order: updated[0] ? mapSupabaseRow(updated[0]) : null,
      })
    );
    return;
  }

  if (req.method === 'DELETE') {
    const urlObj = new URL(req.url, 'http://localhost');
    const scope = urlObj.searchParams.get('scope') || 'served';
    const filter = scope === 'all' ? 'id=neq.__none__' : 'status=eq.served';
    const delResp = await fetch(`${base}?${filter}`, { method: 'DELETE', headers });
    if (!delResp.ok) throw new Error(`Supabase DELETE failed: ${delResp.status}`);
    res.statusCode = 200;
    res.end(JSON.stringify({ mode: 'supabase', ok: true }));
    return;
  }

  res.statusCode = 405;
  res.end(JSON.stringify({ error: 'Method not allowed' }));
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseKey) {
    try {
      await handleSupabase(req, res, supabaseUrl, supabaseKey);
      return;
    } catch (err) {
      res.statusCode = 500;
      res.end(
        JSON.stringify({
          error: err instanceof Error ? err.message : 'Supabase error',
        })
      );
      return;
    }
  }

  const store = await readLocalStore();
  const today = getIstDateString();
  if (store.lastDate !== today) {
    store.lastDate = today;
    store.seq = 0;
  }

  if (req.method === 'GET') {
    res.statusCode = 200;
    res.end(JSON.stringify({ mode: 'local-sync', orders: store.orders }));
    return;
  }

  if (req.method === 'POST') {
    const body = await readJsonBody(req);
    const isTakeaway =
      body.orderType === 'takeaway' ||
      String(body.tableNumber || '').trim().toUpperCase() === 'TAKEAWAY';
    const tableNumber = isTakeaway
      ? 'TAKEAWAY'
      : String(body.tableNumber || '').trim();
    if (!tableNumber || !Array.isArray(body.items) || body.items.length === 0) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'Table number or takeaway and items are required.' }));
      return;
    }

    store.seq += 1;
    const order = {
      id: `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      tokenNumber: store.seq,
      orderType: isTakeaway ? 'takeaway' : 'dine-in',
      tableNumber,
      items: body.items,
      notes: body.notes ? String(body.notes).trim() : undefined,
      totalAmount: Number(body.totalAmount || 0),
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    store.orders = [order, ...store.orders].slice(0, 150);
    await writeLocalStore(store);

    res.statusCode = 201;
    res.end(JSON.stringify({ mode: 'local-sync', order }));
    return;
  }

  if (req.method === 'PATCH') {
    const body = await readJsonBody(req);
    if (!body.id || !VALID_STATUSES.has(body.status)) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'Invalid order id or status' }));
      return;
    }
    let updated = null;
    store.orders = store.orders.map((o) => {
      if (o.id === body.id) {
        updated = { ...o, status: body.status };
        return updated;
      }
      return o;
    });
    await writeLocalStore(store);
    res.statusCode = 200;
    res.end(JSON.stringify({ mode: 'local-sync', order: updated }));
    return;
  }

  if (req.method === 'DELETE') {
    const urlObj = new URL(req.url, 'http://localhost');
    const scope = urlObj.searchParams.get('scope') || 'served';
    if (scope === 'all') {
      store.orders = [];
      store.seq = 0;
    } else {
      store.orders = store.orders.filter((o) => o.status !== 'served');
    }
    await writeLocalStore(store);
    res.statusCode = 200;
    res.end(JSON.stringify({ mode: 'local-sync', ok: true }));
    return;
  }

  res.statusCode = 405;
  res.end(JSON.stringify({ error: 'Method not allowed' }));
}
