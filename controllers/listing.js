
const Listing = require("../models/listing.js");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const ExpressError = require("../utils/expressError.js");
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

/*Index route*/
module.exports.index=async (req, res) => {
    const search = typeof req.query.search === "string"
        ? req.query.search.trim()
        : "";
    const searchExpression = search
        ? new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")
        : null;
    const filter = searchExpression
        ? {
            $or: [
                { title: searchExpression },
                { location: searchExpression },
                { country: searchExpression },
                { description: searchExpression }
            ]
        }
        : {};
    const allListings = await Listing.find(filter);
    res.render("listings/index.ejs", { allListings, search });
};

module.exports.newForm=async(req,res)=>{
     res.render("listings/new.ejs");
};

module.exports.showListings=async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id).populate({
        path: "reviews",
        populate: { path: "author" },
    }).populate("owner");
    if(!listing){
        req.flash("error","Sorry!Listing not found that you are looking for");
        return res.redirect("/listings");
    }
    const coordinates = listing.geometry && listing.geometry.coordinates;
    if (!Array.isArray(coordinates) || coordinates.length !== 2) {
        const response = await geocodingClient.forwardGeocode({
            query: `${listing.location}, ${listing.country}`,
            limit: 1
        }).send();
        const feature = response.body.features && response.body.features[0];
        if (!feature || !feature.geometry || !Array.isArray(feature.geometry.coordinates) || feature.geometry.coordinates.length !== 2) {
            throw new ExpressError(400, "Could not find coordinates for this location.");
        }
        listing.geometry = feature.geometry;
        listing.geocodingProperties = feature.properties;
        await listing.save();
    }
    res.render("listings/show.ejs", { listing });
};

module.exports.createListing = async (req, res) => {
    const { location, country } = req.body.listing;
    const response = await geocodingClient.forwardGeocode({
        query: `${location}, ${country}`,
        limit: 1
    }).send();
    const feature = response.body.features[0];
    if (!feature) {
        throw new ExpressError(400, "Could not find coordinates for this location.");
    }

    const newListing=new Listing(req.body.listing);
    newListing.owner=req.user._id;
    newListing.geometry=feature.geometry;
    newListing.geocodingProperties=feature.properties;
    if(req.file){
        const url=req.file.path;
        const filename=req.file.filename;
        newListing.image={url,filename};
    }
    await newListing.save();
    req.flash("success","Listing created succesfully");
    res.redirect("/listings");
};

module.exports.EditTheListing=async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
     if(!listing){
        req.flash("error","Sorry!Listing not found that you are looking for");
        return res.redirect("/listings");
    }
    const imageUrl = typeof listing.image === "string"
        ? listing.image
        : listing.image && listing.image.url;
    let originalImageUrl = imageUrl;
    if (originalImageUrl && originalImageUrl.includes("/upload/")) {
        originalImageUrl = originalImageUrl.replace(
            "/upload/",
            "/upload/h_150,w_150/"
        );
    }
    res.render("listings/edit.ejs", { listing, originalImageUrl ,originalImageUrl});
};

module.exports.updateTheList=async (req, res) => {
    const { id } = req.params;
    const listing=await Listing.findById(id);
    if(!listing){
        req.flash("error","Listing not found.");
        return res.redirect("/listings");
    }
    listing.set(req.body.listing);
    if(typeof req.file!="undefined"){
        listing.image={
            url:req.file.path,
            filename:req.file.filename
        };
    }
    await listing.save();
     req.flash("success","Listing updated succesfully");
    res.redirect(`/listings/${id}`);
};

module.exports.deleteTheListing=async (req, res) => {
    const { id } = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success","Listing deleted succesfully");
    res.redirect("/listings");
};