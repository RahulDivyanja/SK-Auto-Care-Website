import mongoose from 'mongoose';

const OrderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  name: String,
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
});

const orderSchema = new mongoose.Schema({
    userName: { type: String, required: true },
    userEmail: { type: String, required: true },
    address: { type: String, required: true },
    mobile: { type: String, required: true },
    productList: { type: [OrderItemSchema], required: true },
    totalAmount: { type: Number, required: true },
    orderDate: { type: Date, default: Date.now },
    status: { type: String, default: 'Pending' },
    paymentStatus: { type: String, default: 'Unpaid' },
    
})

const Order = mongoose.model('Order', orderSchema);

export default Order;