export const orderConfirmationTemplate = (order) => {
  // Normalize field names from Order model / Stripe fallback
  const _id = order._id || order.id || order.orderId || "";
  const customerName = order.customerName || order.userName || "Customer";
  const email = order.email || order.userEmail || "";
  const mobile = order.mobile || order.phone || order.userPhone || "";
  const address = order.address || "";
  const items = order.items || order.productList || [];
  const totalAmount = Number(order.totalAmount || 0);
  const paymentStatus = (order.paymentStatus || "pending").toLowerCase();
  const createdAt = order.createdAt || new Date();

  const orderDate = new Date(createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const itemsHtml = items
    .map(
      (item) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #eee;">
        ${item.name || "Product"}
      </td>
      <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center;">
        ${item.quantity || 1}
      </td>
      <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">
        $${(item.price || 0).toFixed(2)}
      </td>
      <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">
        $${((item.price || 0) * (item.quantity || 1)).toFixed(2)}
      </td>
    </tr>
  `
    )
    .join("");

  const itemsText = items
    .map(
      (item) =>
        `${item.name || "Product"} - Qty: ${item.quantity || 1} - Price: $${(
          item.price || 0
        ).toFixed(2)} - Subtotal: $${(
          (item.price || 0) * (item.quantity || 1)
        ).toFixed(2)}`
    )
    .join("\n");

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Confirmation</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">
                Order Confirmed!
              </h1>
              <p style="margin: 10px 0 0 0; color: #ffffff; font-size: 16px;">
                Thank you for your purchase
              </p>
            </td>
          </tr>

          <!-- Order Details -->
          <tr>
            <td style="padding: 30px;">
              <p style="margin: 0 0 20px 0; font-size: 16px; color: #333;">
                Hi <strong>${customerName}</strong>,
              </p>
              <p style="margin: 0 0 20px 0; font-size: 14px; color: #666; line-height: 1.6;">
                We've received your order and will process it shortly. Here are your order details:
              </p>

              <!-- Order Info Box -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8f9fa; border-radius: 6px; margin-bottom: 20px;">
                <tr>
                  <td style="padding: 20px;">
                    <table width="100%" cellpadding="8" cellspacing="0">
                      <tr>
                        <td style="color: #666; font-size: 14px;"><strong>Order ID:</strong></td>
                        <td style="color: #333; font-size: 14px; text-align: right;">${_id}</td>
                      </tr>
                      <tr>
                        <td style="color: #666; font-size: 14px;"><strong>Order Date:</strong></td>
                        <td style="color: #333; font-size: 14px; text-align: right;">${orderDate}</td>
                      </tr>
                      <tr>
                        <td style="color: #666; font-size: 14px;"><strong>Payment Status:</strong></td>
                        <td style="color: #333; font-size: 14px; text-align: right;">
                          <span style="background-color: ${
                            paymentStatus === "paid" ? "#10b981" : "#f59e0b"
                          }; color: white; padding: 4px 12px; border-radius: 12px; font-size: 12px;">
                            ${paymentStatus === "paid" ? "Paid" : "Pending"}
                          </span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Items Table -->
              <h2 style="margin: 30px 0 15px 0; font-size: 18px; color: #333;">Order Items</h2>
              <table width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #eee; border-radius: 6px; overflow: hidden;">
                <thead>
                  <tr style="background-color: #f8f9fa;">
                    <th style="padding: 12px; text-align: left; font-size: 14px; color: #666;">Product</th>
                    <th style="padding: 12px; text-align: center; font-size: 14px; color: #666;">Qty</th>
                    <th style="padding: 12px; text-align: right; font-size: 14px; color: #666;">Price</th>
                    <th style="padding: 12px; text-align: right; font-size: 14px; color: #666;">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsHtml}
                  <tr>
                    <td colspan="3" style="padding: 16px; text-align: right; font-weight: bold; font-size: 16px; color: #333; border-top: 2px solid #667eea;">
                      Total:
                    </td>
                    <td style="padding: 16px; text-align: right; font-weight: bold; font-size: 16px; color: #667eea; border-top: 2px solid #667eea;">
                      $${totalAmount.toFixed(2)}
                    </td>
                  </tr>
                </tbody>
              </table>

              <!-- Shipping Address -->
              <h2 style="margin: 30px 0 15px 0; font-size: 18px; color: #333;">Shipping Address</h2>
              <div style="background-color: #f8f9fa; padding: 15px; border-radius: 6px; font-size: 14px; color: #666; line-height: 1.6;">
                <p style="margin: 0 0 5px 0;"><strong style="color: #333;">${customerName}</strong></p>
                <p style="margin: 0 0 5px 0;">${address}</p>
                <p style="margin: 0 0 5px 0;">Email: ${email}</p>
                <p style="margin: 0;">Phone: ${mobile}</p>
              </div>

              <!-- Help Text -->
              <p style="margin: 30px 0 0 0; font-size: 14px; color: #666; line-height: 1.6;">
                If you have any questions about your order, please contact us at 
                <a href="mailto:skautocare831@gmail.com" style="color: #667eea; text-decoration: none;">skautocare831@gmail.com</a>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #eee;">
              <p style="margin: 0 0 10px 0; font-size: 14px; color: #333; font-weight: bold;">SK Auto Care</p>
              <p style="margin: 0; font-size: 12px; color: #999;">
                © ${new Date().getFullYear()} SK Auto Care. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  const textContent = `
ORDER CONFIRMATION

Hi ${customerName},

We've received your order and will process it shortly.

ORDER DETAILS
-------------
Order ID: ${_id}
Order Date: ${orderDate}
Payment Status: ${paymentStatus === "paid" ? "Paid" : "Pending"}

ORDER ITEMS
-----------
${itemsText}

TOTAL: $${totalAmount.toFixed(2)}

SHIPPING ADDRESS
----------------
${customerName}
${address}
Email: ${email}
Phone: ${mobile}

If you have any questions about your order, please contact us at skautocare831@gmail.com or whatsapp +971 54 753 0870.
---
© ${new Date().getFullYear()} SK Auto Care. All rights reserved.
  `;

  return {
    subject: `Order Confirmation - ${_id}`,
    htmlContent,
    textContent,
  };
};
