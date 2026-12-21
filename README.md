# NeverBuyAgain — 个人购物避雷与回购本

**100% 本地隐私存储 · 绝不公开曝光 · 零合规风险**

买了质量差的内衣、难吃的外卖或踩雷的品牌，怕半年后忘了又买一遍？  
**NeverBuyAgain** 让你 2 秒记录店铺/品牌关键词和避雷原因（或回购尺码），下次在淘宝、天猫、京东、Amazon 或任意独立站再次刷到时，浏览器右上角自动弹出醒目提醒卡片拦住你！

## 目录结构

- `extension/` — Chrome / Edge Manifest V3 浏览器插件源码（可直接开发者模式加载）
- `web/app.html` — 手机/桌面通用的独立离线网页版避雷本（与插件共用 JSON 备份格式）
- `web/index.html` — 产品官网 + 隐私政策/服务条款/退款政策（100% 符合 Chrome 商店与 Creem.io 规范）
- `dist/never-buy-again-v1.0.0.zip` — 已打包好的 Chrome Web Store / Edge 商店直接上传压缩包
- `store_listing/CHROME_WEB_STORE_LISTING.md` — 商店上架表单文案与小红书/Reddit 零违规获客文案

## 30 秒本地试用（Chrome / Edge）

1. 打开浏览器地址栏输入 `chrome://extensions/`（Edge 输入 `edge://extensions/`）。
2. 打开右上角 **开发者模式（Developer mode）**。
3. 点击 **加载已解压的扩展程序（Load unpacked）**，选择本目录里的 `extension/` 文件夹。
4. 点击浏览器右上角红色盾牌图标，把刚才那家内衣店拉黑试试看！
