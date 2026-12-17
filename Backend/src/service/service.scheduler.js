const usermodel = require('../model/user.schema');

const SCHEDULER_INTERVAL_MS = 1000;

function createDuePostPublisher(postModel) {
   return async function publishDuePosts(now = new Date()) {
      const result = await postModel.updateMany(
         {
            status: 'scheduled',
            scheduledAt: { $lte: now },
         },
         {
            $set: { status: 'published' },
         },
      );

      return result.modifiedCount;
   };
}

const publishDuePosts = createDuePostPublisher(usermodel);

function startScheduledPostWorker() {
   let stopped = false;
   let timeout;

   async function run() {
      try {
         const publishedCount = await publishDuePosts();
         if (publishedCount > 0) {
            console.log(`Published ${publishedCount} scheduled post(s).`);
         }
      } catch (error) {
         console.error('Scheduled post processing failed:', error);
      }

      if (!stopped) {
         timeout = setTimeout(run, SCHEDULER_INTERVAL_MS);
      }
   }

   void run();

   return () => {
      stopped = true;
      clearTimeout(timeout);
   };
}

module.exports = {
   createDuePostPublisher,
   startScheduledPostWorker,
};
