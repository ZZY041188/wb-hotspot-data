import fs from 'node:fs';

const PLATFORMS = {
  douyin: '抖音',
  weibo: '微博',
  zhihu: '知乎',
  toutiao: '今日头条',
  bilibili: 'B站',
  baidu: '百度',
};

const API = 'https://newsnow.busiyi.world/api/s?id=';

async function fetchOne(id, name) {
  const res = await fetch(API + id, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; HotspotBot/1.0)' },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const d = await res.json();
  const items = Array.isArray(d.items) ? d.items : [];
  return {
    name: name,
    status: d.status || 'success',
    items: items.slice(0, 30).map((x, i) => ({
      rank: i + 1,
      title: x.title || '',
      url: x.url || '',
    })),
  };
}

async function main() {
  const platforms = {};
  for (const [id, name] of Object.entries(PLATFORMS)) {
    try {
      platforms[id] = await fetchOne(id, name);
      console.log('OK ' + name + ' ' + platforms[id].items.length + ' items');
    } catch (e) {
      console.log('FAIL ' + name + ' ' + e.message);
      platforms[id] = { name: name, status: 'error', items: [] };
    }
  }
  const out = {
    updatedAt: Date.now(),
    updatedTime: new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }),
    source: 'newsnow',
    platforms: platforms,
  };
  fs.mkdirSync('data', { recursive: true });
  fs.writeFileSync('data/hot.json', JSON.stringify(out));
  console.log('written data/hot.json');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
