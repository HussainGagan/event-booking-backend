import app from "./app";
import { serverConfig } from "./config";
import logger from "./config/logger.config";

app.listen(serverConfig.PORT, () => {
  logger.info(`Server is running on http://localhost:${serverConfig.PORT}`);
  logger.info(`Press Ctrl+C to stop the server.`);
});
