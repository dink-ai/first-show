/**
 * 《第一场》校端匿名同步配置
 * 前端部署在 GitHub Pages，默认直连校端观察台的公开报告接口；
 * 如后台地址变化，修改此处 syncEndpoint 或在页面注入 window.FIRST_SHOW_SYNC_ENDPOINT 覆盖。
 *
 * defaultAutoSync 必须保持 false：学生主动在侧边栏开启同步之前，不发送任何报告。
 */
export const APP_CONFIG = {
  syncEndpoint:
    (typeof window !== 'undefined' && window.FIRST_SHOW_SYNC_ENDPOINT)
    || 'https://116.62.5.251.sslip.io/api/public/reports',
  defaultAutoSync: false,
};
