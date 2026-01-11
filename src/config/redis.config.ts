import Redis from "ioredis";
import { serverConfig } from ".";

export function connectToRedis() {
  try {
    let connection: Redis;

    return () => {
      if (!connection) {
        connection = new Redis(serverConfig.REDIS_SERVER_URL, {
          maxRetriesPerRequest: null,
        });
        return connection;
      }

      return connection;
    };
  } catch (err) {
    console.log(`Failed to connect to Redis: ${err}`);
    throw err;
  }
}

const redis = connectToRedis();
export const redisClient = redis();
