
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

export const signup = async (req, res) => {
  try {
    const body = req.body;

    console.log("Signup body:", body);

    const isUserExist = await User.findOne({
      email: body.email
    });

    if (isUserExist) {
      return res.status(400).json("User already exists");
    }

    const hashedPass = await bcrypt.hash(body.password, 10);

    const response = await User.create({
      username: body.username,
      email: body.email,
      password: hashedPass
    });

    const token = jwt.sign({
      email: response.email,
      username: response.username,
      _id: response._id
    }, process.env.JWT_SECRET, { expiresIn: "1h" });

    return res.json(token);

  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const body = req.body;

    const isUserExist = await User.findOne({
      email: body.email
    }).select("+password");

    if (!isUserExist) {
      return res.status(400).json("User not found");
    }

    const isPassCorrect = await bcrypt.compare(
      body.password,
      isUserExist.password
    );

    if (!isPassCorrect) {
      return res.status(400).json("Password incorrect");
    }

    const token = jwt.sign({
      email: isUserExist.email,
      username: isUserExist.username,
      _id: isUserExist._id
    }, process.env.JWT_SECRET, { expiresIn: "1h" });

    return res.json(token);

  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

export const profile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .select("-password");

        if (!user) {
            return res.status(404).json("User not found");
        }

        return res.json(user);

    } catch (error) {
        return res.status(400).json({
            message: error.message
        });
    }
};
