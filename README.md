# NeverBuyAgain — 个人购物避雷与回购本

![NeverBuyAgain Pro Banner](dist/waffo-banner.jpg)

**100% 本地隐私存储 · 绝不公开曝光 · Chrome / Edge 插件 + 手机离线网页版**

- 🌐 **官网 & 下载**：https://tinyfoundry.cc/
- 📱 **手机/桌面即开即用网页版**：https://tinyfoundry.cc/apps/never-buy-again/app.html
- 📦 **浏览器插件直链（Manifest V3）**：https://tinyfoundry.cc/apps/never-buy-again/never-buy-again-v1.0.0.zip

## 为什么做这个小工具？

网购踩雷（比如买到洗两次就起球的内衣、难吃的外卖、尺码离谱的店）时总发誓“再也不买这家”，但记在备忘录里半年后根本想不起来翻，大促一刷到又下单踩坑第二次。

**NeverBuyAgain** 是一个纯本地运行的个人购物记忆工具：
1. **2 秒记下**：在淘宝、天猫、京东、Amazon 或任意独立站点击插件，选择 **❌ 避雷** 或 **✅ 回购**，自动识别店铺名/品牌词并记一句备注（如“洗两次起球”或“买 L 码刚好”）。
2. **半年后自动拦住你**：哪怕商家换了新商品链接，只要页面出现你记过的店铺/品牌关键词，右上角就会弹出独立的 Shadow DOM 提醒卡片。
3. **100% 本地隐私**：所有数据仅保存在你自己浏览器的 `chrome.storage.local` / `localStorage` 中，绝不公开挂商家、零追踪，支持导出 JSON 与家人同步避雷本。

## 30 秒安装试用（Chrome / Edge）

1. 下载并解压 [never-buy-again-v1.0.0.zip](https://tinyfoundry.cc/apps/never-buy-again/never-buy-again-v1.0.0.zip)（或直接 clone 本仓库使用 `extension/` 目录）。
2. 打开 `chrome://extensions/`（或 `edge://extensions/`），开启右上角 **开发者模式**。
3. 点击 **加载已解压的扩展程序**，选中解压出来的文件夹即可使用。

## 本地开发与测试

```bash
# 重新生成图标与打包商店 ZIP
python build_package.py

# 运行 7 项核心匹配逻辑测试
node tests/test_matcher.js
```

## 开源协议与声明

核心扩展与匹配引擎代码开源供学习与自用。所有记录仅存本地，用于个人购物备忘。
