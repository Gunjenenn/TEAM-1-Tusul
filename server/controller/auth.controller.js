import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import { getOrCreateHousehold } from "../utils/household.js";

const createToken = (user) => {
  return jwt.sign({
    email: user.email,
    username: user.username,
    _id: user._id
  }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

export const signup = async (req, res) => {
  try {
    const body = req.body;

    if (!body.username || !body.email || !body.password) {
      return res.status(400).json("Бүх талбарыг бөглөнө үү");
    }
    if (body.password.length < 6) {
      return res.status(400).json("Нууц үг дор хаяж 6 тэмдэгт байна");
    }

    const email = body.email.trim().toLowerCase();

    const isUserExist = await User.findOne({
      email: email
    });

    if (isUserExist) {
      return res.status(400).json("Энэ имэйлээр бүртгэл үүссэн байна");
    }

    const hashedPass = await bcrypt.hash(body.password, 10);

    const response = await User.create({
      username: body.username.trim(),
      email: email,
      password: hashedPass
    });

    await getOrCreateHousehold(response);

    return res.json(createToken(response));

  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const body = req.body;

    if (!body.email || !body.password) {
      return res.status(400).json("Имэйл болон нууц үгээ оруулна уу");
    }

    const isUserExist = await User.findOne({
      email: body.email.trim().toLowerCase()
    }).select("+password");

    if (!isUserExist) {
      return res.status(400).json("Хэрэглэгч олдсонгүй");
    }

    const isPassCorrect = await bcrypt.compare(
      body.password,
      isUserExist.password
    );

    if (!isPassCorrect) {
      return res.status(400).json("Нууц үг буруу байна");
    }

    return res.json(createToken(isUserExist));

  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

export const profile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .select("-password");

        if (!user) {
            return res.status(404).json("Хэрэглэгч олдсонгүй");
        }

        return res.json(user);

    } catch (error) {
        return res.status(400).json({
            message: error.message
        });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const username = (req.body.username || "").trim();
        if (!username) {
            return res.status(400).json("Хэрэглэгчийн нэр хоосон байна");
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { username: username },
            { new: true, runValidators: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json("Хэрэглэгч олдсонгүй");
        }

        return res.json({ user: user, token: createToken(user) });
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};
