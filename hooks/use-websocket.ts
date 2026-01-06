"use client";

import WebSocketManager from "@/lib/ws-manager";
import { useFeedStore } from "@/store/feed-store";
import { useEffect, useRef } from "react";

type Props = {
  url: string;
};

export default function useWebSocket({ url }: Props) {
  const webSocketRef = useRef<WebSocketManager | null>(null);
  const actions = useFeedStore((store) => store.actions);

  useEffect(() => {
    webSocketRef.current = new WebSocketManager({ url });

    webSocketRef.current.setOnMessage((data) => {
      actions.addEvent(data);
    });

    webSocketRef.current.setOnStatusChange((status, attempt) => {
      actions.setConnectionStatus(status, attempt);
    });

    webSocketRef.current.setOnError((error) => {
      console.error("WebSocket error:", error);
    });

    webSocketRef.current.connect();

    return () => {
      webSocketRef.current?.disconnect();
      webSocketRef.current = null;
    };
  }, [url, actions]);
}
