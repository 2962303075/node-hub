/* 节点入口页配置（本文件不受自动覆盖脚本影响；index.html 优先加载它） */
window.QQFARM_PORTAL_CONFIG = {
  refreshIntervalMs: 30000,
  visibilityCacheVersion: 16,
  statsUrl: './node-stats-v2.json',
  nodesApiUrl: false,
  nodes: [
    {
      id: 'n1',
      name: '线路一 · 主力',
      url: 'http://36.133.116.183:3052',
      online: true,
      usersCount: 437,
      maxUsers: 300,
      canAddAccount: true,
      bestEnabled: true,
    },
    {
      id: 'n2',
      name: '线路二 · 备用',
      url: 'http://36.137.25.32:3052',
      online: true,
      usersCount: 83,
      maxUsers: 300,
      canAddAccount: true,
      bestEnabled: false,
    },
  ],
  access: { captchaEnabled: false, identifierMode: 'both', directRedirect: true },
}
