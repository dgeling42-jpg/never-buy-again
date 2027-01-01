# NeverBuyAgain — 零尴尬、纯真诚分享发帖包（直接复制即发）

> **心态秘诀**：不推销、不求人、只把「我为了解决自己记性差买重劣质内衣而写的免费开源小工具」真诚分享出来。真正需要的人自然会用起来并升级 Pro。

---

## 1. 阮一峰《科技爱好者周刊》GitHub 投稿（`ruanyf/weekly`）

- **投稿地址**：https://github.com/ruanyf/weekly/issues/new
- **标题**：`自荐一个开源小工具：NeverBuyAgain（纯本地个人购物避雷与回购提醒插件 + 网页版）`
- **正文**：

```markdown
1. **项目名称**：NeverBuyAgain（个人购物避雷与回购本）
2. **开源地址**：https://github.com/dgeling42-jpg/never-buy-again
3. **在线体验与官网**：https://tinyfoundry.cc/ （手机/电脑在线版：https://tinyfoundry.cc/apps/never-buy-again/app.html ）
4. **项目简介**：
   平时网购踩雷（比如买到洗两次就起球的内衣、难吃的外卖）总怕半年后忘了又买一遍，但记在备忘录里逛网店时根本想不起来翻。

   于是写了一个 **100% 本地隐私存储**的 Chrome/Edge 浏览器插件 + 独立网页版：
   - 2 秒给当前店铺/品牌词打上「❌ 避雷」或「✅ 回购」标签和备注（如“洗两次起球”或“拍 L 码刚好”）；
   - 自动识别淘宝/天猫/京东/Amazon 等大平台（只拦具体店铺/品牌词，不误杀整个平台）；
   - 半年后再刷到这家店或同品牌的新商品链接，页面右上角自动弹出 Shadow DOM 提醒卡片拦住自己；
   - 所有数据只存本地浏览器，绝不公开上传，支持导出 JSON 发给家人共享避坑清单。

![NeverBuyAgain](https://tinyfoundry.cc/apps/never-buy-again/banner.jpg)
```

---

## 2. V2EX「分享创造」节点（`/go/create`）

- **发帖地址**：https://www.v2ex.com/new/create
- **标题**：`买到洗两次就起球的内衣怕半年后忘了，写了个纯本地的「个人购物避雷插件」开源分享`
- **正文**：

```markdown
事情很简单：前阵子网购了一件内衣，质量很差洗两次就起球，当时发誓再也不买这家。但按我自己的记性，过半年大促刷到肯定早忘了，大概率又踩坑一次。

记在备忘录 / Notion 里其实没啥用，因为下单那一刻根本想不起来去翻笔记。

于是自己撸了一个极简的 Chrome/Edge Manifest V3 插件 + 手机网页版 **NeverBuyAgain**：
- **纯本地私密**：所有记录只存在你自己的浏览器（`chrome.storage.local` / `localStorage`），绝不做公开曝光墙，没有任何追踪。
- **防误杀匹配**：在淘宝、天猫、京东、Amazon 这类大平台默认只匹配「商品链接」和「店铺/品牌关键词」，不会误杀整个网站；在独立品牌站才默认整站匹配。
- **换链接照样拦住你**：半年后哪怕商家上了新款链接，只要页面标题或店铺名命中你拉黑的词，右上角就会用 Shadow DOM 弹一个醒目的红色避雷卡片（标绿的回购好店则会提醒你上次买的尺码）。
- **家庭共享**：支持一键导出/导入 JSON 备份，直接发给对象或爸妈一起同步避雷清单。

- 在线网页版（手机也能直接用）：https://tinyfoundry.cc/apps/never-buy-again/app.html
- 项目官网 & 插件包下载：https://tinyfoundry.cc/
- GitHub 源码：https://github.com/dgeling42-jpg/never-buy-again

基础版免费（够日常用 30 条，自己本地拉源码也能随便改），欢迎各位大佬试用拍砖，或者说说还想适配哪些购物/外卖网站！
```

---

## 3. Reddit / Hacker News（全英文匿名发帖，零熟人压力）

- **推荐板块**：
  - `r/chrome_extensions`
  - `r/Frugal`
  - `r/sideproject`
  - Hacker News (`Show HN`)
- **标题**：
  `Show HN: NeverBuyAgain – A 100% local Chrome extension so you never accidentally buy the same bad brand twice`
- **正文**：

```text
I recently bought a pack of underwear that pilled after two washes. I knew I'd forget the brand name in 6 months and accidentally buy from them again during a sale.

Writing it in Apple Notes doesn't help because nobody checks their notes app right before clicking "Buy Now".

So I built NeverBuyAgain — a lightweight, 100% local-first Chrome/Edge extension + standalone mobile web app:
- Mark any shop, brand keyword, or product URL as ❌ Avoid or ✅ Buy Again in 2 seconds with a quick note (e.g., "pilled after 2 washes" or "fits true to size, order L").
- Smart marketplace handling: on Amazon, Taobao, JD, etc., it matches the specific shop/brand keyword or canonical product URL instead of blocking the entire marketplace.
- Months later, even on a brand-new listing from the same brand, an isolated Shadow-DOM banner pops up quietly in the top-right corner with your own past note.
- 100% private local storage (`chrome.storage.local`), zero tracking, zero public shaming, plus JSON export/import to share your list with family.

Web app & download: https://tinyfoundry.cc/
Open-source repo: https://github.com/dgeling42-jpg/never-buy-again

Would love feedback on which shopping sites or matching rules I should improve next!
```

---

## 4. 小红书「匿名工具小号」（不露脸、关掉“推荐给可能认识的人”）

- **配图建议（2 张即可）**：
  - 图 1：`D:\MyCode\python\global_stock\never_buy_again\dist\waffo-banner.jpg`
  - 图 2：打开 `https://tinyfoundry.cc/apps/never-buy-again/app.html` 随便录一条「XX内衣：洗两次起球」和一条「优衣库：L码舒服」截张手机竖屏图！
- **标题**：`怕半年后忘了又买到起球内衣，顺手写了个免费“个人购物避雷本”`
- **正文**：

```text
有没有和我一样健忘的😭
每次网购踩雷（起球内衣、巨咸外卖、主子不吃的猫粮），当时发誓再也不买这家店。
结果过半年大促一刷到，早忘干净了，又下单踩坑第二次……

记在备忘录里根本没用，买东西的时候谁会去翻备忘录啊！

于是自己写了个 100% 本地隐私的「个人购物避雷本」（电脑浏览器插件 + 手机网页版都能用）：
❌ 踩雷时 2 秒记下店名/品牌和原因（比如“洗两次起球、肩带松”）
🚨 半年后再刷到这家店或同品牌，浏览器右上角自动弹出红条提醒你“别再买了！”
💚 好穿好用的店也能标绿“无限回购”，提醒自己上次买的是什么尺码
🔒 数据 100% 只存在自己手机和电脑本地，不注册不上传，还能一键导出发给对象/爸妈一起避坑！

基础版直接免费用，网页版打开就能试：tinyfoundry.cc
（做着玩的实用小工具，有需要的姐妹兄弟自取，欢迎提改进建议～）

#网购避雷 #实用工具 #效率神器 #浏览器插件 #独立开发 #省钱小妙招
```
