const mongoose = require('mongoose');
const initData = require('./data.js');
const Listing = require('../models/listing.js');

const MONGO_URL="mongodb://127.0.0.1:27017/wanderLustDB";
main().then(()=>{
    console.log("Db is connected");
}).catch((err)=>{
    console.log(err);
});

async function main(){
    await mongoose.connect(MONGO_URL);
};

const initDB=async()=>{
    await Listing.deleteMany({});
    initData.data=initData.data.map((obj)=>({...obj,owner:"6b16d628b9b5d85b8c41cd74"}));
    await Listing.insertMany(initData.data);
    console.log("Data initialized");
}

initDB();