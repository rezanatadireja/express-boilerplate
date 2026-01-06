import { Server } from 'http'
import { WebSocketServer, WebSocket } from 'ws'
import { ErrorMonitoringService } from './errorMonitoring.service'
import { MetricsService } from '@/services/metrics.service'
import { singleton } from '@/decorators/singleton'
import { logger } from '@/config/logger'

export interface WebSocketMessage {
    type: 'ping' | 'pong' | 'error' | 'connection' | 'shutdown'
    data: unknown
}

@singleton
export class WebSocketService {
    private static instance: WebSocketService
    private wss!: WebSocketServer
    private metricsService: MetricsService
    private clients: Set<WebSocket> = new Set()

    constructor() {
        this.metricsService = new MetricsService()
    }

    public static getInstance(server?: Server): WebSocketService {
        if (!WebSocketService.instance) {
            WebSocketService.instance = new WebSocketService()
            if (server) {
                WebSocketService.instance.initialize(server)
            }
        }
        return WebSocketService.instance
    }

    private initialize(server: Server): void {
        this.wss = new WebSocketServer({ server })

        this.wss.on('connection', (ws: WebSocket) => {
            // Add client to set
            this.clients.add(ws)
            this.metricsService.recordWebsocketConnection(true)

            ws.on('close', () => {
                // Remove client from set
                this.clients.delete(ws)
                this.metricsService.recordWebsocketConnection(false)
            })

            ws.on('message', (message: string) => {
                this.metricsService.recordWebsocketMessage('message', 'in')
            })

            ws.on('error', (error) => {
                logger.error('WebSocket error:', error)
                this.clients.delete(ws)
            })
        })
    }

    // Add broadcast method
    public broadcast(message: WebSocketMessage): void {
        if (!this.wss) {
            logger.warn('WebSocket server not initialized')
            return
        }

        const messageString = JSON.stringify(message)
        let sentCount = 0
        let errorCount = 0

        this.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                try {
                    client.send(messageString)
                    sentCount++
                } catch (error) {
                    logger.error('Error sending WebSocket message:', error)
                    errorCount++
                    // Remove dead client
                    this.clients.delete(client)
                }
            } else {
                // Remove closed client
                this.clients.delete(client)
            }
        })

        logger.info(`Broadcast message sent to ${sentCount} clients, ${errorCount} errors`)
        this.metricsService.recordWebsocketMessage('broadcast', 'out')
    }

    // Add method to get connected clients count
    public getConnectedClientsCount(): number {
        return this.clients.size
    }

    // Add method to close all connections
    public closeAllConnections(): void {
        this.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.close(1000, 'Server shutting down')
            }
        })
        this.clients.clear()
    }

    // Add method to close WebSocket server
    public close(): Promise<void> {
        return new Promise((resolve) => {
            if (!this.wss) {
                resolve()
                return
            }

            // Close all client connections first
            this.closeAllConnections()

            // Close the server
            this.wss.close(() => {
                logger.info('WebSocket server closed')
                resolve()
            })
        })
    }
}
