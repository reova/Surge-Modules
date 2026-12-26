// Hey公考雷达！v6（适配公考雷达 6.8.0.1，Surge / Egern / Loon / Quantumult X 四端共用）
// 只改 api.gongkaoleida.com 的九类接口返回值，其余请求零拷贝直通：
//   - ad/info：广告位全部清空（1002 首页弹窗、1003 右下角浮窗、1007/1023 我的页横条、1027 社区横条等），isOpenAd 置 0
//   - getGlobalPopupInfo：不弹全局弹窗；getUserOpenCreenAdStatus：不出开屏广告
//   - index/operate：清空底栏中间凸出的运营活动图标（indexIcon 置 null），底栏精简为 4 栏
//   - home/v.../index：消息页（versionType=MSG）清空底部「推荐公告」列表；首页去图标角标、公告/职位旁「99+」并置空 enterpriseBadge
//   - home/v.../enterprise/header：清空国央企页工具栏图标角标（tag）
//   - my/index：只去掉工具图标右上角的角标，保留活动与帮助中心板块防页面高度塌陷
//   - faq/remind/index & remind/examDynamic：清掉「新考试提醒」红点并同步扣减未读数
(() => {
  const url = (typeof $request !== "undefined" && $request && $request.url) || "";
  const path = url.replace(/^https?:\/\/[^/]+/, "").split("?")[0];
  const body = typeof $response !== "undefined" && $response ? $response.body : null;
  if (typeof body !== "string" || !body) return $done({});
  let j;
  try { j = JSON.parse(body); } catch (_) { return $done({}); }
  const d = j && j.data;
  if (!d || typeof d !== "object") return $done({});
  let changed = false;
  const set = (o, k, v) => {
    if (o && typeof o === "object" && k in o && JSON.stringify(o[k]) !== JSON.stringify(v)) {
      o[k] = v;
      changed = true;
    }
  };
  const clearTags = (arr, key) => {
    if (Array.isArray(arr)) for (const x of arr) set(x, key, "");
  };

  if (/\/ad\/info$/.test(path)) {
    set(d, "list", []);
    set(d, "isOpenAd", 0);
  } else if (/\/getGlobalPopupInfo$/.test(path)) {
    set(d, "isPopup", 0);
    set(d, "popupInfo", null);
  } else if (/\/getUserOpenCreenAdStatus$/.test(path)) {
    set(d, "isOpenAd", 0);
  } else if (/\/index\/operate$/.test(path)) {
    set(d, "indexIcon", null);
  } else if (/\/home\/v[\d_]+\/index$/.test(path)) {
    if (/[?&]versionType=MSG(?:&|$)/.test(url)) {
      set(d, "list", []);
      set(d, "isLastPage", "1");
    } else {
      clearTags(d.toolBars, "tag");
      set(d, "newArticleNum", 0);
      set(d, "newJobNum", 0);
      if (Array.isArray(d.guideCardList)) for (const c of d.guideCardList) set(c, "newCount", 0);
      set(d, "enterpriseBadge", null);
    }
  } else if (/\/home\/v[\d_]+\/enterprise\/header$/.test(path)) {
    clearTags(d.toolBars, "tag");
  } else if (/\/my\/index$/.test(path)) {
    clearTags(d.toolBar, "tag");
    clearTags(d.userBar, "tag");
  } else if (/\/faq\/remind\/index$/.test(path)) {
    let removed = 0;
    if (Array.isArray(d.list)) {
      for (const x of d.list) {
        if (x && (x.type === "new_exam" || x.title === "新考试提醒")) {
          const n = Number(x.unReadNum) || 0;
          if (n > 0) removed += n;
          set(x, "unReadNum", 0);
        }
      }
    }
    if (removed > 0 && typeof d.unReadTotal === "number") {
      set(d, "unReadTotal", Math.max(0, d.unReadTotal - removed));
    }
  } else if (/\/remind\/examDynamic$/.test(path)) {
    if (Array.isArray(d.list)) {
      for (const x of d.list) set(x, "isRead", 1);
    }
  }
  $done(changed ? { body: JSON.stringify(j) } : {});
})();
