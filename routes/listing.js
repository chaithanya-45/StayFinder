const express=require('express');
const router=express.Router();
const wrapAsync=require("../utils/wrapAsync.js");
const Listing=require("../models/listing.js");
const { isLoggedIn, isOwner,validateListing} = require("../middleware.js");
const ListingController=require("../controllers/listing.js");
const multer=require("multer");
const {storage}=require("../CloudConfig.js");
const upload=multer({storage});
/*Index route*/
/*CREATE ROUTE*/
router.route("/").get(wrapAsync(ListingController.index))
.post(
    isLoggedIn,
    upload.single('listing[image]'),
    validateListing,
    wrapAsync(ListingController.createListing)
);


/*New Route*/
router.get("/new",isLoggedIn,ListingController.newForm);

/*Show Route*/
/*UPDATE ROUTE*/
/*DELETE ROUTE*/
router.route("/:id").get( wrapAsync(ListingController.showListings))
.put(
    isLoggedIn,
    isOwner,
    upload.single('listing[image]'),
    validateListing,
    wrapAsync(ListingController.updateTheList)
)
.delete(isLoggedIn,isOwner, wrapAsync(ListingController.deleteTheListing));

/*EDIT ROUTE*/
router.get("/:id/edit",isLoggedIn,isOwner, wrapAsync(ListingController.EditTheListing));

module.exports=router;