import { body, matchedData, validationResult } from "express-validator";
import bcrypt from "bcrypt";
import passport from "passport";
import "../config/passport.js";
import * as postModel from "..//models/post.js";
import * as userModel from "..//models/user.js";
import { CustomAuthorizationError } from "../errors/CustomAuthorizationError.js";
import { json } from "express";

import multer from "multer";
import { streamUpload } from "../config/cloudinary.js";
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const validations = [
  body("title").trim().notEmpty().withMessage("Title can not be empty"),
  body("text").trim().notEmpty().withMessage("Post text can not be empty"),
];

const createPost = [
  passport.authenticate("jwt", { session: false }),
  validations,
  upload.single("photo"),
  async (req, res) => {
    console.log("body is", req.body);
    console.log("file is", req.file);
    let result = await streamUpload(req);
    let postData = {
      userId: req.user.id,
      pictureUrl: result.url,
      title: req.body.title,
      text: req.body.text,
      published: req.body.published ? true : false,
    };

    const post = await postModel.createPost(postData);
    res.status(200).json({ post });
  },
];

async function getPost(req, res) {
  const postId = req.params.postId;

  const post = await postModel.getPost(postId);
  if (!post) {
    return res.json({ message: "Post not found" });
  }
  res.json(post);
}

async function getAllPosts(req, res) {
  const posts = await postModel.getAllPost();
  res.json(posts);
}

async function likePost(req, res) {
  const postId = req.params.postId;
  console.log(postId);
  const post = await postModel.likePost(postId);
  res.json(post);
}

const publishPost = [
  passport.authenticate("jwt", { session: false }),
  async function (req, res) {
    const postId = req.params.postId;
    const getPost = await postModel.getPost(postId);
    if (getPost.authorId == req.user.id) {
      const post = await postModel.publishPost(postId);
      res.json(post);
    } else {
      throw new CustomAuthorizationError("Access denied");
    }
  },
];

const updatePost = [
  passport.authenticate("jwt", { session: false }),
  upload.single("photo"),
  async function (req, res) {
    const postId = req.params.postId;
    const getPost = await postModel.getPost(postId);
    let cloudinaryData = "";
    console.log(req.body);
    console.log("file is", req.file);
    if (getPost.authorId == req.user.id) {
      //console.log("checking what photo contains", typeof req.body.photo);
      if (req.file != undefined) {
        cloudinaryData = await streamUpload(req);
        console.log(cloudinaryData);
        console.log("oooaaa");
      }

      const postData = {
        id: req.params.postId,
        title: req.body.title,
        text: req.body.text,
        pictureUrl: cloudinaryData != "" ? cloudinaryData.url : "",
        published: req.body.published,
      };
      console.log("updated post is", postData);
      const post = await postModel.updatePost(postData);
      res.json({ message: "Post updated Sucessfully" });
    } else {
      throw new CustomAuthorizationError("Access denied");
    }
  },
];

const deletePost = [
  passport.authenticate("jwt", { session: false }),
  async function (req, res) {
    const postId = req.params.postId;
    const getPost = await postModel.getPost(postId);
    if (getPost.authorId == req.user.id) {
      const postId = req.params.postId;
      await postModel.deletePost(postId);
      res.json({ message: "post delete successfully" });
    } else {
      throw new CustomAuthorizationError("Access denied");
    }
  },
];

async function getAllUserPosts(req, res) {
  const userId = req.params.userId;
  const posts = await postModel.getPostByUser(userId);
  res.json({ posts });
}

async function getPostComment(req, res) {
  const comments = await postModel.getPostComment(req.params.postId);
  res.json(comments);
}

export {
  createPost,
  getPost,
  getAllPosts,
  likePost,
  publishPost,
  updatePost,
  deletePost,
  getAllUserPosts,
  getPostComment,
};
