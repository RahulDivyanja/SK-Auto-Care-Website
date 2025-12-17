import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import { getStripe,sanitizeImageUrl } from "../config/stripe.js";
import { sendEmail } from "../services/emailService.js";
import { orderConfirmationTemplate } from "../templates/emailTemplates.js";
import dotenv from "dotenv";
import { adminOrderNotificationTemplate } from "../templates/AdminEmail.js";
dotenv.config();

export const stripePayment = async (req, res) => {
  try {
    const {product,quantity: rawQuantity } = req.body;
    const productId = product?._id;
    if (!productId) {
      return res.status(400).json({ error: "Product ID is required" });
    }

    const productDB = await Product.findById(productId);
    if (!productDB) {
      return res.status(404).json({ error: "Product not found" });
    }

    const quantity = Math.max(1, Math.min(parseInt(rawQuantity, 10) || 1, 100));
    const stripe = getStripe();

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    if (!process.env.FRONTEND_URL) {
      console.warn("FRONTEND_URL not set; using http://localhost:5173 for success/cancel URLs");
    }

    // sanitize images: strip invalid/too-long URLs
    const images = Array.isArray(product?.images)
      ? product.images
      : [product?.image];
    const sanitizedImages = (images || [])
      .map(sanitizeImageUrl)
      .filter(Boolean)
      .slice(0, 8);

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: productDB.name,
              description: productDB.description,
              images: sanitizedImages,
            },
            unit_amount: Math.round(productDB.price * 100),
          },
          quantity,
        },
      ],
      success_url: `${frontendUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${frontendUrl}/cancel?session_id={CHECKOUT_SESSION_ID}`,
    });

    res.json({ id: session.id, url: session.url });
  } catch (error) {
    console.error("Stripe error:", error);
    res.status(500).json({ error: "Payment failed" });
  }
};

export const verifyStripeSession = async (req, res) => {
  try {
    const { session_id } = req.query;
    if (!session_id)
      return res.status(400).json({ error: "session_id is required" });

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(session_id, {
      expand: ["payment_intent"],
    });

    const isPaidInStripe = session.payment_status === "paid";

    if (isPaidInStripe) {
      const order = await Order.findOne({ stripeSessionId: session_id });

      if (!order) {
        console.warn("No order found for stripeSessionId:", session_id);
      } else {
        if (order.paymentStatus !== "paid") {
            
          order.paymentStatus = "paid";
          order.status = "confirmed";
          await order.save();
          console.log("Order updated as paid:", order._id);

          const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
          if (adminEmail) {
            const { subject, htmlContent, textContent } = adminOrderNotificationTemplate(order);
            sendEmail(adminEmail, `New Order Paid: ${order.orderId}`, htmlContent, textContent)
              .then(() => console.log("Admin notification email sent"))
              .catch((err) => console.error("Admin email failed", err));
          }
          // Send confirmation email
          if (order.userEmail) {
            const { subject, htmlContent, textContent } = orderConfirmationTemplate(order);
            
            sendEmail(order.userEmail, subject, htmlContent, textContent)
              .then(() => console.log("Email sent"))
              .catch((err) => console.error("Email failed", err));
          }
        } else {
            console.log("Order already verified. Skipping DB update and Email.");
        }
      }
    }

    return res.json({
      paid: isPaidInStripe,
      amount_total: session.amount_total,
      currency: session.currency,
      payment_intent_status: session.payment_intent?.status || null,
      id: session.id,
    });
  } catch (err) {
    console.error("Verify session error:", err);
    return res.status(500).json({ error: "Failed to verify payment session" });
  }
};


