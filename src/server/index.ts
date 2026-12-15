import { createApp } from './app.js';
import { config } from './config.js';
import { JsonStore } from './store/jsonStore.js';

const store = new JsonStore(config.dataFile);
const app = createApp(store);

app.listen(config.port, () => {
  console.log(`🚀 Neon Drift API v${config.version} listening on http://localhost:${config.port}`);
});
