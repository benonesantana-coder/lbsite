export default async function handler(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const op = url.searchParams.get('op') || 'getDisabled';
  const ADMIN_KEY = process.env.ADMIN_KEY || '';

  if (!global._store) global._store = { disabled: [] };

  if (req.method === 'GET' && op === 'getDisabled') {
    res.status(200).json({ disabled: global._store.disabled });
    return;
  }
  if (req.method === 'POST' && op === 'setDisabled') {
    const key = req.headers['x-admin-key'] || '';
    if (!ADMIN_KEY || key !== ADMIN_KEY) {
      res.status(401).send('Unauthorized');
      return;
    }
    let raw=''; await new Promise(r => { req.on('data',c=>raw+=c); req.on('end',r); });
    let payload={}; try{ payload = JSON.parse(raw||'{}'); }catch{}
    const arr = Array.isArray(payload.disabled) ? payload.disabled : [];
    global._store.disabled = arr;
    res.status(200).json({ ok:true });
    return;
  }
  res.status(404).send('not found');
}
