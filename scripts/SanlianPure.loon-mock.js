// Auto-generated Loon Map Local responder for SanlianPure
(() => {
  const url = (typeof $request !== "undefined" && $request && $request.url) || "";
  const RULES = [
    { re: new RegExp("^https?:\\/\\/apis\\.lifeweek\\.com\\.cn\\/+user\\/dialogs(?:\\?|$)"), status: 200, headers: {"Content-Type":"application/json"}, body: "{\"model\":[],\"extraInfoMap\":{},\"resultCode\":\"SUCCESS\",\"resultMsg\":\"\",\"resultId\":null,\"redirectUrl\":null,\"resultCodeBean\":\"SUCCESS\",\"pickParams\":{},\"success\":true}" },
    { re: new RegExp("^https?:\\/\\/apis\\.lifeweek\\.com\\.cn\\/+(?:vip\\/loadRenewGlobal|zhuanlan\\/getSellCoursePackage)(?:\\?|$)"), status: 200, headers: {"Content-Type":"application/json"}, body: "{\"model\":{},\"extraInfoMap\":{},\"resultCode\":\"SUCCESS\",\"resultMsg\":\"\",\"resultId\":null,\"redirectUrl\":null,\"resultCodeBean\":\"SUCCESS\",\"pickParams\":{},\"success\":true}" },
    { re: new RegExp("^https?:\\/\\/apis\\.lifeweek\\.com\\.cn\\/+index\\/receiveExperienceVip(?:\\?|$)"), status: 200, headers: {"Content-Type":"application/json"}, body: "{\"model\":{\"receiveFailMes\":\"\",\"receiveResult\":false},\"extraInfoMap\":{},\"resultCode\":\"SUCCESS\",\"resultMsg\":\"\",\"resultId\":null,\"redirectUrl\":null,\"resultCodeBean\":\"SUCCESS\",\"pickParams\":{},\"success\":true}" },
    { re: new RegExp("^https?:\\/\\/apis\\.lifeweek\\.com\\.cn\\/+api\\/coupon\\/lq(?:\\?|$)"), status: 200, headers: {"Content-Type":"application/json"}, body: "{\"model\":false,\"extraInfoMap\":{},\"resultCode\":\"SUCCESS\",\"resultMsg\":\"\",\"resultId\":null,\"redirectUrl\":null,\"resultCodeBean\":\"SUCCESS\",\"pickParams\":{},\"success\":true}" },
    { re: new RegExp("^https?:\\/\\/apis\\.lifeweek\\.com\\.cn\\/+api\\/intelligentRecommendationController\\/getYouzanXiaoe(?:\\?|$)"), status: 200, headers: {"Content-Type":"application/json"}, body: "{\"model\":{\"youzan\":[],\"xiaoe\":[]},\"extraInfoMap\":{},\"resultCode\":\"SUCCESS\",\"resultMsg\":\"\",\"resultId\":null,\"redirectUrl\":null,\"resultCodeBean\":\"SUCCESS\",\"pickParams\":{},\"success\":true}" },
    { re: new RegExp("^https?:\\/\\/apputentnp99646\\.h5\\.(?:xiaoeknow|xet\\.pomoho)\\.com\\/xe\\.more-terminal\\.h5\\.no-login\\/get\\.xiaoe\\.domain\\/"), status: 200, headers: {"Content-Type":"application/json"}, body: "{\"code\":0,\"msg\":\"\",\"data\":{}}" }
  ];
  for (const r of RULES) {
    if (r.re.test(url)) {
      return $done({ response: { status: r.status, headers: r.headers, body: r.body } });
    }
  }
  return $done({});
})();
