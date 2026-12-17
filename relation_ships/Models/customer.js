const mongoose = require('mongoose');
const { Schema } = mongoose;

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/relationDemo');
}
const orderSchema = new Schema({
    item:String,
    price:Number
});

const customerSchema = new Schema({
    name:String,
    orders:[
        {
        type:mongoose.Schema.Types.ObjectId,
        ref:'Order'
      },
   ]
});

customerSchema.pre("findOneAndDelete", function () {
    console.log("pre middleware: About to delete a customer");
});

customerSchema.post("findOneAndDelete", async function (customer) {
    if (!customer) {
        console.log("No customer found to delete.");
        return;
    }

    const result = await Order.deleteMany({ _id: { $in: customer.orders } });
    console.log("Deleted related orders:", result.deletedCount);
});

const Order=mongoose.model('Order',orderSchema);
const Customer=mongoose.model('Customer',customerSchema);

const addCustomer=async()=>{
    const customer=new Customer({
        name:"John Doe"
    });
    const order1=await Order.findOne({item:"Laptop"});
    const order2=await Order.findOne({item:"Phone"});
    if (!order1 || !order2) {
        throw new Error("Laptop and Phone orders must exist before adding the customer.");
    }
    customer.orders.push(order1._id, order2._id);
    await customer.save();
    await customer.populate('orders');
    console.log(customer);
}

const addCust=async()=>{
    let newCust=await new Customer({
        name:"Janeee"
    });
    let newOrder1=await new Order({
        item:"Burger",
        price:400
    });
    newCust.orders.push(newOrder1);
    await newOrder1.save();
    await newCust.save();
    console.log("new Customer added"+newCust);
    console.log("new Order added"+newOrder1);
}

const deleteCustomer = async (name) => {
    const customer = await Customer.findOneAndDelete({ name });
    if (!customer) {
        console.log(`No customer named "${name}" found.`);
    }
}

/*const addOrder=async()=>
    let result=await Order.insertMany([
        {item:"Laptop",price:1000},
        {item:"Phone",price:500},
        {item:"Tablet",price:300}
    ]);
    console.log(result);
}*/
main()
    .then(() => {
        console.log("Connected to MongoDB");
        return deleteCustomer("Janeee");
    })
    .catch(err => {
        console.error(err);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());