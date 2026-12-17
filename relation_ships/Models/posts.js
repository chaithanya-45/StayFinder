const mongoose = require('mongoose');
const { Schema } = mongoose;

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/relationDemo');
}
const userSchema = new Schema({
    name:String,
    email:String
});

const postSchema=new Schema({
    content:String,
    likes:Number,
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User'
    }
});

const User=mongoose.model('User',userSchema);
const Post=mongoose.model('Post',postSchema);

const addUser=async()=>{
    const user1=await new User({
        name:"John Doe",
        email:"chhahha@45.com"
    }).save();
    await new Post({
        content:"This is my first post!",
        likes:0,
        user:user1._id
    }).save();
    await new Post({
        content:"This is my second post!",
        likes:0,
        user:user1._id
    }).save();
    const posts = await Post.find({ user: user1._id }).populate('user');
    console.log(posts);
}

main()
    .then(() => {
        console.log("Connected to MongoDB");
        return addUser();
    })
    .catch(err => {
        console.error(err);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());