import { RequestHandler } from "express";
import * as service from "./auth.service";

export const signup: RequestHandler = async (req, res) => {
  const data = await service.signup(req.body);
  res.status(201).json({ success: true, message: "User registered successfully", data });
};

export const login: RequestHandler = async (req, res) => {
  const data = await service.login(req.body.email, req.body.password);
  res.status(200).json({ success: true, message: "Login successful", data });
};
