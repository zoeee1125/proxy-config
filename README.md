# proxy-config

Surge 與 Loon 的自訂規則、模組、插件與腳本。

| 目錄 | 內容 |
|---|---|
| `rules/` | 規則集，Surge 與 Loon 共用 |
| `surge/` | Surge 模組（`.sgmodule`） |
| `loon/` | Loon 插件（`.lpx`） |
| `scripts/` | 模組與插件引用的腳本 |

## 規則集

| 檔案 | 策略 | 用途 |
|---|---|---|
| [`AllowList.list`](https://raw.githubusercontent.com/zoeee1125/proxy-config/main/rules/AllowList.list) | `DIRECT` | 直連白名單，放第一條 |
| [`BlockList.list`](https://raw.githubusercontent.com/zoeee1125/proxy-config/main/rules/BlockList.list) | `REJECT-DROP` | 廣告與追蹤；主動丟包，避免 SDK 無限重試 |
| [`Blackhole.list`](https://raw.githubusercontent.com/zoeee1125/proxy-config/main/rules/Blackhole.list) | `REJECT` | 連不上的域名；直接拒絕，讓客戶端立刻放棄 |

每行一條 `DOMAIN` / `DOMAIN-SUFFIX`，不寫策略，`#` 開頭為註解。

Surge（`update-interval` 單位為秒）：

```
[Rule]
RULE-SET,https://raw.githubusercontent.com/zoeee1125/proxy-config/main/rules/AllowList.list,DIRECT,"update-interval=3600"
RULE-SET,https://raw.githubusercontent.com/zoeee1125/proxy-config/main/rules/BlockList.list,REJECT-DROP,"update-interval=3600"
RULE-SET,https://raw.githubusercontent.com/zoeee1125/proxy-config/main/rules/Blackhole.list,REJECT,"update-interval=3600"
```

Loon：

```
[Remote Rule]
https://raw.githubusercontent.com/zoeee1125/proxy-config/main/rules/AllowList.list, policy=DIRECT, tag=直連白名單, enabled=true
https://raw.githubusercontent.com/zoeee1125/proxy-config/main/rules/BlockList.list, policy=REJECT-DROP, tag=自有封鎖, enabled=true
https://raw.githubusercontent.com/zoeee1125/proxy-config/main/rules/Blackhole.list, policy=REJECT, tag=黑洞域名, enabled=true
```

## 模組與插件

| 名稱 | 平台 | 說明 |
|---|---|---|
| [Google 搜尋走 IPv6](https://raw.githubusercontent.com/zoeee1125/proxy-config/main/surge/Google-IPv6.sgmodule) | Surge | 避開共用 IPv4 出口造成的 CAPTCHA |
| [iReloc Anti-Snapback](https://raw.githubusercontent.com/zoeee1125/proxy-config/main/surge/iReloc-AntiSnapback.sgmodule) | Surge | 阻擋 Apple 定位校驗域名（gs-loc） |
| [Telegram 重連](https://raw.githubusercontent.com/zoeee1125/proxy-config/main/loon/telegram-reconnect.lpx) | Loon | 切換網路或打開 Telegram 時斷開失效的舊連線 |

## 獨立專案

- [WeatherKit-CWA](https://github.com/zoeee1125/WeatherKit-CWA)：Apple 天氣改用中央氣象署資料（Surge 模組與 Loon 插件）。有自己的建置與發佈流程，不併入本倉庫。
