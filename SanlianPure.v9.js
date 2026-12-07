(() => {
  if (typeof $response === "undefined" || !$response || typeof $response.body !== "string" || $response.body.length < 2) {
    return $done({});
  }
  const url = ($request && $request.url) || "";
  let obj;
  try {
    obj = JSON.parse($response.body);
  } catch (_) {
    return $done({});
  }
  if (!obj || typeof obj !== "object") return $done({});

  function finish(noStore) {
    if (!noStore) return $done({ body: JSON.stringify(obj) });
    const hdrs = Object.assign({}, ($response && $response.headers) || {});
    for (const hk of Object.keys(hdrs)) {
      if (/^(?:etag|last-modified|cache-control)$/i.test(hk)) delete hdrs[hk];
    }
    hdrs["Cache-Control"] = "no-store";
    return $done({ headers: hdrs, body: JSON.stringify(obj) });
  }

  try {
    if (url.includes("/api/baseConfig/getIosNewConfig")) {
      if (obj.model && typeof obj.model === "object") {
        if (Array.isArray(obj.model.list)) obj.model.list = [];
        const am = obj.model.allMap;
        if (am && typeof am === "object") {
          delete am.IOS_FIVE_AD;
          delete am.IOS_FIVE_TOP_AD;
          delete am.IOS_MANG_VIP;
          am.IOS_AI_SWITCH = "OFF";
          am.IOS_SIFTCARD_SWITCH = "OFF";
          am.IOS_DISTRIBUTION_SWITCH = "OFF";
        }
      }
      return finish(false);
    }

    if (url.includes("/api/cueWord/cueWordList")) {
      const m = obj.model;
      if (m && Array.isArray(m.appBar) && m.appBar.length > 0) {
        const orig = m.appBar;
        let filtered = orig.filter((tab) => {
          if (!tab) return false;
          const link = String(tab.linkUrl || "");
          if (
            tab.barType === 15 ||
            tab.barType === 23 ||
            /(?:xiaoeknow\.com|youzan\.com|enterpriseWebSite)/i.test(link)
          ) {
            return false;
          }
          tab.pic = null;
          return true;
        });
        if (filtered.length === 0) {
          const fb = orig.find((t) => t && t.barType === 8) || orig[0];
          if (fb) {
            fb.pic = null;
            filtered = [fb];
          }
        }
        if (!filtered.some((t) => t.isSelected === true)) {
          const first = filtered.find((t) => t.barType === 8) || filtered[0];
          if (first) first.isSelected = true;
        }
        m.appBar = filtered;
      }
      return finish(true);
    }

    if (url.includes("/api/informationFlow/V1")) {
      const flow = obj.model && obj.model.informationFlow;
      if (flow && Array.isArray(flow.list)) {
        flow.list = flow.list.filter((item) => {
          if (!item) return false;
          const ct = item.cardType;
          if (ct === 9 || ct === 16 || ct === 17 || ct === 19 || ct === 27) return false;
          return true;
        });
      }
      return finish(false);
    }

    if (url.includes("/api/NewHomepage/magazine")) {
      const m = obj.model;
      if (m && Array.isArray(m.data)) {
        m.data = m.data.filter((mod) => {
          if (!mod) return false;
          const st = mod.style;
          if (st === 34 || st === 39 || st === 63) return false;
          if (st === 65 && typeof mod.reserve === "string" && mod.reserve.includes("purchasing")) {
            try {
              const tabs = JSON.parse(mod.reserve);
              if (Array.isArray(tabs)) {
                for (const t of tabs) if (t && typeof t === "object") t.purchasing = "";
                mod.reserve = JSON.stringify(tabs);
              }
            } catch (_) {}
          }
          return true;
        });
      }
      return finish(false);
    }

    if (url.includes("/index/home.do")) {
      const m = obj.model;
      if (m && typeof m === "object") {
        m.msgRed = 0;
        m.buyMsgNum = 0;
        m.arOpen = false;
      }
      return finish(false);
    }

    if (url.includes("/user/newindex.do")) {
      const m = obj.model;
      if (m && typeof m === "object") {
        m.msgRed = 0;
        m.followRed = 0;
        m.exchangeOpen = false;
        m.podcastUpdate = false;
        m.couponNum = 0;
        m.couponNumber = 0;
      }
      return finish(false);
    }
  } catch (_) {
    return $done({});
  }

  return $done({});
})();
