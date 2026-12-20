/* Txvideoad.ipad.v1.25.js（v1.25：接管 config.ab.qq.com/tab/GetTabToggle 与 GetTabRemoteConfig 关闭开屏 PB 裸 IP QUIC 旁路与 Mosaic 互动引擎，开启 iqad_splash_forbid_splash 并同步拦截 pbaccess.video.qq.com） */
/* Txvideoad.ipad.v1.24.js（v1.24：修复 splashPreloadTimeout=0 阻断本地旧开屏缓存自动清空的问题，并新增拦截随心看激励广告挂件） */
/* Txvideoad.ipad.v1.22.js（v1.22：新增拦截 iacc.qq.com 内嵌 0x09 0x30 tRPC 新版实时开屏与预下载排期，彻底关闭 splashAdClose 并清零冷启动等待）
 * 原 v1.21（v1.21：删除顶部频道栏里被强推的新剧 / 活动专题标签；原位兼容 Loon 插件对象参数与二进制 Uint8Array 响应，Surge 下行为完全不变） */
(() => {
const _normU8 = u => (u && u.byteOffset === 0 && u.byteLength === u.buffer.byteLength) ? u : new Uint8Array(u);
let _done = o => $done((o && o.body instanceof Uint8Array) ? { body: _normU8(o.body) } : o);
function _holdUntil(name, def, usedKey, fallback) {
const _now = Date.now();
let _hold = def;
if (typeof $argument === "object" && $argument !== null && name in $argument) {
const _n = Number($argument[name]);
if (!Number.isNaN(_n)) _hold = Math.min(6000, _n);
} else if (typeof $argument === "string") {
const _m = new RegExp("(?:^|&)" + name + "=(\\d{1,5})(?:&|$)").exec($argument);
if (_m) _hold = Math.min(6000, Number(_m[1]));
}
if (!(_hold > 0) || typeof setTimeout !== "function") return;
let _lt = 0, _used = "";
try { _lt = Number($persistentStore.read("txhd_launch_ts") || 0); _used = String($persistentStore.read(usedKey) || ""); } catch (err) { return; }
let _target = 0;
if (_lt > 0 && _now - _lt >= 0 && _now - _lt < 8000) {
if (_used === String(_lt)) return;
try { $persistentStore.write(String(_lt), usedKey); } catch (err) {}
_target = _lt + _hold;
} else if (fallback > 0) {
_target = _now + Math.max(0, _hold - fallback);
}
if (!(_target > _now)) return;
const _real = _done;
_done = o => setTimeout(() => _real(o), Math.max(0, _target - Date.now()));
}
if (typeof $request !== "undefined" && $request && /^https?:\/\/rdelivery\.qq\.com\/v1\/sdkconfig\/get/.test($request.url || "")) {
const _rh = $request.headers || {};
let _rua = "";
for (const k in _rh) if (k.toLowerCase() === "user-agent") { _rua = String(_rh[k] || ""); break; }
if (/live4iphone|qqlive/i.test(_rua)) { try { $persistentStore.write(String(Date.now()), "txhd_launch_ts"); } catch (err) {} }
_done({}); return;
}
if (typeof $response === "undefined" || !$response) { _done({}); return; }
const _raw0 = $response.bodyBytes !== undefined ? $response.bodyBytes : $response.body;
if (!_raw0) { _done({}); return; }
const _b0 = _raw0 instanceof Uint8Array ? _raw0 : (_raw0 instanceof ArrayBuffer ? new Uint8Array(_raw0) : (ArrayBuffer.isView(_raw0) ? new Uint8Array(_raw0.buffer, _raw0.byteOffset, _raw0.byteLength) : null));
if (!_b0 || _b0.length < 16) { _done({}); return; }
function _hasAscii(b, s, e, str) {
const c0 = str.charCodeAt(0), m = str.length, lim = e - m;
if (lim < s) return false;
let i = s;
outer: while ((i = b.indexOf(c0, i)) >= 0 && i <= lim) {
for (let j = 1; j < m; j++) if (b[i + j] !== str.charCodeAt(j)) { i++; continue outer; }
return true;
}
return false;
}
const _url = (typeof $request !== "undefined" && $request && $request.url) || "";
const _host = (_url.split("/")[2] || "").split(":")[0];
const _cleanPath = _url.replace(/^https?:\/\/[^\/]+/, "").split("?")[0] || "/";
const _isPbHost = _host === "pbaccess.video.qq.com" || _host === "tpbaccess.video.qq.com";
if (_host === "i.video.qq.com" || (_isPbHost && _b0[0] === 0x09 && _b0[1] === 0x30)) {
if (_b0[0] === 0x09 && _b0[1] === 0x30) {
const _hsP = 16 + ((_b0[8] << 8) | _b0[9]);
if (_b0.length > 200 && (_hasAscii(_b0, _hsP, _b0.length, "follow-heart/center.html") || _hasAscii(_b0, _hsP, _b0.length, "pendant_animation_frequency_exposure"))) {
let _rfh = null;
try { _rfh = ownSplashEmpty(_b0, _hsP); } catch (err) { _rfh = null; }
if (!_rfh) { _done({}); return; }
_done(typeof $task !== "undefined" ? { bodyBytes: toBuf(_rfh) } : { body: _rfh }); return;
}
if (_b0.length > 300 && _hasAscii(_b0, _hsP, Math.min(_b0.length, _hsP + 6000), "ad_report_params") && (_hasAscii(_b0, _hsP, _b0.length, "#aid:") || _hasAscii(_b0, _hsP, _b0.length, "0-1440"))) {
let _rp = null;
try { _rp = onSplashPreload(_b0); } catch (err) { _rp = null; }
if (!_rp) { try { _rp = ownSplashEmpty(_b0, _hsP); } catch (err) { _rp = null; } ownSplashMark(false); }
if (!_rp) { _done({}); return; }
_done(typeof $task !== "undefined" ? { bodyBytes: toBuf(_rp) } : { body: _rp }); return;
}
const _hsC = 16 + ((_b0[8] << 8) | _b0[9]);
if (_b0.length > 4500 && isChanList(_b0, _hsC)) {
let _rc = null;
try { _rc = txChanFrame(_b0); } catch (err) { _rc = null; }
if (!_rc) { _done({}); return; }
_done(typeof $task !== "undefined" ? { bodyBytes: toBuf(_rc) } : { body: _rc }); return;
}
const _hs0 = 16 + ((_b0[8] << 8) | _b0[9]);
if (_b0.length > 50000 && _hasAscii(_b0, Math.max(_hs0, _b0.length - 40000), _b0.length, "ChannelTopBarInfo")) {
_holdUntil("home_hold", 0, "txhd_home_used", 0);
}
if (_b0.length < 4500) { _done({}); return; }
const _hl = (_b0[8] << 8) | _b0[9], _hs = 16 + _hl;
if (_b0.length - _hs < 64) { _done({}); return; }
const _he = Math.min(_b0.length, _hs + 260);
if (_hasAscii(_b0, _hs, _he, "pb.GetTabListRsp") || _hasAscii(_b0, _hs, _he, "pb.PBChannelListResponse")) {
_done({}); return;
}
if (
!_hasAscii(_b0, _hs, _b0.length, "Ad") &&
!_hasAscii(_b0, _hs, _b0.length, "VIPActivityEntry") &&
!_hasAscii(_b0, _hs, _b0.length, "mod_trailer_ad") &&
!_hasAscii(_b0, _hs, _b0.length, "mod_recommend_ad") &&
!_hasAscii(_b0, _hs, _b0.length, "personal_center_page") &&
!_hasAscii(_b0, _hs, _b0.length, "ad_block_") &&
!_hasAscii(_b0, _hs, _b0.length, "mod_ad")
) {
_done({}); return;
}
} else if (_b0[0] !== 0x1f || _b0[1] !== 0x8b) {
_done({}); return;
}
} else if (_host === "iacc.qq.com") {
if (_b0[0] !== 0x13 || _b0[_b0.length - 1] !== 0x03) { _done({}); return; }
} else if (_host === "bypass.video.qq.com" || _isPbHost) {
if (!_isPbHost && _b0[0] !== 0x1f && _b0[0] !== 0x0a) { _done({}); return; }
} else if (_host === "config.ab.qq.com") {
if (!/\/tab\/(?:GetTabRemoteConfig|GetTabToggle)(?:\?|$)/.test(_url)) { _done({}); return; }
const _h = ($request && $request.headers) || {};
let _ua = "";
for (const k in _h) if (k.toLowerCase() === "user-agent") { _ua = String(_h[k] || ""); break; }
if (_ua && !/live4iphone|qqlive/i.test(_ua)) { _done({}); return; }
if (/\/tab\/GetTabRemoteConfig(?:\?|$)/.test(_url)) _holdUntil("ab_hold", 0, "txhd_ab_used", 800);
} else {
_done({}); return;
}
const _argRaw = typeof $argument === "string" ? $argument : "";
const ENABLE_DROP_MORE = (typeof $argument === "object" && $argument !== null && "drop_more" in $argument)
  ? !($argument.drop_more === false || $argument.drop_more === 0 || $argument.drop_more === "0" || $argument.drop_more === "false")
  : !/(?:^|&)drop_more=(?:0|false)(?:&|$)/.test(_argRaw);
const AD_ANY = [
"AdResponseInfo",
"InnerAdPromotionEventList",
"InnerAdCommonPromotionEventActivityList",
"InnerAdItem",
"InnerAdOperateCarouselExtraInfo",
"LoadingConfig",
"PreloadResourceInfo",
"AdFeedInfo",
"AdFocusPoster",
"AdFeedVideoPoster",
"AdFeedImagePoster",
"VIPActivityEntry"
];
const DROP_MODULES = ENABLE_DROP_MORE ? ["user_center_more_function"] : [];
const MARKERS = [
"AdFeed",
"AdFocusPoster",
"AdResponseInfo",
"InnerAd",
"VIPActivityEntry",
"LoadingConfig",
"PreloadResourceInfo",
"mod_trailer_ad",
"mod_recommend_ad",
"_ad",
"adfeed",
"ad_block_",
"mod_ad"
].concat(DROP_MODULES);
const DROP = {};
/* v1.21：顶部频道栏「强推专题标签」删除（新剧 / 活动专题频道被服务器标成默认频道后，App 会自动插进你的标签栏）。
   判定（必须同时满足）：频道条目（带 navi_addchan_btn_）+ 字段5=1（默认放进标签栏）+ 字段7=2（网页频道）+ 字段13 的网址是 /s/topic/ 或 /magic-act/ 专题页。
   只在 GetChannelList 响应（含 EditChannelListActivity）里生效；任何解析不确定都原样放行。 */
function txChanClean(b, s0, e0) {
  const KEY = [110, 97, 118, 105, 95, 97, 100, 100, 99, 104, 97, 110, 95, 98, 116, 110, 95];
  function hasKey(s, e) {
    const lim = e - KEY.length;
    for (let i = s; (i = b.indexOf(110, i)) >= 0 && i <= lim; i++) {
      let ok = true;
      for (let j = 1; j < KEY.length; j++) if (b[i + j] !== KEY[j]) { ok = false; break; }
      if (ok) return true;
    }
    return false;
  }
  let P = 0;
  function rd(p, e) {
    let x = 0, m = 1, c;
    do { if (p >= e || m > 72057594037927936) return -1; c = b[p++]; x += (c & 127) * m; m *= 128; } while (c & 128);
    P = p; return x;
  }
  function fields(s, e) {
    const out = []; let p = s;
    while (p < e) {
      const ts = p, k = rd(p, e); if (k < 8) return null; p = P;
      const f = Math.floor(k / 8), w = k % 8;
      if (w === 0) { const v = rd(p, e); if (v < 0) return null; out.push({ f: f, w: w, s: ts, vs: p, e: P, v: v }); p = P; }
      else if (w === 2) { const l = rd(p, e); if (l < 0 || P + l > e) return null; out.push({ f: f, w: w, s: ts, vs: P, e: P + l }); p = P + l; }
      else if (w === 1 || w === 5) { const n = w === 1 ? 8 : 4; if (p + n > e) return null; out.push({ f: f, w: w, s: ts, vs: p, e: p + n }); p += n; }
      else return null;
    }
    return p === e ? out : null;
  }
  function enc(v) { const a = []; while (v >= 128) { a.push((v % 128) | 128); v = Math.floor(v / 128); } a.push(v); return new Uint8Array(a); }
  function cat(parts) { let n = 0; for (const x of parts) n += x.length; const o = new Uint8Array(n); let k = 0; for (const x of parts) { o.set(x, k); k += x.length; } return o; }
  function asc(s, e) { let r = ""; for (let i = s; i < e; i++) { const c = b[i]; if (c < 32 || c > 126) return null; r += String.fromCharCode(c); } return r; }
  function pushedTab(x) {
    const k = fields(x.vs, x.e);
    if (!k) return false;
    let f5 = -1, f7 = -1, url = "", btn = false;
    for (const z of k) {
      if (z.f === 5 && z.w === 0) f5 = z.v;
      else if (z.f === 7 && z.w === 0) f7 = z.v;
      else if (z.f === 13 && z.w === 2) { const q = fields(z.vs, z.e), u = q && q.find(y => y.f === 2 && y.w === 2); if (u) url = asc(u.vs, u.e) || ""; }
      else if (z.f === 17 && z.w === 2 && hasKey(z.vs, z.e)) btn = true;
    }
    return btn && f5 === 1 && f7 === 2 && /^https?:\/\/[^\/]+\/(?:s\/topic\/|magic-act\/)/.test(url);
  }
  function walk(s, e, d) {
    if (d > 4 || !hasKey(s, e)) return null;
    const fs = fields(s, e);
    if (!fs) return null;
    const parts = []; let last = s, changed = false;
    for (const x of fs) {
      if (x.w !== 2 || !hasKey(x.vs, x.e)) continue;
      let rep;
      if (pushedTab(x)) rep = new Uint8Array(0);
      else { const r = walk(x.vs, x.e, d + 1); if (!r) continue; rep = cat([enc(x.f * 8 + 2), enc(r.length), r]); }
      parts.push(b.subarray(last, x.s)); parts.push(rep); last = x.e; changed = true;
    }
    if (!changed) return null;
    parts.push(b.subarray(last, e));
    return cat(parts);
  }
  return walk(s0, e0, 0);
}
function txChanFrame(u8) {
  if (u8.length < 200 || u8[0] !== 0x09 || u8[1] !== 0x30) return null;
  const total = ((u8[4] << 24) >>> 0) + (u8[5] << 16) + (u8[6] << 8) + u8[7], he = 16 + ((u8[8] << 8) | u8[9]);
  if (total !== u8.length || he >= total) return null;
  const body = txChanClean(u8, he, total);
  if (!body) return null;
  const out = new Uint8Array(he + body.length);
  out.set(u8.subarray(0, he), 0); out.set(body, he);
  const n = out.length; out[4] = (n >>> 24) & 255; out[5] = (n >>> 16) & 255; out[6] = (n >>> 8) & 255; out[7] = n & 255;
  return out;
}
function isChanList(u8, s) {
  const m = [69, 100, 105, 116, 67, 104, 97, 110, 110, 101, 108, 76, 105, 115, 116, 65, 99, 116, 105, 118, 105, 116, 121];
  const lim = u8.length - m.length;
  for (let i = s; (i = u8.indexOf(69, i)) >= 0 && i <= lim; i++) {
    let ok = true;
    for (let j = 1; j < m.length; j++) if (u8[i + j] !== m[j]) { ok = false; break; }
    if (ok) return true;
  }
  return false;
}
function utf8(s) {
const n = s.length, out = new Uint8Array(n * 3);
let p = 0;
for (let i = 0; i < n; i++) {
let c = s.charCodeAt(i);
if (c < 0x80) out[p++] = c;
else if (c < 0x800) { out[p++] = 0xc0 | (c >> 6); out[p++] = 0x80 | (c & 63); }
else if (c >= 0xd800 && c <= 0xdbff && i + 1 < n) {
const c2 = s.charCodeAt(i + 1);
if (c2 >= 0xdc00 && c2 <= 0xdfff) {
c = 0x10000 + (((c & 0x3ff) << 10) | (c2 & 0x3ff)); i++;
out[p++] = 0xf0 | (c >> 18); out[p++] = 0x80 | ((c >> 12) & 63); out[p++] = 0x80 | ((c >> 6) & 63); out[p++] = 0x80 | (c & 63);
} else { out[p++] = 0xe0 | (c >> 12); out[p++] = 0x80 | ((c >> 6) & 63); out[p++] = 0x80 | (c & 63); }
} else { out[p++] = 0xe0 | (c >> 12); out[p++] = 0x80 | ((c >> 6) & 63); out[p++] = 0x80 | (c & 63); }
}
return out.subarray(0, p);
}
function text(b, s, e) {
const codes = [], chunks = [];
let i = s;
while (i < e) {
const c0 = b[i++];
if (c0 < 0x80) codes.push(c0);
else if ((c0 & 0xe0) === 0xc0) {
if (i >= e) return null;
const c1 = b[i++]; if ((c1 & 0xc0) !== 0x80) return null;
codes.push(((c0 & 0x1f) << 6) | (c1 & 0x3f));
} else if ((c0 & 0xf0) === 0xe0) {
if (i + 1 >= e) return null;
const c1 = b[i++], c2 = b[i++]; if ((c1 & 0xc0) !== 0x80 || (c2 & 0xc0) !== 0x80) return null;
codes.push(((c0 & 0x0f) << 12) | ((c1 & 0x3f) << 6) | (c2 & 0x3f));
} else if ((c0 & 0xf8) === 0xf0) {
if (i + 2 >= e) return null;
const c1 = b[i++], c2 = b[i++], c3 = b[i++];
if ((c1 & 0xc0) !== 0x80 || (c2 & 0xc0) !== 0x80 || (c3 & 0xc0) !== 0x80) return null;
const cp = (((c0 & 0x07) << 18) | ((c1 & 0x3f) << 12) | ((c2 & 0x3f) << 6) | (c3 & 0x3f)) - 0x10000;
codes.push(0xd800 | (cp >> 10), 0xdc00 | (cp & 0x3ff));
} else return null;
if (codes.length >= 2048) { chunks.push(String.fromCharCode.apply(null, codes)); codes.length = 0; }
}
if (codes.length) chunks.push(String.fromCharCode.apply(null, codes));
return chunks.length === 1 ? chunks[0] : chunks.join("");
}
function ascii(b, s, e) {
let r = "";
for (let i = s; i < e; i++) { const c = b[i]; if (c < 32 || c > 126) return null; r += String.fromCharCode(c); }
return r;
}
function concat(parts) {
let n = 0;
for (let i = 0; i < parts.length; i++) n += parts[i].length;
const o = new Uint8Array(n);
let k = 0;
for (let i = 0; i < parts.length; i++) { o.set(parts[i], k); k += parts[i].length; }
return o;
}
function find(h, n, s, e) {
const f = n[0], m = n.length, lim = e - m;
if (lim < s) return -1;
let i = s;
outer: while ((i = h.indexOf(f, i)) >= 0 && i <= lim) {
for (let j = 1; j < m; j++) if (h[i + j] !== n[j]) { i++; continue outer; }
return i;
}
return -1;
}
function u32(b, p) { return ((b[p] << 24) >>> 0) + (b[p + 1] << 16) + (b[p + 2] << 8) + b[p + 3]; }
function put32(b, p, v) { b[p] = (v >>> 24) & 255; b[p + 1] = (v >>> 16) & 255; b[p + 2] = (v >>> 8) & 255; b[p + 3] = v & 255; }
function toBuf(u) { return u.buffer.slice(u.byteOffset, u.byteLength + u.byteOffset); }
const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
const CLO = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
function huff(len, n) {
const count = new Uint16Array(16), offs = new Uint16Array(16), sym = new Uint16Array(n);
for (let i = 0; i < n; i++) count[len[i]]++;
count[0] = 0;
for (let i = 1; i < 16; i++) offs[i] = offs[i - 1] + count[i - 1];
for (let i = 0; i < n; i++) if (len[i]) sym[offs[len[i]]++] = i;
const fast = new Uint16Array(512);
let code = 0, idx = 0;
for (let l = 1; l <= 9; l++) {
const c = count[l];
for (let k = 0; k < c; k++) {
const s = sym[idx++];
let rev = 0, tmp = code++;
for (let b = 0; b < l; b++) { rev = (rev << 1) | (tmp & 1); tmp >>= 1; }
const entry = (l << 11) | s;
for (let fill = rev; fill < 512; fill += (1 << l)) fast[fill] = entry;
}
code <<= 1;
}
return { count: count, sym: sym, fast: fast };
}
function inflate(src, start) {
let ip = start, bb = 0, bc = 0, op = 0, out = new Uint8Array(src.length * 4 + 4096);
function room(n) {
if (op + n <= out.length) return;
let l = out.length * 2;
while (l < op + n) l *= 2;
const o = new Uint8Array(l); o.set(out.subarray(0, op)); out = o;
}
function bits(n) {
while (bc < n) { if (ip >= src.length) throw new Error("eof"); bb |= src[ip++] << bc; bc += 8; }
const v = bb & ((1 << n) - 1); bb >>>= n; bc -= n; return v;
}
function dec(h) {
while (bc < 9 && ip < src.length) { bb |= src[ip++] << bc; bc += 8; }
if (bc >= 9) { const e = h.fast[bb & 511]; if (e) { const l = e >>> 11; bb >>>= l; bc -= l; return e & 2047; } }
let code = 0, first = 0, index = 0;
for (let l = 1; l < 16; l++) {
code |= bits(1);
const c = h.count[l];
if (code - c < first) return h.sym[index + (code - first)];
index += c; first += c; first <<= 1; code <<= 1;
}
throw new Error("huff");
}
let fl = null, fd = null;
for (;;) {
const last = bits(1), type = bits(2);
if (type === 0) {
bb = 0; bc = 0;
const n = src[ip] | (src[ip + 1] << 8); ip += 4;
if (ip + n > src.length) throw new Error("stored");
room(n); out.set(src.subarray(ip, ip + n), op); op += n; ip += n;
} else if (type === 1 || type === 2) {
let hl, hd;
if (type === 1) {
if (!fl) {
const l = new Uint8Array(288);
for (let i = 0; i < 288; i++) l[i] = i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8;
fl = huff(l, 288); fd = huff(new Uint8Array(30).fill(5), 30);
}
hl = fl; hd = fd;
} else {
const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, cl = new Uint8Array(19);
for (let i = 0; i < nc; i++) cl[CLO[i]] = bits(3);
const ch = huff(cl, 19), ls = new Uint8Array(nl + nd);
for (let i = 0; i < nl + nd;) {
const s = dec(ch);
if (s < 16) ls[i++] = s;
else {
let r, v = 0;
if (s === 16) { v = ls[i - 1]; r = 3 + bits(2); }
else if (s === 17) r = 3 + bits(3);
else r = 11 + bits(7);
while (r--) ls[i++] = v;
}
}
hl = huff(ls.subarray(0, nl), nl); hd = huff(ls.subarray(nl), nd);
}
for (;;) {
let s = dec(hl);
if (s < 256) { room(1); out[op++] = s; }
else if (s === 256) break;
else {
s -= 257;
const len = LB[s] + bits(LE[s]), ds = dec(hd), dist = DB[ds] + bits(DE[ds]);
room(len);
if (dist >= len) { out.copyWithin(op, op - dist, op - dist + len); op += len; }
else { for (let i = 0; i < len; i++, op++) out[op] = out[op - dist]; }
}
}
} else throw new Error("type");
if (last) break;
}
return { data: out.subarray(0, op), end: ip };
}
function gunzip(b) {
if (b[0] !== 0x1f || b[1] !== 0x8b || b[2] !== 8) throw new Error("gz");
const f = b[3]; let p = 10;
if (f & 4) p += 2 + (b[p] | (b[p + 1] << 8));
if (f & 8) { while (b[p]) p++; p++; }
if (f & 16) { while (b[p]) p++; p++; }
if (f & 2) p += 2;
return inflate(b, p).data;
}
let CRC = null;
function crc32(b) {
if (!CRC) {
CRC = new Uint32Array(256);
for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; }
}
let c = 0xffffffff;
for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8);
return (c ^ 0xffffffff) >>> 0;
}
function gzip(d) {
const blocks = Math.max(1, Math.ceil(d.length / 65535));
const o = new Uint8Array(10 + blocks * 5 + d.length + 8);
o.set([0x1f, 0x8b, 8, 0, 0, 0, 0, 0, 0, 255]);
let p = 10;
for (let i = 0; i < blocks; i++) {
const s = i * 65535, n = Math.min(65535, d.length - s);
o[p++] = i === blocks - 1 ? 1 : 0;
o[p++] = n & 255; o[p++] = n >> 8; o[p++] = ~n & 255; o[p++] = (~n >> 8) & 255;
o.set(d.subarray(s, s + n), p); p += n;
}
const c = crc32(d), z = d.length >>> 0;
o[p++] = c & 255; o[p++] = (c >>> 8) & 255; o[p++] = (c >>> 16) & 255; o[p++] = c >>> 24;
o[p++] = z & 255; o[p++] = (z >>> 8) & 255; o[p++] = (z >>> 16) & 255; o[p++] = z >>> 24;
return o;
}
let VP = 0;
function rv(b, p, e) {
let x = 0, m = 1, c;
do { if (p >= e || m > 72057594037927936) return -1; c = b[p++]; x += (c & 127) * m; m *= 128; } while (c & 128);
VP = p; return x;
}
function ev(v) {
const a = [];
while (v >= 128) { a.push((v % 128) | 128); v = Math.floor(v / 128); }
a.push(v); return new Uint8Array(a);
}
function lenField(f, d) { return concat([ev(f * 8 + 2), ev(d.length), d]); }
function parse(b, s, e) {
const out = []; let p = s;
while (p < e) {
const ts = p, k = rv(b, p, e);
if (k < 8) return null;
p = VP;
const f = k >>> 3, w = k & 7;
if (w === 0) {
const v = rv(b, p, e); if (v < 0) return null;
out.push({ f: f, w: w, s: ts, vs: p, e: VP, v: v }); p = VP;
} else if (w === 1 || w === 5) {
const n = w === 1 ? 8 : 4; if (p + n > e) return null;
out.push({ f: f, w: w, s: ts, vs: p, e: p + n }); p += n;
} else if (w === 2) {
const l = rv(b, p, e); if (l < 0) return null;
p = VP; if (p + l > e) return null;
out.push({ f: f, w: w, s: ts, vs: p, e: p + l }); p += l;
} else return null;
}
return out;
}
function rebuild(b, s, e, fields, edits) {
const parts = []; let last = s, changed = false;
for (let i = 0; i < fields.length; i++) {
const x = fields[i];
if (!edits.has(x)) continue;
const r = edits.get(x);
parts.push(b.subarray(last, x.s));
if (r !== DROP) parts.push(r);
last = x.e; changed = true;
}
if (!changed) return null;
parts.push(b.subarray(last, e));
return concat(parts);
}
let MARK = {}, ALL = [], MARKER_BYTES = null;
function isIdentChar(c) { return (c >= 97 && c <= 122) || (c >= 65 && c <= 90) || (c >= 48 && c <= 57) || c === 95; }
function isIdentTail(c) { return (c >= 97 && c <= 122) || (c >= 65 && c <= 90) || (c >= 48 && c <= 57); }
function indexMarkers(b, s, e) {
if (!MARKER_BYTES) MARKER_BYTES = MARKERS.map(m => [m, utf8(m)]);
MARK = {}; ALL = [];
for (let k = 0; k < MARKER_BYTES.length; k++) {
const m = MARKER_BYTES[k][0], nb = MARKER_BYTES[k][1], arr = [];
if (m === "_ad") {
for (let q = s + 2; (q = b.indexOf(0x64, q)) >= 0 && q < e; q++) {
if (b[q - 2] !== 0x5f || b[q - 1] !== 0x61) continue;
const p = q - 2, nxt = p + 3 < e ? b[p + 3] : 0;
if (isIdentTail(nxt)) continue;
if (p >= s + 3 && b[p - 3] === 0x69 && b[p - 2] === 0x73 && b[p - 1] === 0x74) continue;
if (p >= s + 3 && b[p - 3] === 0x69 && b[p - 2] === 0x74 && b[p - 1] === 0x68) continue;
if (nxt === 0x5f && p + 7 < e && b[p + 4] === 0x73 && b[p + 5] === 0x73 && b[p + 6] === 0x70) continue;
let idStart = p;
while (idStart > s && p - idStart < 48 && isIdentChar(b[idStart - 1])) idStart--;
if (p - idStart >= 12 && _hasAscii(b, idStart, idStart + 12, "view_ad_ssp_")) continue;
arr.push(p); ALL.push(p); q += 2;
}
} else {
for (let p = s; (p = find(b, nb, p, e)) >= 0; p += nb.length) { arr.push(p); ALL.push(p); }
}
MARK[m] = arr;
}
if (ALL.length > 1) ALL.sort((x, y) => x - y);
}
function inRange(arr, s, e) {
let lo = 0, hi = arr.length;
while (lo < hi) { const mid = (lo + hi) >> 1; if (arr[mid] < s) lo = mid + 1; else hi = mid; }
return lo < arr.length && arr[lo] < e;
}
function has(m, s, e) { return inRange(m ? MARK[m] || [] : ALL, s, e); }
function anyName(b, s, e) {
if (b[s] !== 0x0a) return null;
const l = rv(b, s + 1, e);
if (l < 21 || VP + l > e) return null;
const p = VP;
if (!_hasAscii(b, p, p + 20, "type.googleapis.com/")) return null;
const t = ascii(b, p, p + l);
return t ? t.slice(Math.max(t.lastIndexOf("."), t.lastIndexOf("/")) + 1) : null;
}
function kidsOf(b, recs, f) {
const r = [];
for (let i = 0; i < recs.length; i++) {
const x = recs[i];
if (x.f === f && x.w === 2) { const k = parse(b, x.vs, x.e); if (k) r.push(k); }
}
return r;
}
function blocksAt(b, kids) {
let level = [kids];
for (const f of [2, 5, 1]) {
const next = [];
for (const k of level) for (const c of kidsOf(b, k, f)) next.push(c);
level = next; if (!level.length) break;
}
return level;
}
function wrapsAny(b, k) {
if (anyName(b, k.vs, k.e)) return true;
const w = parse(b, k.vs, k.e);
return !!w && w.some(z => z.f === 2 && z.w === 2 && anyName(b, z.vs, z.e));
}
function adBlock(b, k) {
return k.some(x =>
x.w === 2 && (
((x.f === 3 || x.f === 4) && AD_ANY.indexOf(anyName(b, x.vs, x.e)) >= 0) ||
(x.f === 10 && has("AdFeed", x.vs, x.e) && wrapsAny(b, x))
)
);
}
function adAtPath(b, kids) { return blocksAt(b, kids).some(k => adBlock(b, k)); }
function adOnlyAtPath(b, kids) {
const l = blocksAt(b, kids);
return l.length > 0 && l.every(k => adBlock(b, k));
}
function isAdElement(b, x, kids) {
for (let i = 0; i < kids.length; i++) {
const k = kids[i];
if (k.w !== 2 || (k.f !== 1 && k.f !== 2 && k.f !== 10)) continue;
if (k.f === 10 && has("AdFeed", k.vs, x.e) && wrapsAny(b, k)) return true;
const t = anyName(b, k.vs, k.e);
if (t) {
if (AD_ANY.indexOf(t) >= 0) return true;
if (x.f === 1 && k.f === 2 && t === "DetailSectionExtraInfo" && (_hasAscii(b, k.vs, k.e, "mod_trailer_ad") || _hasAscii(b, k.vs, k.e, "mod_recommend_ad"))) return true;
}
}
if (x.f === 2 && has("VIPActivityEntry", x.vs, x.e)) {
const f4 = kids.find(k => k.f === 4 && k.w === 2);
if (f4 && ascii(b, f4.vs, f4.e) === "vip_bar_section") return true;
}
if (x.f === 1 && has("InnerAd", x.vs, x.e) && _hasAscii(b, x.vs, x.e, "InnerAdOperateCarouselExtraInfo")) return true;
const f1 = kids.find(k => k.f === 1 && k.w === 2), f2 = kids.find(k => k.f === 2 && k.w === 2);
if (f1 && f2) {
if (x.f === 1 && f1.e - f1.vs < 64 && !kids.some(z => z.f > 2)) {
const slotId = ascii(b, f1.vs, f1.e);
if (slotId && /(?:^ad_|_ad_|_ad$|^mod_ad)/.test(slotId)) return true;
}
if (f2.e - f2.vs > 3 && f2.e - f2.vs < 64) {
const t = ascii(b, f2.vs, f2.e), id = ascii(b, f1.vs, f1.e);
if (t && id && DROP_MODULES.indexOf(t) >= 0 && /\.\d+\.\d+$/.test(id)) return true;
if (t && id !== null && /^[a-z0-9_]+$/.test(t) && /(^ad_|_ad_|_ad$|^mod_ad|adfeed$)/.test(t) && (id === "" || /\.\d+\.\d+$/.test(id) || /^(?:ad_block_|mod_ad)/.test(id))) return true;
if (id && /^(?:ad_block_\d+|mod_adfeed)$/.test(id) && (has("AdFeed", x.vs, x.e) || has("InnerAd", x.vs, x.e))) return true;
if (x.f === 1 && t && id !== null && /^[a-z0-9_]+$/i.test(t) && has("AdFeed", x.vs, x.e) && !kids.some(z => z.f === 4 && z.w === 2) && _hasAscii(b, x.vs, x.e, "type.googleapis.com/com.tencent.qqlive.protocol.pb.AdFeedInfo")) return true;
}
}
if ((!f1 || f1.e === f1.vs || ascii(b, f1.vs, f1.e) === "outerPaster") && (has("AdFeed", x.vs, x.e) || has("InnerAd", x.vs, x.e)) && adAtPath(b, kids)) return true;
if (adOnlyAtPath(b, kids)) return true;
if ((x.f === 1 || x.f === 3) && adBlock(b, kids)) return true;
return false;
}
function clean(b, s, e, depth, preFs) {
if (depth > 48 || !has(null, s, e)) return null;
const fs = preFs || parse(b, s, e);
if (!fs) return null;
const edits = new Map();
for (let i = 0; i < fs.length; i++) {
const x = fs[i];
if (x.w !== 2 || x.e - x.vs < 2 || !has(null, x.vs, x.e)) continue;
const kids = parse(b, x.vs, x.e);
if (!kids || !kids.length) continue;
if (isAdElement(b, x, kids)) { edits.set(x, DROP); continue; }
const r = clean(b, x.vs, x.e, depth + 1, kids);
if (r) edits.set(x, lenField(x.f, r));
}
return rebuild(b, s, e, fs, edits);
}
function transform(b, s, e) {
const hasPc = _hasAscii(b, s, e, "personal_center_page");
if (!ALL.length && !hasPc) return null;
const top = parse(b, s, e);
if (!top) return null;
if (hasPc) {
const f5 = top.find(x => x.f === 5 && x.w === 2 && _hasAscii(b, x.vs, x.e, "personal_center_page"));
if (f5) {
const edits = new Map();
for (const x of top) if (x.w === 2 && x !== f5 && _hasAscii(b, x.vs, x.e, "pb.AdFeed")) edits.set(x, DROP);
const cf5 = clean(b, f5.vs, f5.e, 1);
if (cf5) edits.set(f5, lenField(5, cf5));
if (edits.size) return rebuild(b, s, e, top, edits);
}
}
return clean(b, s, e, 0, top);
}
function onTrpcResponse(raw) {
let u8 = raw, gz = false;
if (u8[0] === 0x1f && u8[1] === 0x8b) { u8 = gunzip(u8); gz = true; }
if (u8.length < 16 || u8[0] !== 0x09 || u8[1] !== 0x30) return null;
const total = u32(u8, 4), hl = (u8[8] << 8) | u8[9], he = 16 + hl;
if (total !== u8.length || he > total || total - he < 64) return null;
if (isChanList(u8, he)) { const rc = txChanFrame(u8); return rc ? (gz ? gzip(rc) : rc) : null; }
const headEnd = Math.min(total, he + 260);
if (_hasAscii(u8, he, headEnd, "pb.PBChannelListResponse") || _hasAscii(u8, he, headEnd, "pb.GetTabListRsp")) return null;
indexMarkers(u8, he, total);
const body = transform(u8, he, total);
if (!body) return null;
const out = concat([u8.subarray(0, he), body]);
put32(out, 4, out.length);
return gz ? gzip(out) : out;
}
function onRawPbResponse(raw) {
let u8 = raw, gz = false;
if (u8[0] === 0x1f && u8[1] === 0x8b) { u8 = gunzip(u8); gz = true; }
if (u8.length < 64 || u8[0] !== 0x0a) return null;
indexMarkers(u8, 0, u8.length);
const body = transform(u8, 0, u8.length);
if (!body) return null;
return gz ? gzip(body) : body;
}
function jHead(b, p) {
const c = b[p]; let tag = c >> 4; const t = c & 15; p++;
if (tag === 15) tag = b[p++];
VP = p; return [tag, t];
}
function jInt(b, p) {
const h = jHead(b, p); p = VP; let v;
if (h[1] === 12) v = 0;
else if (h[1] === 0) { v = (b[p] << 24) >> 24; p += 1; }
else if (h[1] === 1) { v = ((b[p] << 24) >> 16) | b[p + 1]; p += 2; }
else if (h[1] === 2) { v = u32(b, p) | 0; p += 4; }
else if (h[1] === 3) { v = u32(b, p) * 4294967296 + u32(b, p + 4); p += 8; }
else throw new Error("jint");
VP = p; return v;
}
function jSkip(b, p, t, e) {
let q;
switch (t) {
case 0: q = p + 1; break;
case 1: q = p + 2; break;
case 2: case 4: q = p + 4; break;
case 3: case 5: q = p + 8; break;
case 6: q = p + 1 + b[p]; break;
case 7: q = p + 4 + u32(b, p); break;
case 8: case 9: {
const n = jInt(b, p) * (t === 8 ? 2 : 1); q = VP;
for (let i = 0; i < n; i++) { const h = jHead(b, q); q = jSkip(b, VP, h[1], e); }
break;
}
case 10: {
q = p;
for (;;) { const h = jHead(b, q); q = VP; if (h[1] === 11) break; q = jSkip(b, q, h[1], e); }
break;
}
case 11: case 12: q = p; break;
case 13: { jHead(b, p); const n = jInt(b, VP); q = VP + n; break; }
default: throw new Error("jtype");
}
if (q > e) throw new Error("jover");
return q;
}
function jFields(b, s, e) {
const out = []; let p = s;
while (p < e) {
const h = jHead(b, p), vs = VP;
if (h[1] === 11) throw new Error("jend");
const q = jSkip(b, vs, h[1], e);
out.push({ tag: h[0], t: h[1], s: p, vs: vs, e: q }); p = q;
}
return out;
}
function jHeadEnc(tag, t) { return tag < 15 ? [(tag << 4) | t] : [0xf0 | t, tag]; }
function jIntEnc(tag, v) {
if (v === 0) return new Uint8Array(jHeadEnc(tag, 12));
if (v >= -128 && v <= 127) return new Uint8Array(jHeadEnc(tag, 0).concat([v & 255]));
if (v >= -32768 && v <= 32767) return new Uint8Array(jHeadEnc(tag, 1).concat([(v >> 8) & 255, v & 255]));
return new Uint8Array(jHeadEnc(tag, 2).concat([(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]));
}
function jStrEnc(tag, d) {
if (d.length < 256) return concat([new Uint8Array(jHeadEnc(tag, 6).concat([d.length])), d]);
const h = new Uint8Array(jHeadEnc(tag, 7).concat([0, 0, 0, 0]));
put32(h, h.length - 4, d.length);
return concat([h, d]);
}
function jSimpleList(tag, d) { return concat([new Uint8Array(jHeadEnc(tag, 13).concat([0])), jIntEnc(0, d.length), d]); }
function jUtf8Str(b, x) { return x.t === 6 ? text(b, x.vs + 1, x.e) : (x.t === 7 ? text(b, x.vs + 4, x.e) : null); }
function jRebuild(b, s, e, fields, edits) {
const parts = []; let last = s, changed = false;
for (const x of fields) {
if (!edits.has(x)) continue;
parts.push(b.subarray(last, x.s));
const r = edits.get(x); if (r !== DROP) parts.push(r);
last = x.e; changed = true;
}
if (!changed) return null;
parts.push(b.subarray(last, e));
return concat(parts);
}
function fixPauseAd(b, s, e) {
const fs = jFields(b, s, e), edits = new Map();
const w = fs.find(x => x.tag === 1 && x.t === 10 && b[x.e - 1] === 0x0b);
if (w) {
const ws = jFields(b, w.vs, w.e - 1), l = ws.find(x => x.tag === 1 && x.t === 13);
if (l) {
jHead(b, l.vs); const n = jInt(b, VP), ds = VP;
if (ds + n === l.e && n > 0 && (_hasAscii(b, ds, l.e, "livemsg") || _hasAscii(b, ds, l.e, "ad_pause") || _hasAscii(b, ds, l.e, "pgdt"))) {
const we = new Map();
const c0 = ws.find(x => x.tag === 0 && (x.t === 0 || x.t === 1 || x.t === 2));
if (c0) we.set(c0, jIntEnc(0, 0));
let inner = null;
try { inner = jFields(b, ds, l.e); } catch (err) { inner = null; }
const list = inner && inner.find(x => x.tag === 0 && x.t === 9);
if (list && jInt(b, list.vs) > 0) {
we.set(l, jSimpleList(1, concat([new Uint8Array(jHeadEnc(0, 9)), jIntEnc(0, 0)])));
} else {
we.set(l, jSimpleList(1, new Uint8Array(0)));
}
edits.set(w, concat([b.subarray(w.s, w.vs), jRebuild(b, w.vs, w.e - 1, ws, we), new Uint8Array([0x0b])]));
}
}
}
const f8 = fs.find(x => x.tag === 8 && x.t === 10 && b[x.e - 1] === 0x0b);
if (f8 && _hasAscii(b, f8.vs, f8.e, '"aid"')) {
const f8s = jFields(b, f8.vs, f8.e - 1), ordList = f8s.find(x => x.tag === 0 && x.t === 9);
if (ordList && jInt(b, ordList.vs) > 0) {
const e8 = new Map(); e8.set(ordList, concat([new Uint8Array(jHeadEnc(0, 9)), jIntEnc(0, 0)]));
edits.set(f8, concat([b.subarray(f8.s, f8.vs), jRebuild(b, f8.vs, f8.e - 1, f8s, e8), new Uint8Array([0x0b])]));
}
}
return edits.size ? jRebuild(b, s, e, fs, edits) : null;
}
function fixSplash(b, s, e) {
if (!_hasAscii(b, s, e, "ad_splash") && !_hasAscii(b, s, e, "SpaServerData")) return null;
const fs = jFields(b, s, e), edits = new Map();
for (const x of fs) if ((x.tag === 2 || x.tag === 3 || x.tag === 4) && x.t === 9 && jInt(b, x.vs) > 0) edits.set(x, concat([new Uint8Array(jHeadEnc(x.tag, 9)), jIntEnc(0, 0)]));
return edits.size ? jRebuild(b, s, e, fs, edits) : null;
}
function pbVar(b, p) {
let r = 0, m = 1, x;
do { if (p >= b.length) throw new Error("pbvar"); x = b[p++]; r += (x & 127) * m; m *= 128; } while (x & 128 && m < 2 ** 63);
PV = p; return r;
}
var PV = 0;
function pbFields(b, s, e) {
const out = []; let p = s;
while (p < e) {
const fs = p, k = pbVar(b, p); p = PV; const f = Math.floor(k / 8), w = k % 8;
if (f === 0) throw new Error("pbf0");
let vs = p, ve, val = null;
if (w === 0) { val = pbVar(b, p); p = PV; ve = p; }
else if (w === 2) { const l = pbVar(b, p); vs = PV; ve = vs + l; if (ve > e) throw new Error("pblen"); p = ve; }
else if (w === 1) { ve = p + 8; p = ve; }
else if (w === 5) { ve = p + 4; p = ve; }
else throw new Error("pbw");
if (p > e) throw new Error("pbend");
out.push({ f, w, s: fs, e: p, vs, ve, val });
}
if (p !== e) throw new Error("pbtrail");
return out;
}
function pbVarEnc(v) { const o = []; do { let x = v % 128; v = Math.floor(v / 128); if (v > 0) x |= 128; o.push(x); } while (v > 0); return new Uint8Array(o); }
function pbLen(f, bytes) { return concat([pbVarEnc(f * 8 + 2), pbVarEnc(bytes.length), bytes]); }
function pbOne(b, list, f) { const x = list.filter(z => z.f === f); if (x.length !== 1) throw new Error("pbone" + f); return x[0]; }
function pbStr(b, x) { return ascii(b, x.vs, x.ve); }
function pbRebuild(b, s, e, fn) {
const parts = [];
for (const x of pbFields(b, s, e)) { const r = fn(x); if (r === undefined) parts.push(b.subarray(x.s, x.e)); else if (r !== null) parts.push(r); }
return concat(parts);
}
function ownSplashArg() {
if (typeof $argument === "object" && $argument !== null) {
return Boolean($argument.own_splash && $argument.own_splash !== "0" && $argument.own_splash !== "false");
}
return !/(?:^|&)own_splash=(?:0|false)(?:&|$)/.test(typeof $argument === "string" ? $argument : "");
}
function ownSplashReady() {
if (!ownSplashArg()) return false;
let t = 0; try { t = Number($persistentStore.read("txhd_own_splash_ts") || 0); } catch (err) { return false; }
return t > 0 && Date.now() - t >= 0 && Date.now() - t < 6 * 86400000;
}
function ownSplashMark(ok) { try { $persistentStore.write(ok ? String(Date.now()) : "0", "txhd_own_splash_ts"); } catch (err) {} }
function ownSplashOrder(b, o) {
const md5 = "8395b5f29fe4e2c62deccf51c736aa86", sha = "039ab23e4fb8c3fb56fb2633e3b1e8c85079ce9c25428be60f1e94320710780c";
const url = "http://pgdt.gtimg.cn/141/20204/snscosdownload/SZ/reserved/7478686473706c6173686c6f676f31380000008d00004eec?ck=" + md5 + "&m=" + md5 + "&sha256=" + sha + "&md5=" + md5;
let hit = 0;
const out = pbRebuild(b, o.vs, o.ve, x => {
if (x.f !== 2 || x.w !== 2) return undefined;
return pbLen(2, pbRebuild(b, x.vs, x.ve, y => {
if (y.f !== 2 || y.w !== 2) return undefined;
return pbLen(2, pbRebuild(b, y.vs, y.ve, z => {
if (z.w !== 2) return undefined;
if (z.f === 3) return null;
if (z.f === 4) return pbLen(4, concat([pbLen(1, new Uint8Array(0)), pbLen(2, new Uint8Array(0))]));
if (z.f !== 2) return undefined;
return pbLen(2, pbRebuild(b, z.vs, z.ve, q => {
if (q.f !== 3 || q.w !== 2) return undefined;
return pbLen(3, pbRebuild(b, q.vs, q.ve, r => {
if (r.f !== 1 || r.w !== 2) return undefined;
if (!/^https?:\/\//.test(pbStr(b, r))) throw new Error("ourl");
hit++; return pbLen(1, utf8(url));
}));
}));
}));
}));
});
if (hit !== 1) throw new Error("ohit" + hit);
return out;
}
function ownSplashL6(b, s6, e6) {
const l6 = pbFields(b, s6, e6);
const orders = l6.filter(x => x.f === 3 && x.w === 2), days = l6.filter(x => x.f === 1 && x.w === 2), sch = l6.filter(x => x.f === 2 && x.w === 2);
if (!orders.length || !days.length) throw new Error("o6");
const refIds = new Set();
const dayInfo = days.map(d => {
const fs = pbFields(b, d.vs, d.ve), e4 = fs.filter(x => x.f === 4 && x.w === 2), e5 = fs.filter(x => x.f === 5 && x.w === 2), dt = pbOne(b, fs, 1);
const ids = e4.map(x => pbStr(b, pbOne(b, pbFields(b, x.vs, x.ve), 1)));
ids.forEach(i => refIds.add(i));
return { d, dt, e4, e5, ids };
});
let tpl = null, tid = "";
for (const o of orders) {
const of = pbFields(b, o.vs, o.ve);
const id = pbStr(b, pbOne(b, pbFields(b, pbOne(b, of, 1).vs, pbOne(b, of, 1).ve), 1));
if (!refIds.has(id)) continue;
const c2 = of.find(x => x.f === 2 && x.w === 2); if (!c2) continue;
const c22 = pbFields(b, c2.vs, c2.ve).find(x => x.f === 2 && x.w === 2); if (!c22) continue;
const l22 = pbFields(b, c22.vs, c22.ve), t = l22.find(x => x.f === 1 && x.w === 0), cr = l22.find(x => x.f === 2 && x.w === 2);
if (!t || t.val !== 4 || !cr) continue;
const crl = pbFields(b, cr.vs, cr.ve), kind = crl.find(x => x.f === 2 && x.w === 0);
if (!kind || kind.val !== 1 || !crl.find(x => x.f === 3 && x.w === 2)) continue;
tpl = o; tid = id; break;
}
if (!tpl) throw new Error("otpl");
let t4 = null, t5 = null;
for (const di of dayInfo) { const i = di.ids.indexOf(tid); if (i >= 0 && di.e5.length === di.e4.length) { t4 = di.e4[i]; t5 = di.e5[i]; break; } }
if (!t4 || !t5) throw new Error("ot45");
const parts = [];
for (const di of dayInfo) parts.push(pbLen(1, concat([b.subarray(di.dt.s, di.dt.e), b.subarray(t4.s, t4.e), b.subarray(t5.s, t5.e)])));
if (sch.length) parts.push(pbLen(2, pbRebuild(b, sch[0].vs, sch[0].ve, x => (x.f === 1 && x.w === 2) ? pbLen(1, utf8(tid)) : undefined)));
parts.push(pbLen(3, ownSplashOrder(b, tpl)));
for (const x of l6) if (x.f !== 1 && x.f !== 2 && x.f !== 3) parts.push(b.subarray(x.s, x.e));
return concat(parts);
}
function emptySplashL6(b, s, e) {
const dayParts = [], seen = new Set();
if (e > s) {
  const l6 = pbFields(b, s, e);
  for (const d of l6) {
    if (d.f !== 1 || d.w !== 2) continue;
    const df = pbFields(b, d.vs, d.ve), dt = df.find(z => z.f === 1 && z.w === 2);
    if (dt && dt.ve > dt.vs) {
      const ds = text(b, dt.vs, dt.ve);
      if (ds && !seen.has(ds)) { seen.add(ds); dayParts.push(pbLen(1, b.subarray(dt.s, dt.e))); }
    }
  }
}
const baseMs = Date.now() + 8 * 3600 * 1000;
for (let off = -1; off <= 5; off++) {
  const iso = new Date(baseMs + off * 86400000).toISOString().slice(0, 10);
  if (!seen.has(iso)) { seen.add(iso); dayParts.push(pbLen(1, pbLen(1, utf8(iso)))); }
}
return concat(dayParts);
}
function onSplashPreload(u8) {
if (u8.length < 100 || u8[0] !== 0x09 || u8[1] !== 0x30) return null;
const total = u32(u8, 4), he = 16 + ((u8[8] << 8) | u8[9]);
if (total !== u8.length || he >= total) return null;
const top = pbFields(u8, he, total);
if (!top.length || top[0].f !== 2 || top[0].w !== 2) return null;
const l2 = pbFields(u8, top[0].vs, top[0].ve), f6 = l2.filter(x => x.f === 6 && x.w === 2);
let own6 = null;
if (f6.length === 1 && ownSplashArg()) { try { own6 = ownSplashL6(u8, f6[0].vs, f6[0].ve); } catch (err) { own6 = null; } }
const n6 = own6 || emptySplashL6(u8, f6.length ? f6[0].vs : 0, f6.length ? f6[0].ve : 0);
const kept = l2.filter(x => x.f !== 6 && (own6 || x.f !== 4)).map(x => u8.subarray(x.s, x.e));
kept.push(pbLen(6, n6));
const out = concat([u8.subarray(0, he), pbLen(2, concat(kept))]);
put32(out, 4, out.length);
ownSplashMark(!!own6);
return out;
}
function ownSplashEmpty(u8, he) {
const out = concat([u8.subarray(0, he), pbLen(2, new Uint8Array(0))]);
put32(out, 4, out.length);
return out;
}
function fixAdSdkConfig(b, s, e) {
const fs = jFields(b, s, e), jf = fs.find(x => x.tag === 1 && (x.t === 6 || x.t === 7));
if (!jf) return null;
const js = jUtf8Str(b, jf); if (!js) return null;
let o; try { o = JSON.parse(js); } catch (err) { return null; }
if (!o || typeof o !== "object" || !o.splashConfig) return null;
const sp = o.splashConfig;
const _own = ownSplashReady();
sp.splashAdClose = !_own;
sp.coldLaunchAdTotalTimeoutIntervalMS = _own ? 1900 : 0;
sp.hotLaunchAdTotalTimeoutIntervalMS = 0;
sp.splashRealtimePollTimeout = _own ? 300 : 0;
sp.enableColdLaunchContinueSelectSpa = false;
sp.enableHotLaunchContinueSelectSpa = false;
sp.enableParallelSelectLocalCPM = false;
sp.isRealTimeLocalOptimizing = false;
sp.isRealtimeBestOrderEnable = false;
sp.hotSplashRealtimePollTimeout = 0;
sp.splashPreloadTimeout = 15;
sp.splashPreloadDelay = 0;
sp.splashPreloadInterval = 15;
sp.splashShakeFactorX = "999";
sp.splashShakeFactorY = "999";
sp.splashShakeFactorZ = "999";
sp.splashCpmMaxRetrytimes = 0;
sp.splashRealtimePollMaxRetryTimes = 0;
sp.splashPreloadRetryTimes = 0;
if (!_own) { sp.enableLocalSelectionOptimize = false; sp.isLocalOptimizing = false; sp.videoDownloadStrategy = 0; }
sp.enableHotLaunchSplashAd = false;
sp.isLandscapeHotStartSplashOpen = false;
sp.enableNoCacheOnlineSelect = false;
sp.isSupportOnlineSelectCPD = false;
sp.isSupportMergeLongTermSplashAd = false;
sp.disableLocalOrderSelection = !_own;
sp.isQuicNetworkFrame = false;
sp.splashQuicStrategy = 0;
if (o.richMediaConfig && typeof o.richMediaConfig === "object") o.richMediaConfig.splashRichAdTimeoutInterval = 0;
if (o.pendantAdConfig && typeof o.pendantAdConfig === "object") { o.pendantAdConfig.openStatus = false; o.pendantAdConfig.showTimesPerDay = 0; o.pendantAdConfig.openPage = []; }
if (o.feedAdConfig && typeof o.feedAdConfig === "object") { o.feedAdConfig.enableFilterCachedFeedsAd = true; o.feedAdConfig.enableImmersiveAdFloatButton = false; }
if (o.focusAdConfig && typeof o.focusAdConfig === "object") { o.focusAdConfig.focusShakeFactorX = 999; o.focusAdConfig.focusShakeFactorY = 999; o.focusAdConfig.focusShakeFactorZ = 999; }
if (o.insideVideoAdConfig && typeof o.insideVideoAdConfig === "object") { o.insideVideoAdConfig.enableVideoCache = false; o.insideVideoAdConfig.maxVideoCacheCount = 0; o.insideVideoAdConfig.maxRewardAdCacheCount = 0; o.insideVideoAdConfig.insideShakeFactorX = "999"; o.insideVideoAdConfig.insideShakeFactorY = "999"; o.insideVideoAdConfig.insideShakeFactorZ = "999"; }
if (o.wvpConfig && typeof o.wvpConfig === "object") o.wvpConfig.enableLandingPagePreload = false;
if (o.templateConfig && typeof o.templateConfig === "object") o.templateConfig.enableSplashTemplate = false;
const edits = new Map(); edits.set(jf, jStrEnc(1, utf8(JSON.stringify(o))));
return jRebuild(b, s, e, fs, edits);
}
function patchNoQuicHd(js) {
let o; try { o = JSON.parse(js); } catch (x) { return null; }
const q = o && o.quic;
if (!q || typeof q !== "object" || (q.enabled === false && q.allPbReqEnabled === false && q.allJceReqEnabled === false)) return null;
q.enabled = false; q.allPbReqEnabled = false; q.allJceReqEnabled = false;
return JSON.stringify(o);
}
function patchNoPreResolveHd(js) {
let o; try { o = JSON.parse(js); } catch (x) { return null; }
if (!o || typeof o !== "object" || Array.isArray(o) || (o.enablePreResolve === false && o.enableNac === false && o.enableHdns === false)) return null;
o.enablePreResolve = false; o.enableNac = false; o.enableHdns = false;
return JSON.stringify(o);
}
const AB_PATCH_HD = { ios_nx_netframework_compatible: patchNoQuicHd, ios_nx_netframework_compatible_bbtf: patchNoQuicHd, network_resolve_config: patchNoPreResolveHd };
const AB_RAW_OVERRIDES_HD = {
  iqad_splash_cold_launch_total_timeout_interval_ms: "0",
  iqad_splash_hot_launch_total_timeout_interval_ms: "0",
  iqad_splash_real_time_pull_cold_hold_time: "0",
  iqad_splash_real_time_pull_hot_hold_time: "0",
  iqad_splash_local_logic_cold_reserve_time: "0",
  iqad_splash_local_logic_hot_reserve_time: "0",
  iqad_splash_enable_mosaic_engine: "0",
  iqad_splash_dynamic_native_render_template_id_list: '{"cold":[],"hot":[]}',
  iqad_splash_out_launch_from_match_rules: "[]",
  iqad_splash_pip_hot_splash_config: '{"forbid_pip_hot_splash":1,"min_background_time":99999999}',
  iqad_splash_best_order_download: "0",
  iqad_splash_longterm_order_max_size_normal: "0",
  iqad_splash_longterm_order_max_size_lower: "0",
  iqad_common_try_to_use_quic: "0",
  iqad_splash_enable_save_quic_cert: "0",
  iqad_splash_quic_default_ip: "",
  iqad_splash_quic_connect_timeout: "0",
  iqad_splash_quic_total_timeout: "0",
  iqad_splash_quic_idle_timeout: "0",
  iqad_common_can_use_quic_with_302_redirect_domains: "[]",
  iqad_common_can_use_quic_without_302_redirect_domains: "[]",
  qad_feed_focus_shake_factor_config: '{"shakeFactorX":999,"shakeFactorY":999,"shakeFactorZ":999}',
  iqad_feed_immersive_pendant_show_times_per_day: "0",
  iqad_feed_immersive_pendant_open_page: "[]"
};
const AB_TOGGLE_OVERRIDES_HD = {
  iqad_splash_forbid_splash: 2,
  iqad_common_enable_clean_ad_cache: 2,
  iqad_splash_use_pb_request: 1,
  iqad_splash_pb_request_force_quic: 1,
  iqad_splash_pb_quic_use_cached_ip: 1,
  iqad_splash_use_pb_quic_default_ip: 1,
  iqad_splash_enable_quic_preconnect: 1,
  iqad_common_delay_cgi_quic_register_after_splash: 1,
  iqad_splash_enable_use_mosaic_custom_player: 1,
  iqad_splash_enable_preload_splash_container_view: 1,
  iqad_splash_enable_pre_set_splash_window_level: 1,
  iqad_splash_hot_splash_show_when_enter_foreground: 1,
  iqad_reward_enable_show_pendant_in_immersive_list: 1,
  iqad_feed_detail_page_enable_kmm_ad: 1,
  iqad_feed_detail_page_enable_kmm_pad_ad: 1
};
function onAbConfig(raw) {
let u8 = raw, gz = false;
if (u8[0] === 0x1f && u8[1] === 0x8b) { u8 = gunzip(u8); gz = true; }
const top = parse(u8, 0, u8.length);
if (!top || !top.some(x => x.f === 1 && x.w === 0 && x.v === 100) || !top.some(x => x.f === 3 && x.w === 2)) return null;
const KEY = "simple_mode_config", kb = utf8(KEY);
const ed = new Map();
let found = false;
for (const x of top) {
if (x.f !== 3 || x.w !== 2) continue;
const ef = parse(u8, x.vs, x.e), k = ef && ef.find(z => z.f === 1 && z.w === 2), v = ef && ef.find(z => z.f === 2 && z.w === 2);
const key = k && v ? ascii(u8, k.vs, k.e) : null;
if (!key) continue;
if (key === KEY) {
  found = true;
  const vf = parse(u8, v.vs, v.e), j = vf && vf.find(z => z.f === 1 && z.w === 2);
  if (!j) continue;
  let o; try { o = JSON.parse(text(u8, j.vs, j.e)); } catch (err) { o = null; }
  if (!o || typeof o !== "object") continue;
  const lc = o.launch_config && typeof o.launch_config === "object" ? o.launch_config : {};
  if (o.enable === 1 && lc.enable === 1 && lc.delay_create_tab_enable === 1) continue;
  o.enable = 1; lc.enable = 1; lc.delay_create_tab_enable = 1;
  if (typeof lc.delay_create_tab_whitelist !== "string") lc.delay_create_tab_whitelist = "";
  o.launch_config = lc;
  const vm = new Map(); vm.set(j, lenField(1, utf8(JSON.stringify(o))));
  const em = new Map(); em.set(v, lenField(2, rebuild(u8, v.vs, v.e, vf, vm)));
  ed.set(x, lenField(3, rebuild(u8, x.vs, x.e, ef, em)));
} else if (Object.prototype.hasOwnProperty.call(AB_PATCH_HD, key)) {
  const vf = parse(u8, v.vs, v.e), j = vf && vf.find(z => z.f === 1 && z.w === 2);
  if (!j) continue;
  const js = text(u8, j.vs, j.e), nj = js ? AB_PATCH_HD[key](js) : null;
  if (!nj) continue;
  const vm = new Map(); vm.set(j, lenField(1, utf8(nj)));
  const em = new Map(); em.set(v, lenField(2, rebuild(u8, v.vs, v.e, vf, vm)));
  ed.set(x, lenField(3, rebuild(u8, x.vs, x.e, ef, em)));
} else if (Object.prototype.hasOwnProperty.call(AB_RAW_OVERRIDES_HD, key)) {
  const vf = parse(u8, v.vs, v.e), j = vf && vf.find(z => z.f === 1 && z.w === 2);
  const wantStr = AB_RAW_OVERRIDES_HD[key], curStr = j ? text(u8, j.vs, j.e) : null;
  if (curStr === wantStr) continue;
  const wb = utf8(wantStr);
  let nv;
  if (j && vf) { const vm = new Map(); vm.set(j, lenField(1, wb)); nv = rebuild(u8, v.vs, v.e, vf, vm); }
  else { nv = concat([lenField(1, wb), u8.subarray(v.vs, v.e)]); }
  const em = new Map(); em.set(v, lenField(2, nv));
  ed.set(x, lenField(3, rebuild(u8, x.vs, x.e, ef, em)));
}
}
let out = rebuild(u8, 0, u8.length, top, ed);
if (!found) {
const js = JSON.stringify({ enable: 1, launch_config: { enable: 1, delay_create_tab_enable: 1, delay_create_tab_whitelist: "" }, feature_config: { enable: 0, tab_bar_cut_enable: 0, tab_bar_cut_whitelist: "" } });
out = concat([out || u8, lenField(3, concat([lenField(1, kb), lenField(2, concat([lenField(1, utf8(js)), ev(16), ev(11276), lenField(4, kb)]))]))]);
}
if (!out) return null;
return gz ? gzip(out) : out;
}
function onAbToggle(raw) {
let u8 = raw, gz = false;
if (u8[0] === 0x1f && u8[1] === 0x8b) { u8 = gunzip(u8); gz = true; }
if (!_hasAscii(u8, 0, u8.length, "iqad_")) return null;
const top = parse(u8, 0, u8.length);
if (!top || !top.some(x => x.f === 1 && x.w === 0 && x.v === 100)) return null;
const ed = new Map();
let sawForbid = false;
for (const x of top) {
  if (x.f !== 3 || x.w !== 2) continue;
  const ef = parse(u8, x.vs, x.e), k = ef && ef.find(z => z.f === 1 && z.w === 2), v = ef && ef.find(z => z.f === 2 && z.w === 2);
  const key = k && v ? ascii(u8, k.vs, k.e) : null;
  if (!key || !Object.prototype.hasOwnProperty.call(AB_TOGGLE_OVERRIDES_HD, key)) continue;
  if (key === "iqad_splash_forbid_splash") sawForbid = true;
  const want = AB_TOGGLE_OVERRIDES_HD[key];
  const vf = parse(u8, v.vs, v.e), f2 = vf && vf.find(z => z.f === 2 && z.w === 0), f3 = vf && vf.find(z => z.f === 3 && z.w === 2);
  if (f2 && f2.v === want && !f3) continue;
  const kb2 = u8.subarray(k.vs, k.e);
  ed.set(x, lenField(3, concat([lenField(1, kb2), lenField(2, concat([lenField(1, kb2), ev(16), ev(want), ev(32), ev(48)]))])));
}
let out = rebuild(u8, 0, u8.length, top, ed);
if (!sawForbid) {
  const fb = utf8("iqad_splash_forbid_splash");
  out = concat([out || u8, lenField(3, concat([lenField(1, fb), lenField(2, concat([lenField(1, fb), ev(16), ev(2), ev(32), ev(48)]))]))]);
}
if (!out) return null;
return gz ? gzip(out) : out;
}
function onPbAccessRaw(raw, path) {
let u8 = raw, gz = false;
if (u8[0] === 0x1f && u8[1] === 0x8b) { u8 = gunzip(u8); gz = true; }
if (u8.length >= 16 && u8[0] === 0x09 && u8[1] === 0x30) {
  const sp = cleanIaccSplashTrpc(u8);
  if (sp) return gz ? gzip(sp) : sp;
  return onTrpcResponse(raw);
}
const isPreload = /\/GetSplashPreload$/i.test(path) || (u8.length > 200 && _hasAscii(u8, 0, Math.min(u8.length, 6000), "ad_report_params") && (_hasAscii(u8, 0, u8.length, "0-1440") || _hasAscii(u8, 0, u8.length, "#aid:")));
const isRealtime = !isPreload && (/\/GetSplashRealtimePoll$/i.test(path) || (_hasAscii(u8, 0, Math.min(u8.length, 1200), "lv_material_group=") && (_hasAscii(u8, 0, u8.length, "AdOpenAppAction") || _hasAscii(u8, 0, u8.length, "pgdt.gtimg.cn") || _hasAscii(u8, 0, u8.length, "adsmind."))));
if (isPreload || isRealtime) {
  const top = pbFields(u8, 0, u8.length);
  const hasTopF2 = top.length <= 4 && top.some(x => x.f === 2 && x.w === 2) && !top.some(x => x.f === 6 && x.w === 2);
  const wrapped = hasTopF2 ? u8 : pbLen(2, u8);
  const hdr = new Uint8Array(16); hdr[0] = 0x09; hdr[1] = 0x30;
  const fakeName = pbLen(7, utf8(isPreload ? "/trpc.business_splash.ad_ssp_splash.splashService/GetSplashPreload" : "/trpc.business_splash.ad_ssp_splash.splashService/GetSplashRealtimePoll"));
  const frame = concat([hdr, fakeName, wrapped]);
  put32(frame, 4, frame.length); frame[8] = (fakeName.length >> 8) & 255; frame[9] = fakeName.length & 255;
  const cleaned = cleanIaccSplashTrpc(frame);
  if (!cleaned) return isRealtime ? (gz ? gzip(new Uint8Array(0)) : new Uint8Array(0)) : null;
  const che = 16 + ((cleaned[8] << 8) | cleaned[9]), cbody = cleaned.subarray(che);
  if (hasTopF2) return gz ? gzip(cbody) : cbody;
  const ctop = pbFields(cbody, 0, cbody.length), cf2 = ctop.find(x => x.f === 2 && x.w === 2);
  const res = cf2 ? cbody.subarray(cf2.vs, cf2.ve) : new Uint8Array(0);
  return gz ? gzip(res) : res;
}
if (/\/(?:GetRewardPendant|GetFollowHeartRewardAdInfo|GetRewardEntranceInfo|GetFloatActivity|BatchQueryBizAdInfos|BatchPullDynamicVideoAdInfos|BatchPullBizAdInfosForWeb)$/i.test(path)) {
  const empty = new Uint8Array(0);
  return gz ? gzip(empty) : empty;
}
return onRawPbResponse(raw);
}
function cleanIaccSplashTrpc(u8) {
if (!u8 || u8.length < 60 || u8[0] !== 0x09 || u8[1] !== 0x30) return null;
const total = u32(u8, 4), he = 16 + ((u8[8] << 8) | u8[9]);
if (total !== u8.length || he >= total) return null;
if (_hasAscii(u8, 16, he, "GetSplashPreload") || (_hasAscii(u8, he, Math.min(total, he + 6000), "ad_report_params") && (_hasAscii(u8, he, total, "0-1440") || _hasAscii(u8, he, total, "#aid:")))) {
  const r = onSplashPreload(u8);
  return r || ownSplashEmpty(u8, he);
}
if (_hasAscii(u8, 16, he, "GetSplashRealtimePoll") || (_hasAscii(u8, he, Math.min(total, he + 1200), "lv_material_group=") && (_hasAscii(u8, he, total, "AdOpenAppAction") || _hasAscii(u8, he, total, "pgdt.gtimg.cn") || _hasAscii(u8, he, total, "adsmind.")))) {
  const top = pbFields(u8, he, total);
  if (!top || !top.length || top[0].f !== 2 || top[0].w !== 2) return ownSplashEmpty(u8, he);
  const l2 = pbFields(u8, top[0].vs, top[0].ve);
  if (!l2 || !l2.some(x => (x.f === 5 || x.f === 6 || x.f === 7) && x.ve > x.vs)) return null;
  const nl2 = concat(l2.filter(x => x.f !== 5 && x.f !== 6 && x.f !== 7).map(x => u8.subarray(x.s, x.e)));
  const out = concat([u8.subarray(0, he), pbLen(2, nl2)]);
  put32(out, 4, out.length);
  return out;
}
return null;
}
function onJce(b) {
const n = b.length;
if (n < 100 || b[0] !== 0x13 || u32(b, 1) !== n || b[n - 1] !== 0x03) return null;
const gz = find(b, [0x1f, 0x8b, 0x08], 60, Math.min(n, 140));
if (gz < 4) return null;
const cmd = (b[8] << 16) | (b[9] << 8) | b[10];
const fix =
cmd === 129196 ? fixPauseAd :
cmd === 129513 ? fixAdSdkConfig :
cmd === 129279 ? fixSplash : null;
const inner = gunzip(b.subarray(gz, n - 1)), m = inner.length;
if (u32(b, gz - 4) !== m || m < 18) return null;
if (inner[0] === 0x09 && inner[1] === 0x30) {
  const ni = cleanIaccSplashTrpc(inner);
  if (!ni) return null;
  const head = b.slice(0, gz); put32(head, gz - 4, ni.length);
  const out = concat([head, gzip(ni), new Uint8Array([0x03])]);
  put32(out, 1, out.length);
  return out;
}
if (!fix || inner[0] !== 0x26 || u32(inner, 1) !== m || inner[m - 1] !== 0x28) return null;
const top = jFields(inner, 16, m - 1), body = top.find(x => x.tag === 1 && x.t === 13);
if (!body) return null;
jHead(inner, body.vs); const bl = jInt(inner, VP), bs = VP;
if (bs + bl !== body.e) return null;
const nb = fix(inner, bs, bs + bl); if (!nb) return null;
const ni = concat([inner.subarray(0, body.s), jSimpleList(1, nb), inner.subarray(body.e, m)]);
put32(ni, 1, ni.length);
const head = b.slice(0, gz); put32(head, gz - 4, ni.length);
const out = concat([head, gzip(ni), new Uint8Array([0x03])]);
put32(out, 1, out.length);
return out;
}
try {
let r = null;
if (_host === "i.video.qq.com") r = onTrpcResponse(_b0);
else if (_isPbHost) r = onPbAccessRaw(_b0, _cleanPath);
else if (_host === "iacc.qq.com") r = onJce(_b0);
else if (_host === "bypass.video.qq.com") r = onRawPbResponse(_b0);
else if (_host === "config.ab.qq.com") r = _cleanPath.endsWith("/tab/GetTabToggle") ? onAbToggle(_b0) : onAbConfig(_b0);
if (!r) { _done({}); return; }
_done(typeof $task !== "undefined" ? { bodyBytes: toBuf(r) } : { body: r });
} catch (e) {
_done({});
}
})();
