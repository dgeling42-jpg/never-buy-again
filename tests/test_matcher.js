/**
 * Node.js automated test suite for NeverBuyAgain matching engine & extension integrity.
 */
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");

const matcher = require("../extension/shared/matcher.js");

function runTests() {
  // 1. URL normalization strips tracking params & normalizes Amazon ASIN / Taobao item ID
  assert.strictEqual(
    matcher.normalizeUrl("https://www.amazon.com/Some-Underwear-Pack/dp/B08XYZ1234/ref=sr_1_1?utm_source=test"),
    "https://amazon.com/dp/B08XYZ1234"
  );
  assert.strictEqual(
    matcher.normalizeUrl("https://item.taobao.com/item.htm?id=789012345&spm=a21n57.1.0.0"),
    "https://item.taobao.com/item.htm?id=789012345"
  );

  // 2. Marketplace detection prevents blocking all of Taobao/Amazon by accident
  assert.strictEqual(matcher.isMarketplaceHost("item.taobao.com"), true);
  assert.strictEqual(matcher.isMarketplaceHost("www.amazon.com"), true);
  assert.strictEqual(matcher.isMarketplaceHost("badunderwear.com"), false);

  const mpEntry = matcher.createEntry({
    verdict: "avoid",
    keyword: "劣质内衣旗舰店",
    note: "洗两次就起球、肩带变松",
    url: "https://item.taobao.com/item.htm?id=111222333&spm=abc"
  });
  assert.strictEqual(mpEntry.matchDomain, false, "Marketplace entry must default matchDomain=false");

  const brandSiteEntry = matcher.createEntry({
    verdict: "avoid",
    keyword: "BadUnderwear",
    note: "Shrinks in wash",
    url: "https://badunderwear.com/products/boxer-1"
  });
  assert.strictEqual(brandSiteEntry.matchDomain, true, "Standalone store should default matchDomain=true");

  // 3. Keyword match triggers even on a completely different product URL from the same shop!
  const matchesDiffUrl = matcher.findMatches([mpEntry], {
    url: "https://item.taobao.com/item.htm?id=999888777",
    title: "2026新款男士纯棉内裤",
    shopName: "劣质内衣旗舰店",
    brandName: "",
    headingText: "纯棉平角裤 4条装"
  });
  assert.strictEqual(matchesDiffUrl.length, 1);
  assert.strictEqual(matchesDiffUrl[0].matchReason, "keyword");
  assert.strictEqual(matchesDiffUrl[0].entry.note, "洗两次就起球、肩带变松");

  // 4. Other Taobao shops must NOT falsely trigger
  const noFalsePositive = matcher.findMatches([mpEntry], {
    url: "https://item.taobao.com/item.htm?id=555666777",
    title: "优衣库男士内衣",
    shopName: "优衣库官方旗舰店",
    brandName: "UNIQLO",
    headingText: "AIRism"
  });
  assert.strictEqual(noFalsePositive.length, 0);

  // 5. Avoid verdict always sorts ahead of buy_again when both match
  const buyEntry = matcher.createEntry({
    verdict: "buy_again",
    keyword: "ComfortShop",
    note: "买L码刚好"
  });
  const avoidEntry = matcher.createEntry({
    verdict: "avoid",
    keyword: "ComfortShop",
    note: "今年改款缩水严重"
  });
  const sorted = matcher.findMatches([buyEntry, avoidEntry], {
    url: "https://shop.example.com/item",
    title: "ComfortShop 内衣",
    shopName: "ComfortShop"
  });
  assert.strictEqual(sorted.length, 2);
  assert.strictEqual(sorted[0].entry.verdict, "avoid");

  // 6. Backup import validation
  const validImport = matcher.validateImportPayload({ entries: [mpEntry, buyEntry] });
  assert.strictEqual(validImport.ok, true);
  assert.strictEqual(validImport.entries.length, 2);
  assert.strictEqual(matcher.validateImportPayload({}).ok, false);

  // 7. Manifest JSON sanity check
  const manifestPath = path.join(__dirname, "..", "extension", "manifest.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  assert.strictEqual(manifest.manifest_version, 3);
  assert.ok(manifest.permissions.includes("storage"));

  console.log("ALL 7 NEVERBUYAGAIN JS TESTS PASSED ✓");
}

runTests();
