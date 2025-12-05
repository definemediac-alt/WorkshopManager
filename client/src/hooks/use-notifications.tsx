import { useEffect, useRef, useState, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";

interface NotificationMessage {
  type: "customer_login" | "customer_logout" | "admin_login" | "admin_logout" | "loyalty_reward_earned";
  message: string;
  customerName?: string;
  customerId?: string;
  adminName?: string;
  adminId?: string;
  serviceNumber?: number;
  rewardType?: string;
  timestamp: string;
}

interface UseNotificationsOptions {
  userType: "staff" | "customer";
  userId: string;
  userName: string;
  enabled: boolean;
}

export function useNotifications({ userType, userId, userName, enabled }: UseNotificationsOptions) {
  const wsRef = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState<NotificationMessage[]>([]);
  const { toast } = useToast();
  const audioContextRef = useRef<AudioContext | null>(null);

  const playNotificationSound = useCallback(() => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      const ctx = audioContextRef.current;
      
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(880, ctx.currentTime);
      oscillator.frequency.setValueAtTime(988, ctx.currentTime + 0.1);
      oscillator.frequency.setValueAtTime(1047, ctx.currentTime + 0.2);

      gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.5);
    } catch (error) {
      console.log("Could not play notification sound:", error);
    }
  }, []);

  const connect = useCallback(() => {
    if (!enabled || !userId) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws/notifications`;

    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        ws.send(JSON.stringify({
          type: "register",
          userType,
          userId,
          userName
        }));
        console.log("[Notifications] Connected to notification service");
      };

      ws.onmessage = (event) => {
        try {
          const notification: NotificationMessage = JSON.parse(event.data);
          setNotifications(prev => [...prev, notification]);
          
          playNotificationSound();

          const isLogin = notification.type === "customer_login" || notification.type === "admin_login";
          const isLoyaltyReward = notification.type === "loyalty_reward_earned";
          
          let title = isLogin ? "🔔 New Login" : "👋 Logged Out";
          if (isLoyaltyReward) {
            title = "🎉 Loyalty Reward Earned!";
          }
          
          toast({
            title,
            description: notification.message,
            duration: isLoyaltyReward ? 10000 : 5000,
          });
        } catch (error) {
          console.error("[Notifications] Error parsing message:", error);
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        console.log("[Notifications] Disconnected from notification service");
        
        if (enabled) {
          setTimeout(() => {
            connect();
          }, 3000);
        }
      };

      ws.onerror = (error) => {
        console.error("[Notifications] WebSocket error:", error);
      };
    } catch (error) {
      console.error("[Notifications] Failed to connect:", error);
    }
  }, [enabled, userId, userType, userName, playNotificationSound, toast]);

  useEffect(() => {
    if (enabled && userId) {
      connect();
    }

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [enabled, userId, connect]);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  return {
    isConnected,
    notifications,
    clearNotifications,
    playNotificationSound
  };
}
