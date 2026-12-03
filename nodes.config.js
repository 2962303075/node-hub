/* 节点入口页配置（本文件不受自动覆盖脚本影响；index.html 优先加载它） */
window.QQFARM_PORTAL_CONFIG = {
  refreshIntervalMs: 30000,
  visibilityCacheVersion: 15,
  statsUrl: './node-stats.json',
  nodesApiUrl: false,
  nodes: [
    {
      id: 'n1',
      name: '线路一 · 主力',
      url: 'http://36.212.212.170:3017',
      online: true,
      usersCount: 478,
      maxUsers: 300,
      canAddAccount: true,
      bestEnabled: true,
    },
    {
      id: 'n2',
      name: '线路二 · 备用',
      url: 'http://36.137.25.32:3017',
      online: true,
      usersCount: 294,
      maxUsers: 300,
      canAddAccount: true,
      bestEnabled: false,
    },
  ],
  access: { captchaEnabled: false, identifierMode: 'both', directRedirect: true },
}
