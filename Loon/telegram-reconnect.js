/*
 * Telegram 重連（Loon）
 *
 * 切換 Telegram 策略組的選項，讓 Loon 斷開已失效的舊連線，Telegram 會立刻重新連線。
 * 需要 [General] disconnect-on-policy-change = true，否則切換策略不會斷線。
 *
 * 觸發方式：
 *   network-changed  Wi-Fi／行動網路切換後
 *   request          iOS 捷徑在開啟 Telegram 時請求 http://tg-reset.test/
 *   generic          在 Loon 手動執行
 */
const arg = typeof $argument === "object" && $argument ? $argument : {};
const GROUP = arg.POLICY_GROUP || "Telegram";
const INTERVAL = Number(arg.OPEN_INTERVAL) >= 0 ? Number(arg.OPEN_INTERVAL) : 60;
const NOTIFY = arg.ENABLE_NOTIFY === true || arg.ENABLE_NOTIFY === "true";
const KEY = "tg_reconnect_last";

const isRequest = typeof $request !== "undefined" && !!$request;
const isManual = !isRequest && /手動/.test(String($script.name));
const source = isRequest ? "開啟 Telegram" : isManual ? "手動" : "網路變化";
// 網路變化一定要重連，只用 5 秒合併連續事件；手動不限制。
const minGap = isRequest ? INTERVAL : isManual ? 0 : 5;

function finish(message) {
  console.log("[TG] " + source + "：" + message);
  if (isRequest) {
    $done({
      response: {
        status: 200,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
        body: message,
      },
    });
  } else {
    $done();
  }
}

function toggle() {
  $config.getSubPolicies(GROUP, function (text) {
    let names = [];
    try {
      names = (text ? JSON.parse(text) : []).map(function (p) {
        return p.name;
      });
    } catch (e) {}
    // 不切到 REJECT，避免 Telegram 重連時剛好被擋。
    names = names.filter(function (n) {
      return n && !/^REJECT/.test(n);
    });
    if (names.length < 2) {
      return finish("策略組「" + GROUP + "」不存在，或可切換的策略少於兩個");
    }

    // 從沒手動選過時會回傳空值，此時 Loon 使用第一個策略。
    const current = $config.getSelectedPolicy(GROUP) || names[0];
    const next = names[(names.indexOf(current) + 1) % names.length];
    if (!$config.setSelectPolicy(GROUP, next)) {
      return finish("切換失敗：" + current + " → " + next);
    }

    $persistentStore.write(String(Date.now()), KEY);
    if (NOTIFY) $notification.post("Telegram 已重新連線", source, current + " → " + next);
    finish("已重連（" + current + " → " + next + "）");
  });
}

const gap = (Date.now() - (Number($persistentStore.read(KEY)) || 0)) / 1000;
if (gap >= 0 && gap < minGap) {
  finish("略過，" + Math.round(gap) + " 秒前剛重連過");
} else {
  toggle();
}
