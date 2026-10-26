const FORBIDDEN_PORT_PREFIX = '517'

// 判断端口是否以 517 开头，本仓库不允许使用这类端口。
function isForbiddenPort (port) {
  return String(port).startsWith(FORBIDDEN_PORT_PREFIX)
}

// 服务准备监听前校验端口，避免 Vite 默认 5173 或其他 517x 端口被启用。
function assertAllowedPort (port, label = '服务') {
  if (isForbiddenPort(port)) {
    throw new Error(`${label}不允许使用 ${FORBIDDEN_PORT_PREFIX} 开头的端口，当前为 ${port}`)
  }
  return Number(port)
}

// 在 Vite 开发服务和预览服务真正开始监听后再次校验实际端口。
function createViteForbiddenPortPlugin () {
  function assertServerPort (server, label) {
    server.httpServer?.once('listening', () => {
      const address = server.httpServer.address()
      const port = typeof address === 'object' && address ? address.port : 0
      assertAllowedPort(port, label)
    })
  }

  return {
    name: 'forbid-517-ports',
    configureServer (server) {
      assertServerPort(server, 'Vite 开发服务')
    },
    configurePreviewServer (server) {
      assertServerPort(server, 'Vite 预览服务')
    }
  }
}

module.exports = {
  FORBIDDEN_PORT_PREFIX,
  assertAllowedPort,
  createViteForbiddenPortPlugin,
  isForbiddenPort
}
