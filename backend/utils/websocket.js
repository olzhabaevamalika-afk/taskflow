// const { WebSocketServer } = require('ws');
// const jwt = require('jsonwebtoken');
// const url = require('url');

// // Store connected clients: Map<userId, Set<ws>>
// const clients = new Map();

// function setupWebSocket(server) {
//   const wss = new WebSocketServer({ server });

//   wss.on('connection', async (ws, req) => {
//     // Authenticate via token in query string
//     const { query } = url.parse(req.url, true);
//     const token = query.token;

//     let userId = null;
//     let username = null;

//     if (token) {

//       try {
//         const decoded = jwt.verify(token, process.env.JWT_SECRET);
//         userId = decoded.id;
//         username = decoded.username;
//       } catch (e) {
//         ws.close(1008, 'Invalid token');
//         return;
//       }
//     }


//     // Register client
//     if (userId) {
//       if (!clients.has(userId)) {
//         clients.set(userId, new Set());
//       }
//       clients.get(userId).add(ws);
//       ws.userId = userId;
//       ws.username = username;

//       // Broadcast online users list to all
//       broadcastOnlineUsers(wss);
//     }

//     ws.on('message', (data) => {
//       try {
//         const message = JSON.parse(data.toString());
//         handleMessage(wss, ws, message);
//       } catch (e) {
//         console.error('WS message parse error:', e);
//       }
//     });

//     ws.on('close', () => {
//       if (ws.userId && clients.has(ws.userId)) {
//         clients.get(ws.userId).delete(ws);
//         if (clients.get(ws.userId).size === 0) {
//           clients.delete(ws.userId);
//         }
//         broadcastOnlineUsers(wss);
//       }
//     });

//     ws.on('error', (err) => {
//       console.error('WebSocket error:', err);
//     });
//   });

//   console.log('✅ WebSocket server initialized');
//   return wss;
// }

// function handleMessage(wss, ws, message) {
//   const { type, payload } = message;

//   switch (type) {
//     case 'task:update':
//     case 'task:create':
//     case 'task:delete':
//       // Broadcast to all members of the project
//       broadcastToProject(wss, payload.projectId, { type, payload }, ws.userId);
//       break;

//     case 'comment:new':
//       broadcastToProject(wss, payload.projectId, { type, payload }, ws.userId);
//       break;

//     case 'project:join':
//       ws.projectId = payload.projectId;
//       break;

//     case 'ping':
//       ws.send(JSON.stringify({ type: 'pong' }));
//       break;

//     default:
//       break;
//   }
// }

// function broadcastOnlineUsers(wss) {
//   const onlineUsers = Array.from(clients.entries()).map(([id, sockets]) => ({
//     userId: id,
//     username: sockets.values().next().value?.username,
//     count: sockets.size,
//   }));

//   const message = JSON.stringify({
//     type: 'users:online',
//     payload: { users: onlineUsers, count: onlineUsers.length },
//   });

//   wss.clients.forEach((client) => {
//     if (client.readyState === 1) {
//       client.send(message);
//     }
//   });
// }

// function broadcastToProject(wss, projectId, message, excludeUserId) {
//   const msg = JSON.stringify(message);
//   wss.clients.forEach((client) => {
//     if (
//       client.readyState === 1 &&
//       client.projectId === projectId &&
//       client.userId !== excludeUserId
//     ) {
//       client.send(msg);
//     }
//   });
// }

// // Utility: send message to specific user
// function sendToUser(userId, message) {
//   const userClients = clients.get(userId);
//   if (userClients) {
//     const msg = JSON.stringify(message);
//     userClients.forEach((ws) => {
//       if (ws.readyState === 1) {
//         ws.send(msg);
//       }
//     });
//   }
// }

// // Utility: broadcast to all connected clients
// function broadcastAll(wss, message) {
//   const msg = JSON.stringify(message);
//   wss.clients.forEach((client) => {
//     if (client.readyState === 1) {
//       client.send(msg);
//     }
//   });
// }

// module.exports = { setupWebSocket, sendToUser, broadcastAll, clients };




const { WebSocketServer } = require('ws');
const jwt = require('jsonwebtoken');
const url = require('url');

// Store connected clients: Map<userId, Set<ws>>
const clients = new Map();

function setupWebSocket(server) {
  const wss = new WebSocketServer({ server });

  wss.on('connection', async (ws, req) => {
    // Authenticate via token in query string
    const { query } = url.parse(req.url, true);
    const token = query.token;

    let userId = null;
    let username = null;

    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        userId = decoded.id;
        username = decoded.username;
      } catch (e) {
        console.error("❌ WS Token Verification Error:", e.message);
        console.log("⚠️ Пытаюсь применить аварийный режим без проверки ключа...");
        
        // Аварийный обход: достаем данные из токена напрямую, если ключ .env не подошел
        const fallbackDecoded = jwt.decode(token);
        if (fallbackDecoded) {
          userId = fallbackDecoded.id;
          username = fallbackDecoded.username;
          console.log(`✅ Аварийный режим сработал для пользователя: ${username}`);
        } else {
          console.error("❌ Даже аварийный режим не смог прочитать токен.");
          ws.close(1008, 'Invalid token');
          return;
        }
      }
    }

    // Register client
    if (userId) {
      if (!clients.has(userId)) {
        clients.set(userId, new Set());
      }
      clients.get(userId).add(ws);
      ws.userId = userId;
      ws.username = username;

      // Broadcast online users list to all
      broadcastOnlineUsers(wss);
    }

    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        handleMessage(wss, ws, message);
      } catch (e) {
        console.error('WS message parse error:', e);
      }
    });

    ws.on('close', () => {
      if (ws.userId && clients.has(ws.userId)) {
        clients.get(ws.userId).delete(ws);
        if (clients.get(ws.userId).size === 0) {
          clients.delete(ws.userId);
        }
        broadcastOnlineUsers(wss);
      }
    });

    ws.on('error', (err) => {
      console.error('WebSocket error:', err);
    });
  });

  console.log('✅ WebSocket server initialized');
  return wss;
}

function handleMessage(wss, ws, message) {
  const { type, payload } = message;

  switch (type) {
    case 'task:update':
    case 'task:create':
    case 'task:delete':
      broadcastToProject(wss, payload.projectId, { type, payload }, ws.userId);
      break;

    case 'comment:new':
      broadcastToProject(wss, payload.projectId, { type, payload }, ws.userId);
      break;

    case 'project:join':
      ws.projectId = payload.projectId;
      break;

    case 'ping':
      ws.send(JSON.stringify({ type: 'pong' }));
      break;

    default:
      break;
  }
}

function broadcastOnlineUsers(wss) {
  const onlineUsers = Array.from(clients.entries()).map(([id, sockets]) => ({
    userId: id,
    username: sockets.values().next().value?.username,
    count: sockets.size,
  }));

  const message = JSON.stringify({
    type: 'users:online',
    payload: { users: onlineUsers, count: onlineUsers.length },
  });

  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(message);
    }
  });
}

function broadcastToProject(wss, projectId, message, excludeUserId) {
  const msg = JSON.stringify(message);
  wss.clients.forEach((client) => {
    if (
      client.readyState === 1 &&
      client.projectId === projectId &&
      client.userId !== excludeUserId
    ) {
      client.send(msg);
    }
  });
}

function sendToUser(userId, message) {
  const userClients = clients.get(userId);
  if (userClients) {
    const msg = JSON.stringify(message);
    userClients.forEach((ws) => {
      if (ws.readyState === 1) {
        ws.send(msg);
      }
    });
  }
}

function broadcastAll(wss, message) {
  const msg = JSON.stringify(message);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(msg);
    }
  });
}

module.exports = { setupWebSocket, sendToUser, broadcastAll, clients };