import { WebSocketServer, WebSocket } from "ws";
import type { Server } from "http";

interface ConnectedClient {
  ws: WebSocket;
  userType: "staff" | "customer";
  userId: string;
  userName: string;
}

class NotificationService {
  private wss: WebSocketServer | null = null;
  private clients: Map<string, ConnectedClient> = new Map();

  initialize(server: Server) {
    this.wss = new WebSocketServer({ server, path: "/ws/notifications" });

    this.wss.on("connection", (ws: WebSocket) => {
      let clientId: string | null = null;

      ws.on("message", (data) => {
        try {
          const message = JSON.parse(data.toString());
          
          if (message.type === "register") {
            clientId = `${message.userType}-${message.userId}`;
            this.clients.set(clientId, {
              ws,
              userType: message.userType,
              userId: message.userId,
              userName: message.userName
            });
            console.log(`[WebSocket] Client registered: ${message.userType} - ${message.userName}`);
          }
        } catch (error) {
          console.error("[WebSocket] Error parsing message:", error);
        }
      });

      ws.on("close", () => {
        if (clientId) {
          this.clients.delete(clientId);
          console.log(`[WebSocket] Client disconnected: ${clientId}`);
        }
      });

      ws.on("error", (error) => {
        console.error("[WebSocket] Error:", error);
      });
    });

    console.log("[WebSocket] Notification service initialized");
  }

  notifyStaffOfCustomerLogin(customerName: string, customerId: string) {
    const notification = {
      type: "customer_login",
      message: `Customer "${customerName}" has logged in`,
      customerName,
      customerId,
      timestamp: new Date().toISOString()
    };

    this.broadcastToUserType("staff", notification);
  }

  notifyCustomersOfAdminLogin(adminName: string, adminId: string) {
    const notification = {
      type: "admin_login",
      message: `Admin "${adminName}" is now online`,
      adminName,
      adminId,
      timestamp: new Date().toISOString()
    };

    this.broadcastToUserType("customer", notification);
  }

  notifyStaffOfCustomerLogout(customerName: string, customerId: string) {
    const notification = {
      type: "customer_logout",
      message: `Customer "${customerName}" has logged out`,
      customerName,
      customerId,
      timestamp: new Date().toISOString()
    };

    this.broadcastToUserType("staff", notification);
  }

  notifyCustomersOfAdminLogout(adminName: string, adminId: string) {
    const notification = {
      type: "admin_logout",
      message: `Admin "${adminName}" has gone offline`,
      adminName,
      adminId,
      timestamp: new Date().toISOString()
    };

    this.broadcastToUserType("customer", notification);
  }

  notifyAdminsOfNewReward(customerName: string, serviceNumber: number) {
    const notification = {
      type: "loyalty_reward_earned",
      message: `${customerName} has earned a FREE General Service! (${serviceNumber}th service milestone)`,
      customerName,
      serviceNumber,
      rewardType: "Free General Service",
      timestamp: new Date().toISOString()
    };

    this.broadcastToUserType("staff", notification);
  }

  private broadcastToUserType(userType: "staff" | "customer", notification: object) {
    const message = JSON.stringify(notification);
    let sentCount = 0;

    this.clients.forEach((client) => {
      if (client.userType === userType && client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(message);
        sentCount++;
      }
    });

    console.log(`[WebSocket] Broadcast to ${sentCount} ${userType} clients:`, notification);
  }

  getConnectedClients() {
    const staff: string[] = [];
    const customers: string[] = [];

    this.clients.forEach((client) => {
      if (client.userType === "staff") {
        staff.push(client.userName);
      } else {
        customers.push(client.userName);
      }
    });

    return { staff, customers };
  }
}

export const notificationService = new NotificationService();
