import express from "express";
import mongoose from "mongoose";
import bodyParser from "body-parser";
import bcrypt from "bcrypt";
import path from "path";

import User from "./userModel.js";
import { MONGO_URL } from "./config.js";

const app = express();

// Body parser
app.use(bodyParser.urlencoded({ extended: true }));

// Fix __dirname for ES Modules
const __dirname = path.resolve();

// Serve public folder (HTML + CSS)
app.use(express.static(__dirname + "/public"));

// MongoDB Connection
mongoose
  .connect(MONGO_URL)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.error("DB Connection Error:", err));


// ------------------ SIGNUP ------------------
app.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) return res.send("User already exists");

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = new User({
    name,
    email,
    password: hashedPassword,
  });

  await newUser.save();
  res.send("Signup successful!");
});


// ------------------ LOGIN ------------------
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.send("User not found");

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.send("Incorrect password");

  res.send("Login successful!");
});


// ------------------ START SERVER ------------------
app.listen(3000, () => {
  console.log("Server running on port 3000");
});
