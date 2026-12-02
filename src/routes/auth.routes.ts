import { Router } from "express";
import { RegisterService } from "../controller/register.controller.ts";
import checkSchema from "../middleware/validate.ts";
import { authSchemaLogin, authSchemaRegister } from "../validation/auth.schema.ts";
import { mapperUserToDTO } from "../lib/mappers.ts";
import { LoginService } from "../controller/login.controller.ts";
import { UserRebository } from "../Repositories/user.repository.ts";
import { ApplicationError } from "../lib/errors.ts";
import { Env } from "../lib/env.ts";
import checkAuth from "../middleware/checkAuth.ts";
const registerService = new RegisterService();
const loginService = new LoginService();
const userRebository = new UserRebository();
export const authRoute = Router();
authRoute.post("/register", checkSchema(authSchemaRegister), async (req, res) => {
    // get the email and password from body
    const { email, password } = req.body;
    //get the user from service
    const { user, token } = await registerService.Register(email, password);
    // send the token in cookie
    res.cookie("flashcards_token", token, {
        httpOnly: true,
        sameSite: "lax",
        secure: Env.NODE_ENV === "production",
        maxAge: 7 * 24 * 60 * 60 * 1000
    }).status(201).json({ user: mapperUserToDTO(user) })
})
authRoute.post("/login", checkSchema(authSchemaLogin), async (req, res) => {
    // get the email and password from body
    const { email, password } = req.body;
    //get the user from service
    const { user, token } = await loginService.login(email, password);
    // send the token in cookie
    res.cookie("flashcards_token", token, {
        httpOnly: true,
        sameSite: "lax",
        secure: Env.NODE_ENV === "production",
        maxAge: 7 * 24 * 60 * 60 * 1000
    }).status(200).json({ user: mapperUserToDTO(user) })
})
authRoute.post("/logout", async (_req, res) => {
    // remove the cookie
    return res.status(200).clearCookie("flashcards_token").json({ ok: true });
})
authRoute.get("/me", checkAuth, async (req, res) => {
    // find the user from database
    const user = await userRebository.findById(req.user.userId);
    //  if not found 404
    if (!user) {
        throw new ApplicationError("User not found", 404);
    }
    return res.status(200).json({
        user: mapperUserToDTO(user)
    });
});
