import 'dotenv/config';
import app from './app.js';
import { checkDbConnection } from './db/index.js';
import { backfillEmbeddings } from './services/search.service.js';

const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    await checkDbConnection();
    app.listen(PORT, (error) => {
      if (error) throw error; // e.g. port already in use: stop instead of saying "running"
      console.log(`Server running on http://localhost:${PORT}`);
    });
    void backfillEmbeddings(); // in the background: old notes get their embeddings
  } catch (error) {
    console.error('Could not connect to the database:', error);
    process.exit(1);
  }
};

start();
