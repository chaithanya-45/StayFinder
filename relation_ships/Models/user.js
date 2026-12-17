const mongoose = require('mongoose');
const { Schema } = mongoose;

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/relationDemo');
}
main().then(() => {
    console.log("Connected to MongoDB");
}).catch(err=>{
    console.error(err);
});

const userSchema = new Schema({
    UserName: String,
    address: [{
        location: String,
        city: String
    }]
});

const User = mongoose.model('User', userSchema);

const addUsers=async()=>{
    const user = new User({
        UserName: "John Doe",
        address: [{ location: "123 Main St", city: "New York" }]
    });
    user.address.push({ location: "456 Elm St", city: "Los Angeles" });
    const result = await user.save();
    console.log(result);
};

main()
    .then(() => {
        console.log("Connected to MongoDB");
        return addUsers();
    })
    .then(() => console.log("User added"))
    .catch(err => {
        console.error(err);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());