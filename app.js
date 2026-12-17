if(process.env.NODE_ENV !== 'production'){
    require('dotenv').config();
}
const express=require('express');
const mongoose=require('mongoose');
const db_url=process.env.ATLAS_DB;



const app=express();
const path=require('path');
const methodOverride=require("method-override");
const ejsMate=require("ejs-mate");
const ExpressError=require("./utils/expressError.js");
const session=require("express-session");
const MongoStore=require("connect-mongo").default;
const flash=require("connect-flash");
/*Authentication stratagies*/
const passport=require("passport");
const LocalStrategy=require("passport-local");
const User=require("./models/user.js");

const store=MongoStore.create({
    mongoUrl: db_url,
    crypto: {
        secret:process.env.SECRET,
    },
    touchAfter: 24 * 3600
});

store.on("error",(err)=>{
    console.log("error occured",err);
});

const sessionOptions={
    secret:process.env.SECRET,
    resave:false,
    saveUninitialized:true,
    store,
    cookie:{
        maxAge:1000*60*60*24*7,
        expires:Date.now()+1000*60*60*24*7,
        httpOnly:true
    }
}


app.use(session(sessionOptions));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


app.use((req,res,next)=>{
    res.locals.successMessage=req.flash("success");
    res.locals.errorMessage=req.flash("error");
    res.locals.currUser=req.user;
    next();
});

/*demo user*/
// app.get("/demouser",async(req,res)=>{
//     let fakeuser=new User({
//         email:"student@gmail.com",
//         username:"Chaitu"
//     });
//     let registeredUser=await User.register(fakeuser,"helloworld");
//     res.send(registeredUser);
// });

/*connecting to the routes*/
const listingRouter=require("./routes/listing.js");
const reviewRouter=require("./routes/review.js");
const { getMaxListeners } = require('cluster');
const userRouter=require("./routes/user.js");


app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname,"/public")));
app.engine('ejs',ejsMate);

main().then(()=>{
    console.log("MongoDb is connected");
    app.listen(8080,()=>{
        console.log("Server is running on port 8080");
    });
}).catch((err)=>{
    console.error("Failed to start application:", err);
    process.exitCode=1;
});

async function main(){
    if(!db_url){
        throw new Error("ATLAS_DB environment variable is not set");
    }
    await mongoose.connect(db_url);
};



app.use("/listings", listingRouter);
app.use("/listings/:id", reviewRouter);
app.use("/",userRouter);

/*When the route is not Found*/
app.all("/{*splat}",(req,res,next)=>{
    next(new ExpressError(404,"Page Not Found"));

});

app.use((err,req,res,next)=>{
    let {statusCode=500,message="Something went wrong"}=err;
    res.status(statusCode).render("listings/error.ejs",{message});
});