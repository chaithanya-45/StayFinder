const express=require('express');
const router=express.Router();

const wrapAsync = require('../utils/wrapAsync.js');
const passport=require("passport");
const { saveRedirectUrl } = require('../middleware.js');
const userController=require("../controllers/users.js");

router.route("/signup")
    .get(userController.signUpPage)
    .post(wrapAsync(userController.signUp));

router.route("/login")
    .get(userController.loginPage)
    .post(
        saveRedirectUrl,
        passport.authenticate("local",{failureRedirect:'/login',failureFlash:true}),
        userController.loginWithPassword
    );

router.get("/logout",userController.logoutPage);

module.exports=router;