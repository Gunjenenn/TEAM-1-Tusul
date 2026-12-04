import express from "express";
import {
  createHousehold,
  getHousehold,
} from "../controller/household.controller.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/createHousehold", authMiddleware, createHousehold);
router.get("/getHousehold", authMiddleware, getHousehold);

export default router;
