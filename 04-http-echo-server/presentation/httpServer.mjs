import { createServer } from 'node:http'
import { useCases } from '../application/useCases.mjs'
import { isValidDate } from './helpers.mjs'

// HTTP-сервер: разбирает запрос, вызывает нужный useCase и отдаёт JSON.

export const httpServer = {
  port: 3000,

  handleRequest(request, response) {
    const url = new URL(request.url, 'http://localhost')
    const query = Object.fromEntries(url.searchParams)

    if (request.method !== 'GET') {
      this.sendJson(response, 405, { error: 'Method not allowed' })
      return
    }

    switch (url.pathname) {
      case '/echo':
        this.sendJson(response, 200, useCases.echo(query))
        return

      case '/schedule': {
        const { from, to } = query
        if ((from && !isValidDate(from)) || (to && !isValidDate(to))) {
          this.sendJson(response, 400, { error: 'Даты from и to должны быть в формате YYYY-MM-DD' })
          return
        }
        this.sendJson(response, 200, useCases.getSchedule(from, to))
        return
      }

      case '/technologies':
        this.sendJson(response, 200, useCases.getTechnologies())
        return

      default:
        this.sendJson(response, 404, { error: 'Not found' })
    }
  },

  sendJson(response, statusCode, data) {
    response.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' })
    response.end(JSON.stringify(data))
  },

  start() {
    createServer((request, response) => this.handleRequest(request, response))
      .listen(this.port, () => console.log(`Сервер запущен: http://localhost:${this.port}`))
  },
}
