#!/usr/bin/env node
/**
 * Upstream Surge-Modules -> Loon Plugins compiler & verifier.
 * Zero external dependencies (Node.js 20+).
 *
 * Behavior:
 * - Recursively scans upstream (including per-app subdirectories) for .plugin and .sgmodule files.
 * - If upstream already provides <Name>.plugin: preserve upstream's hand-tuned Loon plugin,
 *   rewrite homepage, icon (copied to assets/), and raw script-path URLs (copied to scripts/).
 * - If upstream only provides <Name>.sgmodule: compile into a Loon-native <Name>.plugin,
 *   generate companion scripts/<Name>.loon-mock.js for non-empty [Map Local] responses,
 *   and wrap paired JS with a non-invasive Loon compatibility shim ($argument object + Uint8Array + $persistentStore).
 * - Generate Loon-focused README.md and GitHub Pages index.html (loon://import?plugin=...).
 * - Verify mode (--verify): lint every generated .plugin, verify referenced scripts & assets exist,
 *   syntax-check every scripts/*.js, and run vm smoke tests on mock responders and wrapped scripts.
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";

const UPSTREAM_DEFAULT_REPO = "Hey-sayiwanna/Surge-Modules";
const MANIFEST_FILE = ".loon-manifest.json";

function parseCliArgs(argv) {
  const opts = {
    verify: false,
    clean: false,
    src: ".",
    out: ".",
    repo: process.env.GITHUB_REPOSITORY || "reova/Surge-Modules",
    branch: process.env.GITHUB_REF_NAME || "main",
    upstreamRepo: UPSTREAM_DEFAULT_REPO,
    upstreamBranch: "main",
    upstreamSha: "",
    upstreamDate: "",
    upstreamMsg: "",
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--verify") opts.verify = true;
    else if (a === "--clean") opts.clean = true;
    else if (a === "--src") opts.src = argv[++i];
    else if (a === "--out") opts.out = argv[++i];
    else if (a === "--repo") opts.repo = argv[++i];
    else if (a === "--branch") opts.branch = argv[++i];
    else if (a === "--upstream-repo") opts.upstreamRepo = argv[++i];
    else if (a === "--upstream-branch") opts.upstreamBranch = argv[++i];
    else if (a === "--upstream-sha") opts.upstreamSha = argv[++i];
    else if (a === "--upstream-date") opts.upstreamDate = argv[++i];
    else if (a === "--upstream-msg") opts.upstreamMsg = argv[++i];
    else throw new Error(`Unknown argument: ${a}`);
  }
  return opts;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function sanitizeLoonParamText(str) {
  return String(str || "")
    .replace(/\r?\n/g, " ")
    .replace(/,/g, "，")
    .trim();
}

function rawBaseUrl(repo, branch) {
  return `https://raw.githubusercontent.com/${repo}/${branch}`;
}

function walkFiles(dir, baseDir = dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === ".git" || e.name === ".github" || e.name === "node_modules") continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      walkFiles(full, baseDir, acc);
    } else if (e.isFile()) {
      acc.push({
        name: e.name,
        fullPath: full,
        relPath: path.relative(baseDir, full).split(path.sep).join("/"),
      });
    }
  }
  return acc;
}

function safeDecodePath(p) {
  try {
    return decodeURIComponent(p);
  } catch {
    return p;
  }
}

function parseSections(content) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const meta = {};
  const sections = [];
  let current = null;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!current && trimmed.startsWith("#!")) {
      const m = trimmed.match(/^#!([A-Za-z0-9_-]+)\s*=\s*(.*)$/);
      if (m) {
        meta[m[1].toLowerCase()] = m[2].trim();
        continue;
      }
    }
    const secMatch = trimmed.match(/^\[([^\]]+)\]$/);
    if (secMatch) {
      current = { name: secMatch[1].trim(), lines: [] };
      sections.push(current);
      continue;
    }
    if (current) {
      current.lines.push(rawLine);
    }
  }
  return { meta, sections };
}

function getSection(sections, nameLower) {
  return sections.find((s) => s.name.toLowerCase() === nameLower) || null;
}

function tokenizeLine(line) {
  const tokens = [];
  let i = 0;
  const n = line.length;
  while (i < n) {
    while (i < n && /\s/.test(line[i])) i++;
    if (i >= n) break;
    let raw = "";
    let inQuote = false;
    while (i < n) {
      const ch = line[i];
      if (inQuote) {
        raw += ch;
        if (ch === "\\" && i + 1 < n) {
          i++;
          raw += line[i];
        } else if (ch === '"') {
          inQuote = false;
        }
        i++;
      } else {
        if (/\s/.test(ch)) break;
        if (ch === '"') inQuote = true;
        raw += ch;
        i++;
      }
    }
    tokens.push(raw);
  }
  return tokens;
}

function unquoteSurgeString(val) {
  const s = val.trim();
  if (s.startsWith('"') && s.endsWith('"')) {
    try {
      return JSON.parse(s);
    } catch {
      return s.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    }
  }
  return s;
}

const SURGE_SCRIPT_KEYS = new Set([
  "type",
  "pattern",
  "requires-body",
  "binary-body-mode",
  "max-size",
  "timeout",
  "engine",
  "argument",
  "script-path",
  "script-update-interval",
  "cronexp",
  "wake-system",
  "debug",
  "ability",
]);

function parseSurgeScriptLine(line) {
  const eqIdx = line.indexOf("=");
  if (eqIdx <= 0) return null;
  const name = line.slice(0, eqIdx).trim();
  const rhs = line.slice(eqIdx + 1).trim();

  const params = {};
  let i = 0;
  const n = rhs.length;
  let inQuote = false;
  let currentKey = "";
  let currentVal = "";
  let readingKey = true;

  const commit = () => {
    if (currentKey) {
      params[currentKey.trim()] = currentVal.trim();
    }
    currentKey = "";
    currentVal = "";
    readingKey = true;
  };

  while (i < n) {
    const ch = rhs[i];
    if (readingKey) {
      if (ch === "=") {
        readingKey = false;
        i++;
        continue;
      }
      currentKey += ch;
      i++;
      continue;
    }

    if (inQuote) {
      currentVal += ch;
      if (ch === "\\" && i + 1 < n) {
        i++;
        currentVal += rhs[i];
      } else if (ch === '"') {
        inQuote = false;
      }
      i++;
      continue;
    }

    if (ch === '"' && currentVal.trim() === "") {
      inQuote = true;
      currentVal += ch;
      i++;
      continue;
    }

    if (ch === ",") {
      const rest = rhs.slice(i + 1);
      const km = rest.match(/^\s*([a-z-]+)\s*=/);
      if (km && SURGE_SCRIPT_KEYS.has(km[1])) {
        commit();
        i++;
        continue;
      }
    }

    currentVal += ch;
    i++;
  }
  commit();
  return { name, params };
}

function convertSurgeRuleLine(line) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) return trimmed;

  let out = trimmed
    .replace(/,extended-matching(?=[,)])/g, "")
    .replace(/,extended-matching$/g, "")
    .replace(/,pre-matching(?=[,)])/g, "")
    .replace(/,pre-matching$/g, "");

  out = out.replace(/,(?:REJECT-DROP|REJECT-TINYGIF)(?=,|$)/g, ",REJECT");
  return out;
}

function parseSurgeArguments(meta) {
  const rawArgs = meta["arguments"];
  if (!rawArgs) return [];
  const rawDesc = meta["arguments-desc"] || "";
  const descLines = rawDesc.split(/\\n/).map((s) => s.trim()).filter(Boolean);
  const descMap = new Map();
  for (const dl of descLines) {
    const m = dl.match(/^(?:\d+\.\s*)?([^:：]+)\s*[:：]\s*(.+)$/);
    if (m) {
      descMap.set(m[1].trim(), m[2].trim());
    }
  }

  const parsed = [];
  for (const part of rawArgs.split(",")) {
    const idx = part.indexOf(":");
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const defVal = part.slice(idx + 1).trim();
    if (!key) continue;
    if (key === "engine" || key === "脚本引擎") continue;

    const fullDesc = descMap.get(key) || "";
    const isBool =
      (defVal === "0" || defVal === "1" || defVal === "true" || defVal === "false") &&
      (fullDesc === "" || /[（(][^）)]*(?:0=|1=)/.test(fullDesc) || /^是否/.test(fullDesc));

    let tag = key;
    if (fullDesc) {
      const head = fullDesc.split(/[（(]/)[0].replace(/^是否/, "").trim();
      if (head && head.length <= 20) tag = head;
    }

    parsed.push({
      key,
      defVal,
      isBool,
      boolDefault: defVal === "1" || defVal === "true",
      tag: sanitizeLoonParamText(tag),
      desc: sanitizeLoonParamText(fullDesc || key),
    });
  }
  return parsed;
}

function extractScriptFilename(scriptPath) {
  if (!scriptPath) return null;
  const clean = scriptPath.trim().replace(/^["']|["']$/g, "");
  try {
    const u = new URL(clean);
    return path.posix.basename(safeDecodePath(u.pathname));
  } catch {
    return path.posix.basename(safeDecodePath(clean));
  }
}

function isUpstreamRawUrl(url, upstreamRepo) {
  if (!url) return false;
  const escaped = upstreamRepo.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`^https://raw\\.githubusercontent\\.com/${escaped}/[^/]+/`, "i").test(url.trim());
}

function detectSystem(baseName, meta) {
  const hay = `${baseName} ${meta.name || ""} ${meta.desc || ""}`;
  if (/iPad/i.test(baseName) || /专为\s*iPad/i.test(hay)) return "iPadOS";
  if (/TencentVideoAdBlock/i.test(baseName)) return "iOS";
  return "iOS,iPadOS";
}

function detectTag(baseName, meta) {
  const hay = `${baseName} ${meta.name || ""} ${meta.category || ""}`;
  if (/直连|分流|Direct/i.test(hay)) return "分流";
  return "去广告";
}

function wrapJsForLoon(jsSource, { hasArgs, isBinary, normalizeEmptyStore }) {
  const alreadyHandlesObjArg = /typeof\s+\$argument\s*===\s*["']object["']/.test(jsSource);
  const alreadyNormsU8 = /byteOffset\s*===\s*0/.test(jsSource);
  const needArgShim = hasArgs && !alreadyHandlesObjArg;
  const needBinaryShim = isBinary && !alreadyNormsU8;
  const needStoreShim = normalizeEmptyStore && /\$persistentStore/.test(jsSource);

  if (!needArgShim && !needBinaryShim && !needStoreShim) {
    return { code: jsSource, wrapped: false };
  }

  const shimLines = [
    "// [Auto-generated Loon compatibility wrapper — upstream script preserved verbatim below]",
    "((__loonDone, __loonArg, __loonStore) => {",
  ];

  if (needArgShim) {
    shimLines.push(
      '  const $argument = (typeof __loonArg === "object" && __loonArg !== null)',
      '    ? Object.entries(__loonArg).map(([k, v]) => encodeURIComponent(k) + "=" + encodeURIComponent(typeof v === "boolean" ? (v ? "1" : "0") : String(v))).join("&")',
      "    : __loonArg;"
    );
  } else {
    shimLines.push("  const $argument = __loonArg;");
  }

  if (needBinaryShim) {
    shimLines.push(
      "  const $done = (o) => {",
      "    if (o && o.body instanceof Uint8Array && (o.body.byteOffset !== 0 || o.body.byteLength !== o.body.buffer.byteLength)) {",
      "      o = Object.assign({}, o, { body: new Uint8Array(o.body) });",
      "    }",
      "    return __loonDone(o);",
      "  };"
    );
  } else {
    shimLines.push("  const $done = __loonDone;");
  }

  if (needStoreShim) {
    shimLines.push(
      '  const $persistentStore = (typeof __loonStore !== "undefined" && __loonStore)',
      "    ? {",
      "        read: (k) => __loonStore.read(k),",
      '        write: (v, k) => __loonStore.write(v === "" || v == null ? null : String(v), k),',
      "      }",
      "    : __loonStore;"
    );
  }

  const footerCall = needStoreShim
    ? '})($done, typeof $argument !== "undefined" ? $argument : undefined, typeof $persistentStore !== "undefined" ? $persistentStore : undefined);'
    : '})($done, typeof $argument !== "undefined" ? $argument : undefined);';

  const code = `${shimLines.join("\n")}\n${jsSource.trimEnd()}\n${footerCall}\n`;
  return { code, wrapped: true };
}

function generateMockResponderJs(moduleName, mockEntries) {
  const serialized = mockEntries
    .map((m) => {
      return `    { re: new RegExp(${JSON.stringify(m.pattern)}), status: ${m.status}, headers: ${JSON.stringify(m.headers)}, body: ${JSON.stringify(m.body)} }`;
    })
    .join(",\n");

  return `// Auto-generated Loon Map Local responder for ${moduleName}
(() => {
  const url = (typeof $request !== "undefined" && $request && $request.url) || "";
  const RULES = [
${serialized}
  ];
  for (const r of RULES) {
    if (r.re.test(url)) {
      return $done({ response: { status: r.status, headers: r.headers, body: r.body } });
    }
  }
  return $done({});
})();
`;
}

function rewriteIconIfUpstream(baseName, iconUrl, opts, referencedAssets) {
  if (!iconUrl) return "";
  const targetRaw = rawBaseUrl(opts.repo, opts.branch);
  const escapedUpstream = opts.upstreamRepo.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const rawAssetUrlRe = new RegExp(
    `^https://raw\\.githubusercontent\\.com/${escapedUpstream}/[^/\\s,]+/([^\\s,]+\\.(?:png|jpg|jpeg|webp|svg|ico))$`,
    "i"
  );
  const am = iconUrl.trim().match(rawAssetUrlRe);
  if (!am) return iconUrl.trim();
  const srcRelPath = safeDecodePath(am[1]);
  const ext = path.posix.extname(srcRelPath).toLowerCase() || ".png";
  const assetFile = `${baseName}${ext}`;
  referencedAssets.set(assetFile, { srcRelPath });
  return `${targetRaw}/assets/${assetFile}`;
}

function adaptUpstreamPlugin(baseName, rawContent, opts, referencedScripts, referencedAssets) {
  const targetRaw = rawBaseUrl(opts.repo, opts.branch);
  const forkHomepage = `https://github.com/${opts.repo}`;
  const escapedUpstream = opts.upstreamRepo.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const rawJsUrlRe = new RegExp(
    `https://raw\\.githubusercontent\\.com/${escapedUpstream}/[^/\\s,]+/([^\\s,]+\\.js)`,
    "gi"
  );

  const lines = rawContent.replace(/\r\n/g, "\n").split("\n");
  const meta = {};
  const outLines = [];

  for (const line of lines) {
    const m = line.match(/^#!([A-Za-z0-9_-]+)\s*=\s*(.*)$/);
    if (m) {
      const k = m[1].toLowerCase();
      const v = m[2].trim();
      if (k === "homepage") {
        meta[k] = forkHomepage;
        outLines.push(`#!homepage = ${forkHomepage}`);
        continue;
      }
      if (k === "icon") {
        const newIcon = rewriteIconIfUpstream(baseName, v, opts, referencedAssets);
        meta[k] = newIcon;
        outLines.push(`#!icon = ${newIcon}`);
        continue;
      }
      meta[k] = v;
      outLines.push(line);
      continue;
    }

    const replaced = line.replace(rawJsUrlRe, (_full, relPath) => {
      const decodedRel = safeDecodePath(relPath);
      const filename = path.posix.basename(decodedRel);
      referencedScripts.set(filename, {
        srcRelPath: decodedRel,
        source: "upstream-plugin",
        hasArgs: false,
        isBinary: false,
        normalizeEmptyStore: false,
      });
      return `${targetRaw}/scripts/${filename}`;
    });
    outLines.push(replaced);
  }

  return {
    baseName,
    pluginFile: `${baseName}.plugin`,
    origin: "upstream-plugin",
    name: meta.name || baseName,
    desc: meta.desc || "",
    icon: meta.icon || "",
    system: meta.system || "iOS,iPadOS",
    tag: meta.tag || "去广告",
    date: meta.date || opts.upstreamDate || new Date().toISOString().slice(0, 10),
    content: outLines.join("\n").trimEnd() + "\n",
    mockJsFile: null,
    mockJsCode: null,
  };
}

function compileSgmoduleToLoon(baseName, rawContent, opts, referencedScripts, referencedAssets) {
  const { meta, sections } = parseSections(rawContent);
  const targetRaw = rawBaseUrl(opts.repo, opts.branch);
  const forkHomepage = `https://github.com/${opts.repo}`;
  const dateStr = meta.date || opts.upstreamDate || new Date().toISOString().slice(0, 10);
  const system = detectSystem(baseName, meta);
  const tag = detectTag(baseName, meta);
  const versionSuffix = meta.version ? ` v${meta.version}` : "";
  const name = meta.name || baseName;
  const desc = meta.desc
    ? `由上游 Surge 模块 ${baseName}${versionSuffix} 自动编译为 Loon 插件：${meta.desc}`
    : `由上游 Surge 模块 ${baseName}${versionSuffix} 自动编译为 Loon 插件。`;
  const icon = meta.icon ? rewriteIconIfUpstream(baseName, meta.icon, opts, referencedAssets) : "";

  const out = [];
  out.push(`#!name = ${name}`);
  out.push(`#!desc = ${desc}`);
  out.push(`#!author = ${meta.author || "Hey-sayiwanna"}`);
  out.push(`#!homepage = ${forkHomepage}`);
  if (icon) out.push(`#!icon = ${icon}`);
  out.push(`#!system = ${system}`);
  out.push(`#!date = ${dateStr}`);
  out.push(`#!tag = ${tag}`);

  const parsedArgs = parseSurgeArguments(meta);
  if (parsedArgs.length > 0) {
    out.push("");
    out.push("[Argument]");
    for (const arg of parsedArgs) {
      if (arg.isBool) {
        out.push(`${arg.key} = switch,${arg.boolDefault ? "true" : "false"},tag=${arg.tag},desc=${arg.desc}`);
      } else {
        out.push(`${arg.key} = input,"${arg.defVal.replace(/"/g, '\\"')}",tag=${arg.tag},desc=${arg.desc}`);
      }
    }
  }

  const mitmSec = getSection(sections, "mitm");
  const mitmHostnames = [];
  let autoQuicBlock = false;
  if (mitmSec) {
    for (const rawLine of mitmSec.lines) {
      const t = rawLine.trim();
      if (!t || t.startsWith("#")) continue;
      const hm = t.match(/^hostname\s*=\s*(.+)$/i);
      if (hm) {
        const cleaned = hm[1].replace(/%(?:APPEND|INSERT)%/gi, "").trim();
        for (const h of cleaned.split(",")) {
          const host = h.trim();
          if (host && !mitmHostnames.includes(host)) mitmHostnames.push(host);
        }
      } else if (/^auto-quic-block\s*=\s*true$/i.test(t)) {
        autoQuicBlock = true;
      }
    }
  }

  const ruleSec = getSection(sections, "rule");
  const existingRuleLines = ruleSec ? ruleSec.lines.map(convertSurgeRuleLine) : [];
  const existingRuleSet = new Set(existingRuleLines.map((l) => l.trim()));
  const ruleLines = [];
  if (autoQuicBlock && mitmHostnames.length > 0) {
    const quicToAdd = [];
    for (const h of mitmHostnames) {
      if (h.startsWith("-")) continue;
      const candidate = h.startsWith("*.")
        ? `AND,((DOMAIN-SUFFIX,${h.slice(2)}),(PROTOCOL,QUIC)),REJECT`
        : `AND,((DOMAIN,${h}),(PROTOCOL,QUIC)),REJECT`;
      if (!existingRuleSet.has(candidate)) quicToAdd.push(candidate);
    }
    if (quicToAdd.length > 0) {
      ruleLines.push("# 阻断已纳入 MitM 域名的 QUIC（防止 HTTP/3 绕过解密）");
      ruleLines.push(...quicToAdd);
      ruleLines.push("");
    }
  }
  ruleLines.push(...existingRuleLines);
  const trimmedRuleLines = trimBlankEdges(ruleLines);
  if (trimmedRuleLines.length > 0) {
    out.push("");
    out.push("[Rule]");
    out.push(...trimmedRuleLines);
  }

  const rewriteLines = [];

  const headerRewriteSec = getSection(sections, "header rewrite");
  if (headerRewriteSec) {
    const groupedHeaderDel = new Map();
    const order = [];
    for (const rawLine of headerRewriteSec.lines) {
      const t = rawLine.trim();
      if (!t || t.startsWith("#")) continue;
      const tokens = tokenizeLine(t);
      let scope = "http-request";
      let idx = 0;
      if (tokens[0] === "http-request" || tokens[0] === "http-response") {
        scope = tokens[0];
        idx = 1;
      }
      const pattern = tokens[idx];
      const action = tokens[idx + 1];
      const headerName = tokens[idx + 2];
      if (pattern && action === "header-del" && headerName) {
        const loonAction = scope === "http-response" ? "response-header-del" : "header-del";
        const key = `${pattern}\0${loonAction}`;
        if (!groupedHeaderDel.has(key)) {
          groupedHeaderDel.set(key, { pattern, loonAction, headers: [] });
          order.push(key);
        }
        const entry = groupedHeaderDel.get(key);
        if (!entry.headers.includes(headerName)) entry.headers.push(headerName);
      } else if (pattern && action && headerName) {
        const rest = tokens.slice(idx + 2).join(" ");
        const loonAction = scope === "http-response" ? `response-${action}` : action;
        rewriteLines.push(`${pattern} ${loonAction} ${rest}`);
      }
    }
    for (const key of order) {
      const { pattern, loonAction, headers } = groupedHeaderDel.get(key);
      rewriteLines.push(`${pattern} ${loonAction} ${headers.join(" ")}`);
    }
  }

  const urlRewriteSec = getSection(sections, "url rewrite");
  if (urlRewriteSec) {
    for (const rawLine of urlRewriteSec.lines) {
      const t = rawLine.trim();
      if (!t) continue;
      if (t.startsWith("#")) {
        rewriteLines.push(t);
        continue;
      }
      const tokens = tokenizeLine(t);
      if (tokens.length >= 3 && tokens[1] === "-") {
        let act = tokens[2].toLowerCase();
        if (act === "reject-tinygif") act = "reject-img";
        rewriteLines.push(`${tokens[0]} ${act}`);
      } else if (tokens.length >= 3 && /^(302|307|header)$/i.test(tokens[2])) {
        rewriteLines.push(`${tokens[0]} ${tokens[2].toLowerCase()} ${tokens[1]}`);
      } else if (tokens.length === 2) {
        rewriteLines.push(`${tokens[0]} ${tokens[1]}`);
      }
    }
  }

  const mockEntries = [];
  const mapLocalSec = getSection(sections, "map local");
  if (mapLocalSec) {
    for (const rawLine of mapLocalSec.lines) {
      const t = rawLine.trim();
      if (!t || t.startsWith("#")) continue;
      const tokens = tokenizeLine(t);
      const pattern = tokens[0];
      const kv = {};
      for (let i = 1; i < tokens.length; i++) {
        const eq = tokens[i].indexOf("=");
        if (eq > 0) {
          kv[tokens[i].slice(0, eq).toLowerCase()] = tokens[i].slice(eq + 1);
        }
      }
      const dataType = (kv["data-type"] || "text").toLowerCase();
      const status = Number(kv["status-code"] || 200);
      if (dataType === "tiny-gif") {
        rewriteLines.push(`${pattern} reject-img`);
        continue;
      }
      const body = kv["data"] !== undefined ? unquoteSurgeString(kv["data"]) : "";
      const trimmedBody = body.trim();
      if (status === 200 && trimmedBody === "{}") {
        rewriteLines.push(`${pattern} reject-dict`);
        continue;
      }
      if (status === 200 && trimmedBody === "[]") {
        rewriteLines.push(`${pattern} reject-array`);
        continue;
      }
      if (status === 200 && trimmedBody === "") {
        rewriteLines.push(`${pattern} reject-200`);
        continue;
      }
      const headers = {};
      if (kv["header"]) {
        const hStr = unquoteSurgeString(kv["header"]);
        for (const hPart of hStr.split("|")) {
          const cIdx = hPart.indexOf(":");
          if (cIdx > 0) {
            headers[hPart.slice(0, cIdx).trim()] = hPart.slice(cIdx + 1).trim();
          }
        }
      }
      if (!Object.keys(headers).some((k) => k.toLowerCase() === "content-type")) {
        headers["Content-Type"] = "application/json";
      }
      mockEntries.push({ pattern, status, headers, body });
    }
  }

  const trimmedRewrite = trimBlankEdges(rewriteLines);
  if (trimmedRewrite.length > 0) {
    out.push("");
    out.push("[Rewrite]");
    out.push(...trimmedRewrite);
  }

  const scriptLines = [];
  let mockJsFile = null;
  let mockJsCode = null;
  if (mockEntries.length > 0) {
    mockJsFile = `${baseName}.loon-mock.js`;
    mockJsCode = generateMockResponderJs(baseName, mockEntries);
    const mockUrl = `${targetRaw}/scripts/${mockJsFile}`;
    scriptLines.push(`# 本地 Map Local 响应（由 Loon http-request 脚本 0ms 秒回）`);
    mockEntries.forEach((m, idx) => {
      scriptLines.push(
        `http-request ${m.pattern} script-path=${mockUrl}, requires-body=false, timeout=5, tag=${baseName}-LocalMock-${idx + 1}`
      );
    });
  }

  const scriptSec = getSection(sections, "script");
  if (scriptSec) {
    const validArgNames = new Set(parsedArgs.map((a) => a.key));
    for (const rawLine of scriptSec.lines) {
      const t = rawLine.trim();
      if (!t) continue;
      if (t.startsWith("#")) {
        scriptLines.push(t);
        continue;
      }
      const parsed = parseSurgeScriptLine(t);
      if (!parsed) continue;
      const { name: scriptTag, params } = parsed;
      const type = (params["type"] || "").toLowerCase();
      if (type !== "http-request" && type !== "http-response" && type !== "cron") continue;

      const rawScriptPath = params["script-path"] || "";
      const filename = extractScriptFilename(rawScriptPath);
      const isBinary = params["binary-body-mode"] === "1" || params["binary-body-mode"] === "true";
      let requiresBody = params["requires-body"] === "1" || params["requires-body"] === "true";
      if (type === "http-request" && !isBinary && params["engine"] === "webview") {
        requiresBody = false;
      }
      const timeout = Number(params["timeout"] || 10);

      const usedArgKeys = [];
      if (params["argument"]) {
        const argMatches = params["argument"].matchAll(/\{\{\{?([^{}]+?)\}?\}\}/g);
        for (const am of argMatches) {
          const k = am[1].trim();
          if (validArgNames.has(k) && !usedArgKeys.includes(k)) {
            usedArgKeys.push(k);
          }
        }
      }

      let finalScriptUrl = rawScriptPath;
      if (filename && isUpstreamRawUrl(rawScriptPath, opts.upstreamRepo)) {
        const relMatch = rawScriptPath
          .trim()
          .match(/^https:\/\/raw\.githubusercontent\.com\/[^/]+\/[^/]+\/[^/]+\/(.+)$/i);
        const srcRelPath = safeDecodePath(relMatch ? relMatch[1] : filename);
        finalScriptUrl = `${targetRaw}/scripts/${filename}`;
        const prev = referencedScripts.get(filename) || {
          srcRelPath,
          source: "compiled-sgmodule",
          hasArgs: false,
          isBinary: false,
          normalizeEmptyStore: false,
        };
        if (prev.source !== "upstream-plugin") {
          referencedScripts.set(filename, {
            srcRelPath,
            source: "compiled-sgmodule",
            hasArgs: prev.hasArgs || usedArgKeys.length > 0,
            isBinary: prev.isBinary || isBinary,
            normalizeEmptyStore: true,
          });
        }
      }

      if (type === "cron") {
        const cronExpr = unquoteSurgeString(params["cronexp"] || "0 0 * * *");
        scriptLines.push(`cron "${cronExpr}" script-path=${finalScriptUrl}, timeout=${timeout}, tag=${scriptTag}`);
      } else {
        const parts = [`script-path=${finalScriptUrl}`, `requires-body=${requiresBody ? "true" : "false"}`];
        if (isBinary) parts.push("binary-body-mode=true");
        parts.push(`timeout=${timeout}`);
        if (usedArgKeys.length > 0) parts.push(`argument={${usedArgKeys.join(",")}}`);
        parts.push(`tag=${scriptTag}`);
        scriptLines.push(`${type} ${params["pattern"]} ${parts.join(", ")}`);
      }
    }
  }

  const trimmedScripts = trimBlankEdges(scriptLines);
  if (trimmedScripts.length > 0) {
    out.push("");
    out.push("[Script]");
    out.push(...trimmedScripts);
  }

  const hostSec = getSection(sections, "host");
  if (hostSec) {
    const hostLines = trimBlankEdges(hostSec.lines.map((l) => l.trim()));
    if (hostLines.length > 0) {
      out.push("");
      out.push("[Host]");
      out.push(...hostLines);
    }
  }

  if (mitmHostnames.length > 0) {
    out.push("");
    out.push("[Mitm]");
    out.push(`hostname = ${mitmHostnames.join(", ")}`);
  }

  return {
    baseName,
    pluginFile: `${baseName}.plugin`,
    origin: "compiled-sgmodule",
    name,
    desc,
    icon,
    system,
    tag,
    date: dateStr,
    content: out.join("\n").trimEnd() + "\n",
    mockJsFile,
    mockJsCode,
  };
}

function trimBlankEdges(lines) {
  let start = 0;
  let end = lines.length;
  while (start < end && lines[start].trim() === "") start++;
  while (end > start && lines[end - 1].trim() === "") end--;
  return lines.slice(start, end);
}

function generateIndexHtml(plugins, opts) {
  const baseRaw = rawBaseUrl(opts.repo, opts.branch);
  const forkUrl = `https://github.com/${opts.repo}`;
  const upstreamUrl = `https://github.com/${opts.upstreamRepo}`;
  const shortSha = opts.upstreamSha ? opts.upstreamSha.slice(0, 7) : "local";

  const cards = plugins
    .map((p) => {
      const pluginUrl = `${baseRaw}/${p.pluginFile}`;
      const loonImport = `loon://import?plugin=${encodeURIComponent(pluginUrl)}`;
      const badge =
        p.origin === "upstream-plugin"
          ? '<span class="badge official">上游官方插件适配</span>'
          : '<span class="badge auto">Surge 模块自动编译</span>';
      const iconHtml = p.icon
        ? `<img class="icon" src="${escapeHtml(p.icon)}" alt="">`
        : "";
      return `    <section class="module">
      <div class="head">
        ${iconHtml}<h3>${escapeHtml(p.name)}</h3>
        ${badge}
      </div>
      <p class="meta">文件：<code>${escapeHtml(p.pluginFile)}</code> · 平台：${escapeHtml(p.system)} · 分类：${escapeHtml(p.tag)}</p>
      <p>${escapeHtml(p.desc)}</p>
      <div class="actions">
        <a class="button" href="${escapeHtml(loonImport)}">一键导入 Loon</a>
        <a class="button secondary" href="${escapeHtml(pluginUrl)}" target="_blank" rel="noopener">查看原始插件</a>
      </div>
    </section>`;
    })
    .join("\n\n");

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Loon 插件自动同步与编译仓库</title>
  <style>
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #f6f7f9; color: #1f2328; line-height: 1.55; }
    main { max-width: 780px; margin: 0 auto; padding: 28px 16px 44px; }
    h1 { margin: 0 0 8px; font-size: 26px; }
    h2 { margin: 28px 0 10px; font-size: 19px; }
    p { color: #59636e; margin: 0 0 12px; font-size: 14px; }
    .repo a { color: #0969da; text-decoration: none; font-weight: 600; }
    .repo a:hover { text-decoration: underline; }
    .module { margin: 12px 0; padding: 16px; border: 1px solid #d8dee4; border-radius: 10px; background: #fff; }
    .head { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 6px; }
    .icon { width: 24px; height: 24px; border-radius: 6px; object-fit: cover; }
    .module h3 { margin: 0; font-size: 17px; }
    .meta { font-size: 12px; color: #6e7781; margin-bottom: 8px; }
    .badge { font-size: 11px; padding: 2px 8px; border-radius: 999px; font-weight: 600; }
    .badge.official { background: #dafbe1; color: #116329; }
    .badge.auto { background: #ddf4ff; color: #0969da; }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
    .button { display: inline-flex; min-height: 38px; align-items: center; justify-content: center; padding: 0 14px; border-radius: 8px; border: 1px solid #0969da; color: #fff; background: #0969da; text-decoration: none; font-weight: 600; font-size: 14px; }
    .button.secondary { background: #fff; color: #0969da; }
    code { background: #f0f2f5; padding: 1px 5px; border-radius: 4px; font-size: 12px; }
  </style>
</head>
<body>
  <main>
    <h1>Loon 插件合集（自动同步编译）</h1>
    <p>本仓库 fork 自 <a href="${escapeHtml(upstreamUrl)}">${escapeHtml(opts.upstreamRepo)}</a>，通过 GitHub Actions 自动拉取上游更新并全量适配为 Loon 插件。启用前请在 Loon 中开启 MitM（HTTPS 解密）并信任证书。</p>
    <p class="repo">当前仓库：<a href="${escapeHtml(forkUrl)}">${escapeHtml(opts.repo)}</a> · 已同步上游提交：<code>${escapeHtml(shortSha)}</code></p>

    <h2>全部 Loon 插件（共 ${plugins.length} 个）</h2>
${cards}

    <p>如点击按钮未拉起 Loon，请在 Safari 中打开本页面，或点击「查看原始插件」复制链接至 Loon → 插件 中手动添加。</p>
  </main>
</body>
</html>
`;
}

function generateReadme(plugins, opts) {
  const baseRaw = rawBaseUrl(opts.repo, opts.branch);
  const [owner, repoName] = opts.repo.split("/");
  const pagesUrl = `https://${owner.toLowerCase()}.github.io/${repoName}/`;
  const shortSha = opts.upstreamSha ? opts.upstreamSha.slice(0, 7) : "local";
  const syncDate = opts.upstreamDate || new Date().toISOString().slice(0, 10);

  const rows = plugins
    .map((p) => {
      const url = `${baseRaw}/${p.pluginFile}`;
      const srcLabel = p.origin === "upstream-plugin" ? "上游官方插件适配" : "Surge 模块自动编译";
      return `| ${p.name} | \`${p.pluginFile}\` | ${p.system} | ${srcLabel} | \`${url}\` |`;
    })
    .join("\n");

  const blocks = plugins
    .map((p) => {
      const url = `${baseRaw}/${p.pluginFile}`;
      return `### ${p.name}

- 文件：[\`${p.pluginFile}\`](./${p.pluginFile})
- 适用平台：${p.system}
- 来源：${p.origin === "upstream-plugin" ? "上游官方 Loon 插件（已重定向脚本与图标链接至本仓库）" : "由上游 `.sgmodule` 自动编译为 Loon 插件"}
- 订阅链接：

\`\`\`text
${url}
\`\`\`
`;
    })
    .join("\n");

  return `# ${repoName} (Loon Auto-Adapted Fork)

[![Sync & Build Loon Plugins](https://github.com/${opts.repo}/actions/workflows/sync-loon.yml/badge.svg)](https://github.com/${opts.repo}/actions/workflows/sync-loon.yml)

本仓库 Fork 自 [${opts.upstreamRepo}](https://github.com/${opts.upstreamRepo})，专门改造为 **Loon** 适配版，并配置了 GitHub Actions 自动同步与自动编译流水线：

- **递归扫描上游全部目录与子文件夹**：无论上游将模块放在根目录还是按 App 分文件夹（含中文路径与自定义图标），均会自动发现并适配。
- **上游已有官方 \`.plugin\`**：保留上游调优逻辑，自动重写 \`script-path\`、\`#!icon\` 与 \`#!homepage\` 指向本仓库。
- **上游仅有 \`.sgmodule\`**：自动编译为 Loon 原生 \`.plugin\`，包括规则语法清洗、\`[Header Rewrite]\` / \`[URL Rewrite]\` 合并、非空 \`[Map Local]\` 转 \`http-request\` 本地秒回脚本，以及针对 Loon 对象型 \`$argument\` 与二进制 \`Uint8Array\` 的非侵入式脚本兼容层。
- **自动跟踪上游更新**：GitHub Actions 每 2 小时检测上游 \`main\` 分支（亦支持手动 \`workflow_dispatch\`），同步 \`upstream\` 镜像分支并自动重新编译、校验、提交至本仓库 \`main\`。

> 当前已同步上游提交：[\`${shortSha}\`](https://github.com/${opts.upstreamRepo}/commit/${opts.upstreamSha || "main"})（${syncDate}）

## 一、快速安装

- 一键导入页（开启 GitHub Pages 后可用）：${pagesUrl}
- 首次启用前，请在 Loon 中安装并信任 **MitM 证书**，开启 **HTTPS 解密**。
- 首次启用腾讯视频 / 京东 / 拼多多等插件时，建议先卸载重装对应 App 以清除本地缓存广告。

### 插件总览（共 ${plugins.length} 个）

| 插件名称 | 文件名 | 平台 | 适配方式 | 订阅链接 |
| --- | --- | --- | --- | --- |
${rows}

## 二、逐项订阅链接

${blocks}
## 三、自动同步与编译机制

- 编译器与校验脚本：[\`tools/build_loon.mjs\`](./tools/build_loon.mjs)
- GitHub Actions 工作流：[\`.github/workflows/sync-loon.yml\`](./.github/workflows/sync-loon.yml)
- 每次自动构建都会执行：
  1. 拉取 \`${opts.upstreamRepo}\` 最新 \`main\` 并更新本仓库 \`upstream\` 镜像分支；
  2. 全量递归扫描并编译 / 适配所有 \`.plugin\`、\`scripts/*.js\` 与 \`assets/*\`；
  3. 校验所有 \`.plugin\` 无 Surge 残留语法、所有 \`script-path\` 与 \`#!icon\` 指向本仓库且文件存在；
  4. 对 \`scripts/*.js\` 执行 \`node --check\` 语法校验及 VM 运行时烟雾测试；
  5. 校验通过且有变更时自动提交并推送。

## 四、致谢与声明

- 所有去广告规则与核心脚本逻辑均源自上游仓库 [${opts.upstreamRepo}](https://github.com/${opts.upstreamRepo}) 及原作者，本仓库仅做 Loon 平台适配与自动化编译同步。
- 本仓库内容仅供个人学习、研究与交流使用，禁止用于商业用途，请在下载后 24 小时内删除。
`;
}

function build(opts) {
  const srcDir = path.resolve(opts.src);
  const outDir = path.resolve(opts.out);
  const scriptsOutDir = path.join(outDir, "scripts");
  const assetsOutDir = path.join(outDir, "assets");
  fs.mkdirSync(scriptsOutDir, { recursive: true });

  const allFiles = walkFiles(srcDir);
  const upstreamPlugins = new Map();
  const upstreamSgmodules = new Map();

  for (const f of allFiles) {
    if (f.name.endsWith(".plugin")) {
      upstreamPlugins.set(f.name.slice(0, -".plugin".length), f.fullPath);
    } else if (f.name.endsWith(".sgmodule")) {
      upstreamSgmodules.set(f.name.slice(0, -".sgmodule".length), f.fullPath);
    }
  }

  const allModuleNames = Array.from(new Set([...upstreamPlugins.keys(), ...upstreamSgmodules.keys()])).sort((a, b) =>
    a.localeCompare(b)
  );

  const referencedScripts = new Map();
  const referencedAssets = new Map();
  const builtPlugins = [];
  const generatedFiles = new Set();

  for (const baseName of allModuleNames) {
    let result;
    if (upstreamPlugins.has(baseName)) {
      const raw = fs.readFileSync(upstreamPlugins.get(baseName), "utf8");
      result = adaptUpstreamPlugin(baseName, raw, opts, referencedScripts, referencedAssets);
    } else {
      const raw = fs.readFileSync(upstreamSgmodules.get(baseName), "utf8");
      result = compileSgmoduleToLoon(baseName, raw, opts, referencedScripts, referencedAssets);
    }
    fs.writeFileSync(path.join(outDir, result.pluginFile), result.content, "utf8");
    generatedFiles.add(result.pluginFile);

    if (result.mockJsFile && result.mockJsCode) {
      const mockRel = path.posix.join("scripts", result.mockJsFile);
      fs.writeFileSync(path.join(outDir, mockRel), result.mockJsCode, "utf8");
      generatedFiles.add(mockRel);
    }

    builtPlugins.push(result);
  }

  for (const [filename, info] of referencedScripts.entries()) {
    const srcJsPath = path.join(srcDir, info.srcRelPath || filename);
    if (!fs.existsSync(srcJsPath)) {
      throw new Error(`Referenced upstream JS file not found: ${srcJsPath}`);
    }
    const rawJs = fs.readFileSync(srcJsPath, "utf8");
    let finalJs = rawJs;
    if (info.source !== "upstream-plugin") {
      const wrapped = wrapJsForLoon(rawJs, info);
      finalJs = wrapped.code;
    }
    const rel = path.posix.join("scripts", filename);
    fs.writeFileSync(path.join(outDir, rel), finalJs, "utf8");
    generatedFiles.add(rel);
  }

  if (referencedAssets.size > 0) {
    fs.mkdirSync(assetsOutDir, { recursive: true });
    for (const [assetFile, info] of referencedAssets.entries()) {
      const srcAssetPath = path.join(srcDir, info.srcRelPath);
      if (!fs.existsSync(srcAssetPath)) {
        throw new Error(`Referenced upstream asset not found: ${srcAssetPath}`);
      }
      const rel = path.posix.join("assets", assetFile);
      fs.copyFileSync(srcAssetPath, path.join(outDir, rel));
      generatedFiles.add(rel);
    }
  }

  fs.writeFileSync(path.join(outDir, "index.html"), generateIndexHtml(builtPlugins, opts), "utf8");
  fs.writeFileSync(path.join(outDir, "README.md"), generateReadme(builtPlugins, opts), "utf8");
  fs.writeFileSync(path.join(outDir, ".nojekyll"), "", "utf8");
  generatedFiles.add("index.html");
  generatedFiles.add("README.md");
  generatedFiles.add(".nojekyll");

  if (opts.clean) {
    const manifestPath = path.join(outDir, MANIFEST_FILE);
    let prevGenerated = [];
    if (fs.existsSync(manifestPath)) {
      try {
        prevGenerated = JSON.parse(fs.readFileSync(manifestPath, "utf8")).files || [];
      } catch {
        prevGenerated = [];
      }
    }
    for (const oldRel of prevGenerated) {
      if (!generatedFiles.has(oldRel)) {
        const p = path.join(outDir, oldRel);
        if (fs.existsSync(p)) fs.unlinkSync(p);
      }
    }
    for (const e of fs.readdirSync(outDir, { withFileTypes: true })) {
      if (!e.isFile()) continue;
      if (
        e.name.endsWith(".sgmodule") ||
        e.name.endsWith(".qx.conf") ||
        e.name.endsWith(".qx.list") ||
        e.name.endsWith(".js")
      ) {
        fs.unlinkSync(path.join(outDir, e.name));
      }
      if (e.name.endsWith(".plugin") && !generatedFiles.has(e.name)) {
        fs.unlinkSync(path.join(outDir, e.name));
      }
    }
    for (const e of fs.readdirSync(scriptsOutDir, { withFileTypes: true })) {
      if (!e.isFile()) continue;
      const rel = path.posix.join("scripts", e.name);
      if (!generatedFiles.has(rel)) {
        fs.unlinkSync(path.join(scriptsOutDir, e.name));
      }
    }
    if (fs.existsSync(assetsOutDir)) {
      for (const e of fs.readdirSync(assetsOutDir, { withFileTypes: true })) {
        if (!e.isFile()) continue;
        const rel = path.posix.join("assets", e.name);
        if (!generatedFiles.has(rel)) {
          fs.unlinkSync(path.join(assetsOutDir, e.name));
        }
      }
    }
  }

  const manifest = {
    upstreamRepo: opts.upstreamRepo,
    upstreamSha: opts.upstreamSha || null,
    upstreamDate: opts.upstreamDate || null,
    plugins: builtPlugins.map((p) => ({
      file: p.pluginFile,
      name: p.name,
      origin: p.origin,
      mockJs: p.mockJsFile,
    })),
    files: Array.from(generatedFiles).sort(),
  };
  fs.writeFileSync(path.join(outDir, MANIFEST_FILE), JSON.stringify(manifest, null, 2) + "\n", "utf8");

  console.log(`Built ${builtPlugins.length} Loon plugins, ${referencedScripts.size} scripts, ${referencedAssets.size} assets.`);
  for (const p of builtPlugins) {
    console.log(`  - ${p.pluginFile} (${p.origin}${p.mockJsFile ? ` + ${p.mockJsFile}` : ""})`);
  }
}

function verify(opts) {
  const outDir = path.resolve(opts.out);
  const expectedBase = rawBaseUrl(opts.repo, opts.branch);
  const errors = [];

  const pluginFiles = fs
    .readdirSync(outDir)
    .filter((f) => f.endsWith(".plugin"))
    .sort();
  if (pluginFiles.length === 0) {
    errors.push("No .plugin files found in output directory.");
  }

  const forbiddenSurgeTokens = [
    { re: /\bextended-matching\b/, label: "extended-matching" },
    { re: /\bpre-matching\b/, label: "pre-matching" },
    { re: /%(?:APPEND|INSERT)%/, label: "%APPEND%/%INSERT%" },
    { re: /^\[(?:Map Local|Header Rewrite|URL Rewrite|MITM)\]$/m, label: "Surge section header" },
    { re: /\bengine\s*=/, label: "engine=" },
    { re: /\bmax-size\s*=/, label: "max-size=" },
    { re: /\bscript-update-interval\s*=/, label: "script-update-interval=" },
    { re: /^auto-quic-block\s*=/m, label: "auto-quic-block" },
  ];

  for (const pf of pluginFiles) {
    const content = fs.readFileSync(path.join(outDir, pf), "utf8");
    const { meta, sections } = parseSections(content);
    if (!meta.name) errors.push(`${pf}: missing #!name`);
    if (!meta.desc) errors.push(`${pf}: missing #!desc`);
    if (!meta.homepage || !meta.homepage.includes(opts.repo)) {
      errors.push(`${pf}: #!homepage should point to ${opts.repo}, got ${meta.homepage || "(empty)"}`);
    }
    if (meta.icon && meta.icon.startsWith(`${expectedBase}/assets/`)) {
      const assetName = meta.icon.slice(`${expectedBase}/assets/`.length);
      if (!fs.existsSync(path.join(outDir, "assets", assetName))) {
        errors.push(`${pf}: referenced icon asset missing locally: assets/${assetName}`);
      }
    }

    const nonCommentText = content
      .split(/\r?\n/)
      .filter((l) => !l.trim().startsWith("#"))
      .join("\n");
    for (const rule of forbiddenSurgeTokens) {
      if (rule.re.test(nonCommentText)) {
        errors.push(`${pf}: contains Surge-only directive (${rule.label})`);
      }
    }

    const argSec = getSection(sections, "argument");
    const declaredArgs = new Set();
    if (argSec) {
      for (const l of argSec.lines) {
        const t = l.trim();
        if (!t || t.startsWith("#")) continue;
        const m = t.match(/^([A-Za-z0-9_]+)\s*=/);
        if (m) declaredArgs.add(m[1]);
      }
    }

    const scriptSec = getSection(sections, "script");
    if (scriptSec) {
      for (const l of scriptSec.lines) {
        const t = l.trim();
        if (!t || t.startsWith("#")) continue;
        const sp = t.match(/script-path\s*=\s*([^\s,]+)/);
        if (!sp) {
          errors.push(`${pf}: script line missing script-path: ${t}`);
          continue;
        }
        const url = sp[1];
        if (!url.startsWith(`${expectedBase}/scripts/`)) {
          errors.push(`${pf}: script-path does not point to fork scripts/: ${url}`);
        } else {
          const jsName = url.slice(`${expectedBase}/scripts/`.length);
          const localPath = path.join(outDir, "scripts", jsName);
          if (!fs.existsSync(localPath)) {
            errors.push(`${pf}: referenced script file missing locally: scripts/${jsName}`);
          }
        }
        const argMatch = t.match(/argument\s*=\s*\{([^}]+)\}/);
        if (argMatch) {
          for (const k of argMatch[1].split(",")) {
            const key = k.trim();
            if (key && !declaredArgs.has(key)) {
              errors.push(`${pf}: script references undeclared [Argument] key "${key}"`);
            }
          }
        }
      }
    }
  }

  const scriptsDir = path.join(outDir, "scripts");
  if (fs.existsSync(scriptsDir)) {
    const jsFiles = fs.readdirSync(scriptsDir).filter((f) => f.endsWith(".js")).sort();
    for (const jf of jsFiles) {
      const fullPath = path.join(scriptsDir, jf);
      try {
        execFileSync(process.execPath, ["--check", fullPath], { stdio: "pipe" });
      } catch (err) {
        errors.push(`scripts/${jf}: JS syntax check failed: ${err.stderr?.toString() || err.message}`);
        continue;
      }

      const code = fs.readFileSync(fullPath, "utf8");
      if (jf.endsWith(".loon-mock.js")) {
        let doneResult = null;
        vm.runInNewContext(code, {
          $request: { url: "https://example.invalid/no-match" },
          $done: (o) => {
            doneResult = o;
          },
        });
        if (!doneResult || Object.keys(doneResult).length !== 0) {
          errors.push(`scripts/${jf}: mock script failed non-match smoke test`);
        }
      } else if (code.includes("Auto-generated Loon compatibility wrapper")) {
        let called = false;
        vm.runInNewContext(code, {
          $loon: "Loon 3.2.0",
          $argument: { cut_tabs: false, drop_more: true },
          $request: { url: "https://example.invalid/", headers: {} },
          $response: { body: new Uint8Array(4), headers: {} },
          $persistentStore: { read: () => null, write: () => true },
          $done: () => {
            called = true;
          },
          TextDecoder,
          TextEncoder,
          console,
          setTimeout,
        });
        if (!called) {
          errors.push(`scripts/${jf}: wrapped script did not invoke $done in smoke test`);
        }
      }
    }
  }

  if (errors.length > 0) {
    console.error("Verification FAILED:");
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log(`Verification PASSED (${pluginFiles.length} plugins verified).`);
}

const opts = parseCliArgs(process.argv.slice(2));
if (opts.verify) {
  verify(opts);
} else {
  build(opts);
}
