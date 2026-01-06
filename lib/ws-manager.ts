export type ConnectionStatus =
  | "connected"
  | "disconnected"
  | "reconnecting"
  | "error";

type WebSocketConfig = {
  url: string;
  maxReconnectAttempts?: number;
  baseReconnectDelay?: number;
  maxReconnectDelay?: number;
  heartbeatInterval?: number;
};

class WebSocketManager {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private heartbeatTimer: NodeJS.Timeout | null = null;

  /**
   * @var isIntentionallyClosed - Intentionally mean the client want to close the connection by their own, not by network issues
   */
  private isIntentionallyClosed = false;

  private config: Required<WebSocketConfig>;

  // Callbacks

  /**
   * @param status - Connection status
   * @param attempt - only used when status is 'reconnecting'
   */
  private onStatusChange?: (status: ConnectionStatus, attempt?: number) => void;

  private onMessage?: (data: any) => void;
  private onError?: (error: Error) => void;

  constructor(config: WebSocketConfig) {
    this.config = {
      maxReconnectAttempts: 10,
      baseReconnectDelay: 1000,
      maxReconnectDelay: 32000,
      heartbeatInterval: 30000, // Ping every 30s to keep connection alive
      ...config,
    };
  }

  connect = () => {
    this.isIntentionallyClosed = false;
    this.createConnection();
  };

  private createConnection = () => {
    try {
      this.ws = new WebSocket(this.config.url);

      this.ws.onopen = () => this.handleOpen();
      this.ws.onmessage = (e) => this.handleMessage(e);
      this.ws.onerror = (e) => this.handleError(e);
      this.ws.onclose = (e) => this.handleClose(e);
    } catch (error) {
      this.handleError(error as Error);
    }
  };

  private handleOpen = () => {
    console.log("[CLIENT WS] WebSocket connected");
    this.reconnectAttempts = 0;
    this.onStatusChange?.("connected");
    this.startHeartbeat();
  };

  private handleMessage = (event: MessageEvent) => {
    try {
      const data = JSON.parse(event.data);

      // Validate message structure
      if (!this.isValidMessage(data)) {
        if (data === JSON.stringify({ type: "pong" })) return; // Ignore pong responses

        console.warn("[CLIENT WS] Invalid message format:", data);
        return;
      }

      this.onMessage?.(data);
    } catch (error) {
      // Parse crash handler, make sure dont break
      console.error("[CLIENT WS] Failed to parse message:", error);
      this.onError?.(new Error("Malformed message received"));
    }
  };

  private handleError = (error: Error | Event) => {
    console.error("[CLIENT WS] WebSocket error:", error);
    this.onStatusChange?.("error");
  };

  private handleClose = (event: CloseEvent) => {
    console.log("[CLIENT WS] WebSocket closed:", event.code, event.reason);

    this.stopHeartbeat();

    // Don't reconnect if closed intentionally
    if (this.isIntentionallyClosed) {
      this.onStatusChange?.("disconnected");
      return;
    }

    // Attempt reconnection with exponential backoff
    if (this.reconnectAttempts < this.config.maxReconnectAttempts) {
      const delay = this.getBackoffDelay();

      console.log(
        `[CLIENT WS] Reconnecting in ${delay}ms (attempt ${
          this.reconnectAttempts + 1
        }/${this.config.maxReconnectAttempts})`
      );

      this.onStatusChange?.("reconnecting");

      this.reconnectTimer = setTimeout(() => {
        this.reconnectAttempts++;
        this.createConnection();
      }, delay);
    } else {
      console.error("[CLIENT WS] Max reconnection attempts reached");
      this.onStatusChange?.("error");
    }
  };

  private getBackoffDelay = (): number => {
    // Exponential backoff: 1s, 2s, 4s, 8s, 16s, 32s (max)
    const delay =
      this.config.baseReconnectDelay * Math.pow(2, this.reconnectAttempts);
    return Math.min(delay, this.config.maxReconnectDelay);
  };

  private startHeartbeat = () => {
    this.heartbeatTimer = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: "ping" }));
      }
    }, this.config.heartbeatInterval);
  };

  private stopHeartbeat = () => {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  };

  private isValidMessage = (data: any): boolean => {
    return (
      typeof data === "object" &&
      data !== null &&
      typeof data.id === "string" &&
      typeof data.feed === "string" &&
      typeof data.ts === "number" &&
      typeof data.title === "string"
    );
  };

  // Public API
  public setOnStatusChange = (
    callback: (status: ConnectionStatus, attempt?: number) => void
  ) => {
    this.onStatusChange = callback;
  };

  public setOnMessage = (callback: (data: any) => void) => {
    this.onMessage = callback;
  };

  public setOnError = (callback: (error: Error) => void) => {
    this.onError = callback;
  };

  public disconnect = () => {
    this.isIntentionallyClosed = true;

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }

    this.stopHeartbeat();

    if (this.ws) {
      this.ws.close(1000, "Client disconnected");
      this.ws = null;
    }
  };

  public getStatus = (): ConnectionStatus => {
    if (!this.ws) return "disconnected";

    switch (this.ws.readyState) {
      case WebSocket.CONNECTING:
        return "reconnecting";
      case WebSocket.OPEN:
        return "connected";
      case WebSocket.CLOSING:
      case WebSocket.CLOSED:
        return "disconnected";
      default:
        return "error";
    }
  };
}

export default WebSocketManager;
