window.QQFARM_PORTAL_CONFIG = {
  refreshIntervalMs: 30000,
  visibilityCacheVersion: 13,
  // 静态托管（GitHub Pages）：不走后端 API，直接用下面的 nodes 配置
  nodesApiUrl: false,
  nodes: [
    {
      name: '线路一 · 主力',
      url: 'http://36.133.116.183:3055',
      online: true,
      usersCount: 0,
      maxUsers: 300,
      canAddAccount: true,
      bestEnabled: true,
    },
  ],
  access: {
    captchaEnabled: false,
    identifierMode: 'both',
    directRedirect: true,
  },
}
