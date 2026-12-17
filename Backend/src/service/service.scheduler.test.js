const assert = require('node:assert/strict');
const test = require('node:test');
const { createDuePostPublisher } = require('./service.scheduler');

test('publishes due scheduled posts but leaves future posts and drafts unchanged', async () => {
   const now = new Date('2026-12-17T12:00:00.000Z');
   const posts = [
      { status: 'scheduled', scheduledAt: new Date('2026-12-17T11:59:00.000Z') },
      { status: 'scheduled', scheduledAt: new Date('2026-12-17T12:01:00.000Z') },
      { status: 'draft', scheduledAt: new Date('2026-12-17T11:00:00.000Z') },
   ];
   const postModel = {
      async updateMany(filter, update) {
         let modifiedCount = 0;
         for (const post of posts) {
            if (post.status === filter.status && post.scheduledAt <= filter.scheduledAt.$lte) {
               Object.assign(post, update.$set);
               modifiedCount += 1;
            }
         }
         return { modifiedCount };
      },
   };

   const publishDuePosts = createDuePostPublisher(postModel);
   const publishedCount = await publishDuePosts(now);

   assert.equal(publishedCount, 1);
   assert.deepEqual(posts.map((post) => post.status), ['published', 'scheduled', 'draft']);
});

test('does not republish a post after it is already published', async () => {
   const posts = [{ status: 'published', scheduledAt: new Date('2026-12-17T11:00:00.000Z') }];
   const postModel = {
      async updateMany(filter) {
         const matches = posts.filter((post) => post.status === filter.status && post.scheduledAt <= filter.scheduledAt.$lte);
         return { modifiedCount: matches.length };
      },
   };

   const publishDuePosts = createDuePostPublisher(postModel);
   assert.equal(await publishDuePosts(new Date('2026-12-17T12:00:00.000Z')), 0);
});
