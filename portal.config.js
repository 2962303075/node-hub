/* QQ农场助手节点入口 —— 配置文件（改这里即可，不用动其他文件） */
window.QQFARM_PORTAL = {
  // 站点标题
  title: 'QQ农场助手',
  subtitle: '节点入口',

  // 节点数据来源：'./stats.json' 会自动刷新；设为 false 则只用下面的 nodes 静态数据
  statsUrl: './stats.json',
  refreshIntervalMs: 30000,

  // 入口说明
  heroTitle: '一键进入你的农场',
  heroText: '输入用户名或卡密，系统会优先打开你已添加账号的节点；没有记录时自动选择当前最空闲的节点。',

  // 节点列表
  nodes: [
    {
      id: 'n1',
      name: '线路一 · 主力',
      url: 'http://36.133.116.183:3027',
      maxUsers: 150,
    },
    {
      id: 'n2',
      name: '线路二 · 备用',
      url: 'http://36.137.25.32:3007',
      maxUsers: 300,
    },
  ],
}
