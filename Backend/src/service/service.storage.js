const ImageKit = require('@imagekit/nodejs');

const imagekit = new ImageKit({
  privateKey: process.env.imagekit // This is the default and can be omitted
});


async function uploadImage(buffer, fileName) {

const result = await imagekit.files.upload({

  file: buffer.toString('base64'),
   fileName
});

return result;

}

module.exports = uploadImage;