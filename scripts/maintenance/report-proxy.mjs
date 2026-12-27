// The dev server's way to a report server on this computer. That one only answers at its own address, and only takes a
// sign-in from a page of its own. So a request from the dev page is passed on as one from there, and any other stays as it is.
export const reportProxy = (target) => ({
  '/api': {
    target,
    changeOrigin: true,
    configure: (proxy) => proxy.on('proxyReq', (out, request) => {
      if (request.headers.origin === `http://${request.headers.host}`) out.setHeader('Origin', target)
    }),
  },
})
