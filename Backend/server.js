const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require('dotenv').config();

const mongoose = require('mongoose');
const app = require('./src/app');
const connectDB = require('./src/db/db.js');
const usermodel = require('./src/model/user.schema');
const { startScheduledPostWorker } = require('./src/service/service.scheduler');

async function startServer() {
   await connectDB();
   await usermodel.createIndexes();
   const stopScheduledPostWorker = startScheduledPostWorker();

   const server = app.listen(3000, () => {
      console.log('Server is running on port 3000');
   });

   function shutdown() {
      stopScheduledPostWorker();
      server.close(async () => {
         await mongoose.disconnect();
         console.log('Server stopped');
      });
   }

   process.once('SIGINT', shutdown);
   process.once('SIGTERM', shutdown);
}

startServer().catch((error) => {
   console.error('Server failed to start:', error);
   process.exitCode = 1;
});
