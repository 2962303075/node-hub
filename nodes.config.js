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
      url: 'http://36.133.116.183:3055',
      online: true,
      usersCount: 0,
      maxUsers: 300,
      canAddAccount: true,
      bestEnabled: true,
    },
  ],
  access: { captchaEnabled: false, identifierMode: 'both', directRedirect: true },
}
