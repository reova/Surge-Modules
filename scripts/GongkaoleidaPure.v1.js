/*
 * Hey公考雷达！v1（适配公考雷达 6.8.0）
 * 只改 api.gongkaoleida.com 的五个接口返回值，别的请求不碰：
 *   · v2/ad/info：广告位全部清空（1002 首页弹窗「12.12 优惠券」、1003 右下角浮窗「省考选岗 VIP」、
 *                 1007 / 1023 我的页「2027 省考大数据报告」横条、1027 社区横条…），isOpenAd 置 0；
 *   · v5/getGlobalPopupInfo：不弹全局弹窗；v1/getUserOpenCreenAdStatus：不出开屏广告；
 *   · home/v6/index：首页去角标——图标右上角的「放心学 / 省考」、公告 / 职位旁的「99+」、国央企旁的「稳定」和「+627」，
 *                    精选考试、推荐公告等内容不动；
 *   · v5/my/index：我的页去掉「活动」「帮助中心」两块，工具图标右上角的「放心学 / 超便宜 / 省考」也去掉。
 */
(() => {
  const url = (typeof $request !== "undefined" && $request && $request.url) || "";
  const path = url.replace(/^https?:\/\/[^/]+/, "").split("?")[0];
  const body = typeof $response !== "undefined" && $response ? $response.body : null;
  if (typeof body !== "string" || !body) return $done({});
  let j;
  try { j = JSON.parse(body); } catch (e) { return $done({}); }
  const d = j && j.data;
  if (!d || typeof d !== "object") return $done({});
  let changed = false;
  const set = (o, k, v) => { if (o && typeof o === "object" && k in o && JSON.stringify(o[k]) !== JSON.stringify(v)) { o[k] = v; changed = true; } };
  const clearTags = (arr, key) => { if (Array.isArray(arr)) for (const x of arr) set(x, key, ""); };

  if (/\/ad\/info$/.test(path)) {
    set(d, "list", []);
    set(d, "isOpenAd", 0);
  } else if (/\/getGlobalPopupInfo$/.test(path)) {
    set(d, "isPopup", 0);
    set(d, "popupInfo", null);
  } else if (/\/getUserOpenCreenAdStatus$/.test(path)) {
    set(d, "isOpenAd", 0);
  } else if (/\/home\/v6\/index$/.test(path)) {
    clearTags(d.toolBars, "tag");
    set(d, "newArticleNum", 0);
    set(d, "newJobNum", 0);
    if (Array.isArray(d.guideCardList)) for (const c of d.guideCardList) set(c, "newCount", 0);
    if (d.enterpriseBadge && typeof d.enterpriseBadge === "object") { set(d.enterpriseBadge, "stableText", ""); set(d.enterpriseBadge, "newCount", "0"); }
  } else if (/\/my\/index$/.test(path)) {
    set(d, "activitiesBar", []);
    set(d, "helpCenterBar", []);
    clearTags(d.toolBar, "tag");
    clearTags(d.userBar, "tag");
  }
  $done(changed ? { body: JSON.stringify(j) } : {});
})();
