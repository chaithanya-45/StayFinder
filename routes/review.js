const express=require('express');
const router=express.Router({ mergeParams: true });
const wrapAsync=require("../utils/wrapAsync.js");
const ExpressError=require("../utils/expressError");
const Review=require("../models/review.js");
const Listing=require("../models/listing.js");

const {validateReview,isLoggedIn,isReviewAuthor}=require("../middleware.js")
const ReviewController=require("../controllers/reviews.js");

/*review routes*/
router.post("/review",isLoggedIn,validateReview, wrapAsync(ReviewController.createReview));

/*dELETE REVIEW roUTE*/
router.delete("/review/:reviewId", isLoggedIn,isReviewAuthor,wrapAsync(ReviewController.deleteReview));

module.exports=router;