import 'dotenv/config';
import app from './app.js';
import { checkDbConnection } from './db/index.js';

const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    await checkDbConnection();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Could not connect to the database:', error);
    process.exit(1);
  }
};

start();
