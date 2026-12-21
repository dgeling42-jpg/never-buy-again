# Chrome Web Store & Edge Add-ons 上架资料包（一次过审模板）

## 1. 商店基础信息
- **包文件**：`dist/never-buy-again-v1.0.0.zip`（由 `python build_package.py` 自动生成）
- **插件名称**：`NeverBuyAgain — Personal Shopping Blacklist & Reorder Memory`
- **简短描述（132字符内）**：
  `Private personal shopping blacklist & buy-again memory. Mark bad shops or brands once and get alerted automatically next time.`
- **分类**：`Shopping` 或 `Productivity`

## 2. 权限审核说明（Chrome Web Store Privacy Practices 必填）
- **Single Purpose（单一用途）**：
  `Allows users to maintain a private, local-only list of shops, brands, and products they want to avoid or buy again, and displays a local reminder banner when revisiting a matching page.`
- **Why `storage` is needed**：
  `Stores the user's private shopping reminder entries locally inside chrome.storage.local.`
- **Why `activeTab` is needed**：
  `Reads the current tab's URL, page title, and visible shop/brand name only when the user clicks the extension popup to save a reminder.`
- **Why content script runs on `http://*/*` and `https://*/*`**：
  `Users shop across thousands of independent online stores and marketplaces. Matching runs 100% locally in the browser against the user's own saved list; zero browsing data is ever transmitted externally.`
- **Data Usage Certification**：
  勾选「We do NOT collect or transmit any user data」。

## 3. $200/月 MRR 零违规冷启动内容（小红书 / Reddit / Product Hunt 直接可用）

### 小红书爆款笔记模板
> **标题**：买过一条洗两次就起球的内衣，怕半年后忘了又踩坑，一气之下写了个“个人购物避雷插件”
>
> **正文**：
> 每次网购踩雷（内衣起球、外卖巨咸、猫粮主子不吃），当时发誓再也不买这家店。
> 结果半年后大促一刷到，早就忘光了，又下单踩坑第二次……😭
>
> 记在备忘录里根本没用，买东西的时候谁会去翻备忘录啊！
>
> 于是自己写了个 **100% 本地私密的浏览器插件 + 手机网页版（NeverBuyAgain）**：
> 1️⃣ 踩雷时点一下，2 秒记下店铺/品牌名和备注（比如“洗两次起球、肩带松”）
> 2️⃣ 半年后再刷到这家店或同品牌，页面右上角**自动弹出醒目红条拦住你**：“别再买了！你在半年前避雷过这家！”
> 3️⃣ 好穿好用的店也可以标绿「✅ 回购」，提醒自己上次拍的什么尺码
> 4️⃣ 数据全存在自己本地，绝不公开挂人，还能导出发给对象/爸妈同步避坑！
>
> 有同样健忘症的姐妹/兄弟吗？想要的话评论区扣 1～

### Reddit / Product Hunt English Post
> **Title**: I bought terrible underwear and knew I'd forget the brand in 6 months—so I built a 100% private Chrome extension that alerts me before I buy from them again
>
> **Body**:
> Writing "don't buy from X brand" in Apple Notes doesn't work because 6 months later you forget to check your notes while browsing Amazon or Shopify.
>
> So I built **NeverBuyAgain**—a 100% local, zero-tracking Chrome/Edge extension + mobile web app:
> - Save any shop, brand keyword, or product URL as **❌ Avoid** or **✅ Buy Again** in 2 seconds.
> - Next time you visit that store (or even a different product listing from the same brand), a clean Shadow-DOM banner pops up with your own past note ("pilled after 2 washes!").
> - 100% private local storage (no public shaming, no account required, JSON backup for family sharing).
