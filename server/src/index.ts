/**
 * FIFA World Cup 2026 Smart Stadium Operations Server
 * @module server/index
 */
import app from './app';
import { env } from './config/env';

const port = env.PORT || 3001;

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
