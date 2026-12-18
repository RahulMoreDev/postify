const express = require('express');
const multer = require('multer');
const mongoose = require('mongoose');
const usermodel = require('./model/user.schema');
const uploadImage = require('./service/service.storage');
const connectDB = require('./db/db');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());
app.use(async (req, res, next) => {
   await connectDB();
   next();
});

const upload = multer({
   storage: multer.memoryStorage(),
   limits: { fileSize: 10 * 1024 * 1024 },
   fileFilter: (req, file, callback) => {
      if (!file.mimetype.startsWith('image/')) {
         const error = new Error('Choose an image file to continue.');
         error.statusCode = 400;
         callback(error);
         return;
      }
      callback(null, true);
   },
});

app.post('/create-post', upload.single('image'), async (req, res) => {
   const caption = typeof req.body.caption === 'string' ? req.body.caption.trim() : '';
   const status = req.body.status || 'published';
   if (!caption) {
      return res.status(400).json({ message: 'Add a caption before saving your post.' });
   }
   if (!['published', 'draft', 'scheduled'].includes(status)) {
      return res.status(400).json({ message: 'Choose a valid post status.' });
   }

   let scheduledAt;
   if (status === 'scheduled') {
      scheduledAt = new Date(req.body.scheduledAt);
      if (!req.body.scheduledAt || Number.isNaN(scheduledAt.getTime()) || scheduledAt <= new Date()) {
         return res.status(400).json({ message: 'Choose a future date and time for your post.' });
      }
   } else if (req.body.scheduledAt) {
      return res.status(400).json({ message: 'A scheduled date is only valid for scheduled posts.' });
   }

   let image;
   if (req.file) {
      const uploadResult = await uploadImage(req.file.buffer, req.file.originalname);
      image = uploadResult.url;
   }

   const post = await usermodel.create({ image, caption, status, scheduledAt });
   return res.status(201).json({
      message: 'Post saved successfully',
      post,
   });
})

app.get('/get-posts', async (req, res) => {
   const posts = await usermodel.find().sort({ createdAt: -1 });
   return res.status(200).json({
      message: 'Posts fetched successfully',
      posts
   })
})

app.delete('/posts/:id', async (req, res) => {
   if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid post id.' });
   }

   const post = await usermodel.findByIdAndDelete(req.params.id);
   if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
   }

   return res.status(200).json({ message: 'Post deleted successfully.' });
})

app.use((error, req, res, next) => {
   console.error(error);
   const statusCode = error instanceof multer.MulterError
      ? error.code === 'LIMIT_FILE_SIZE' ? 413 : 400
      : error.statusCode || 500;
   const message = statusCode < 500
      ? error.message
      : 'The post could not be saved. Please try again.';
   return res.status(statusCode).json({ message });
});


module.exports = app;