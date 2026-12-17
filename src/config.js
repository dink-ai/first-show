/**
 * 《第一场》前后端同步配置
 * 部署到服务器时，默认请求同源 `/api/sync`；
 * 如后端接口路径不同，修改此处 syncEndpoint 或在页面注入 window.FIRST_SHOW_SYNC_ENDPOINT 即可。
 */
export const APP_CONFIG = {
  syncEndpoint:
    (typeof window !== 'undefined' && window.FIRST_SHOW_SYNC_ENDPOINT) || '/api/sync',
  defaultAutoSync: true,
};
