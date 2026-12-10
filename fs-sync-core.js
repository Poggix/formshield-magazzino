// FormShield Sync — codice di lettura condiviso, caricato ogni volta dall'estensione Chrome e dallo script iPhone.
// Non contiene chiavi: le chiavi restano solo nell'estensione e nello script installati.
// FormShield: legge da TikTok Seller Center (stessa origine, con il tuo accesso) vendite, costi e netto per ordine
const FS_CODICE = '2026-12-11.1'; // versione del codice: compare nell'app dopo ogni sincronizzazione
async function fsLeggiFinanza() {
  const sid = '7495084499399116284';
  const q = 'locale=it-IT&language=it-IT&oec_seller_id=' + sid + '&seller_id=' + sid + '&aid=4068&app_name=i18n_ecom_shop&device_platform=web&timezone_name=Europe%2FRome';
  const base = location.host === 'seller-it.tiktok.com' ? '' : 'https://seller-it.tiktok.com';
  const get = async (p) => { const j = await (await fetch(base + p, { credentials: 'include' })).json(); if (j.code !== 0) throw new Error('TikTok: ' + (j.message || j.code)); return j.data || {}; };
  const amt = (x) => Number(x && typeof x === 'object' ? x.amount : x) || 0;
  const nome = (f) => f.type || (f.title_configs && f.title_configs[0] && f.title_configs[0].name && f.title_configs[0].name.starlingKey) || '';
  const ordini = [];
  for (let from = 0; from < 2000; from += 50) {
    const d = await get('/api/v1/pay/statement/order/list?' + q + '&pagination_type=1&from=' + from + '&size=50&terminal_type=1&page_type=10&settlement_status=0&need_total_amount=false&no_need_sku_record=true&statement_version=1');
    const list = d.order_records || [];
    for (const o of list) {
      if (o.trade_type !== 1) continue;
      const rec = { id: o.trade_order_id, vendite: amt(o.earning_amount), costi: -amt(o.fees), netto: amt(o.settlement_amount), liquidato: Number(o.settlement_status) !== 1 };
      try {
        const r = (await get('/api/v1/pay/statement/transaction/detail?' + q + '&terminal_type=1&page_type=8&statement_detail_id=' + o.statement_detail_id + '&statement_version=1')).order_record || {};
        const det = { prezzo: 0, sconto_venditore: 0, commissione: 0, gmvmax: 0, affiliati: 0, spedizione: -amt(r.shipping_amount), altro: 0 };
        ((r.in_come || {}).fee_list || []).forEach(f => { const n = nome(f); if (/subtotal/.test(n)) det.prezzo += amt(f.amount); else if (/discount/.test(n)) det.sconto_venditore -= amt(f.amount); });
        ((r.out_come || {}).fee_list || []).forEach(f => { const n = nome(f), v = -amt(f.amount); if (/shop_ads|gmv/i.test(n)) det.gmvmax += v; else if (/affiliate/i.test(n)) det.affiliati += v; else if (/commission/i.test(n)) det.commissione += v; else if (/shipping/i.test(n)) det.spedizione += v; else det.altro += v; });
        rec.det = det;
      } catch (_) {}
      ordini.push(rec);
    }
    if (list.length < 50) break;
  }
  // Nome utente TikTok del cliente (lo stesso che vedi in Gestisci ordini)
  try {
    const nomi = await fsLeggiClienti(base, q);
    const per = new Map(ordini.map(o => [String(o.id), o]));
    for (const [id, cliente] of nomi) { const o = per.get(id); if (o) o.cliente = cliente; else ordini.push({ id, cliente }); }
  } catch (_) {}
  ordini.forEach(o => { o.v = FS_CODICE; });
  return ordini;
}
async function fsLeggiClienti(base, q) {
  const nomi = new Map();
  for (let offset = 0; offset < 1000; offset += 50) {
    const j = await (await fetch(base + '/api/fulfillment/order/list?' + q, { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ search_condition: { condition_list: {} }, offset, count: 50, sort_info: '6', search_cursor: '', pagination_type: 0 }) })).json();
    if (j.code !== 0) break;
    const list = (j.data && j.data.main_orders) || [];
    for (const o of list) { const n = o.buyer_info_module && o.buyer_info_module.buyer_nickname; if (o.main_order_id && n) nomi.set(String(o.main_order_id), String(n)); }
    if (!j.data.has_more || list.length < 50) break;
  }
  return nomi;
}
