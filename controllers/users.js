
const User = require("../models/user.js");

module.exports.signUpPage=(req,res)=>{
    res.render("users/signup.ejs");
};


module.exports.signUp=async (req,res,next)=>{
    try{
        let{username,email,password}=req.body;
       const newUser=new User({email,username});
       const registereduser=await User.register(newUser,password);
       //console.log(registereduser);
        req.login(registereduser,(err)=>{
        if(err){
           return next(err);
        }
        req.flash("success","Welcome to WanderLust");
        res.redirect("/listings");
      });
    }
    catch(e){
        req.flash("error",e.message);
        res.redirect("/signup");
    }
};

/*login authneticiotn using pass*/
module.exports.loginWithPassword= async(req,res)=>{
        req.flash("success","Welcome back to  WANDERLUST!");
        res.redirect(res.locals.redirectUrl || "/listings");
};

/*logoutpage*/
module.exports.logoutPage=(req,res,next)=>{
    req.logout((err)=>{
        if(err){
           return next(err);
        }
        req.flash("success","you are logged out succesfully");
        res.redirect("/listings");
    });
};

module.exports.loginPage=(req,res)=>{
    res.render("users/login.ejs");
};