// API 基础 URL - 自动根据当前访问地址切换
// 如果是 localhost 访问，后端也是 localhost:8080
// 如果是局域网 IP 访问，后端也是同样的 IP，端口 8080
export const getApiBaseUrl = () => {
  const hostname = window.location.hostname;
  const port = window.location.port;

  // 如果是 localhost 访问，后端也是 localhost:8080
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:8080';
  }

  // 如果是局域网 IP 访问，后端也是同样的 IP，端口 8080
  return `http://${hostname}:8080`;
};
