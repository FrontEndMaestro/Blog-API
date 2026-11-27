import cloudinary from "cloudinary";
import streamifier from "streamifier";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_SECRET,
});

function streamUpload(req) {
  return new Promise((resolve, reject) => {
    let stream = cloudinary.v2.uploader.upload_stream((error, result) => {
      if (error) reject(error);
      if (result) resolve(result);
    });
    streamifier.createReadStream(req.file.buffer).pipe(stream);
  });
}

export { streamUpload };
