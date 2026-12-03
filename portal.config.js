window.QQFARM_PORTAL_CONFIG = {
  refreshIntervalMs: 30000,
  visibilityCacheVersion: 14,
  // 静态托管（GitHub Pages）：不走后端 API，直接用下面的 nodes 配置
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
  // 首页验证方式：captcha 可选，identifier 可选 username/card/both。
  access: {
    captchaEnabled: false,
    identifierMode: 'both',
    directRedirect: true,
  },
}
