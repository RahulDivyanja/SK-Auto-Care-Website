export const adminOrderNotificationTemplate = (order) => {
	// normalize fields
	const orderId = order.orderId || order._id || order.id || "";
	const customerName = order.userName || order.customerName || "Customer";
	const email = order.userEmail || order.email || "";
	const mobile = order.mobile || order.phone || order.userPhone || "";
	const address = order.address || "";
	const items = order.productList || order.items || [];
	const totalAmount = Number(order.totalAmount || 0);
	const paymentStatus = (order.paymentStatus || "pending").toLowerCase();
	const stripeSessionId = order.stripeSessionId || "";
	const createdAt = order.createdAt || new Date();

	const orderDate = new Date(createdAt).toLocaleString("en-US", {
		year: "numeric",
		month: "short",
		day: "numeric",
		hour: "numeric",
		minute: "2-digit",
	});

	const itemsRows = Array.isArray(items)
		? items
				.map(
					(item) => `
				<tr>
					<td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name || "Product"}</td>
					<td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity || 1}</td>
					<td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">$${(item.price || 0).toFixed(2)}</td>
					<td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">$${(
						(item.price || 0) * (item.quantity || 1)
					).toFixed(2)}</td>
				</tr>
			`
				)
				.join("")
		: "";

	const itemsText = Array.isArray(items)
		? items
				.map(
					(item) =>
						`${item.name || "Product"} | qty ${item.quantity || 1} | $${(
							item.price || 0
						).toFixed(2)} | subtotal $${(
							(item.price || 0) * (item.quantity || 1)
						).toFixed(2)}`
				)
				.join("\n")
		: "";

	const htmlContent = `
<!DOCTYPE html>
<html>
<head>
	<meta charset="utf-8" />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<title>New Order</title>
</head>
<body style="margin:0;padding:0;font-family:Arial,sans-serif;background:#f6f7fb;">
	<table width="100%" cellpadding="0" cellspacing="0" style="background:#f6f7fb;padding:20px 0;">
		<tr>
			<td align="center">
				<table width="640" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:10px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.08);">
					<tr>
						<td style="background:#111827;color:#fff;padding:24px 28px;font-size:20px;font-weight:700;">
							New Order Received
						</td>
					</tr>
					<tr>
						<td style="padding:24px 28px; color:#111827;">
							<p style="margin:0 0 16px 0;font-size:16px;">Order <strong>${orderId}</strong> was just placed.</p>
							<table width="100%" cellpadding="6" cellspacing="0" style="background:#f8fafc;border-radius:8px;margin:12px 0 18px 0;">
								<tr>
									<td style="color:#555;font-size:13px;">Customer</td>
									<td style="color:#111;font-size:14px;font-weight:600;text-align:right;">${customerName}</td>
								</tr>
								<tr>
									<td style="color:#555;font-size:13px;">Email</td>
									<td style="color:#111;font-size:14px;text-align:right;">${email}</td>
								</tr>
								<tr>
									<td style="color:#555;font-size:13px;">Mobile</td>
									<td style="color:#111;font-size:14px;text-align:right;">${mobile}</td>
								</tr>
								<tr>
									<td style="color:#555;font-size:13px;">Address</td>
									<td style="color:#111;font-size:14px;text-align:right;">${address}</td>
								</tr>
								<tr>
									<td style="color:#555;font-size:13px;">Placed</td>
									<td style="color:#111;font-size:14px;text-align:right;">${orderDate}</td>
								</tr>
								<tr>
									<td style="color:#555;font-size:13px;">Payment</td>
									<td style="text-align:right;">
										<span style="display:inline-block;padding:4px 10px;border-radius:12px;font-size:12px;color:#fff;background:${paymentStatus === "paid" ? "#059669" : "#d97706"};">
											${paymentStatus === "paid" ? "Paid" : "Pending"}
										</span>
									</td>
								</tr>
								${stripeSessionId
									? `<tr><td style="color:#555;font-size:13px;">Stripe Session</td><td style="color:#111;font-size:14px;text-align:right;">${stripeSessionId}</td></tr>`
									: ""}
							</table>

							<h3 style="margin:18px 0 10px 0;font-size:16px;color:#111;">Items</h3>
							<table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
								<thead>
									<tr style="background:#f3f4f6;color:#374151;font-size:13px;text-align:left;">
										<th style="padding:10px;">Product</th>
										<th style="padding:10px;text-align:center;">Qty</th>
										<th style="padding:10px;text-align:right;">Price</th>
										<th style="padding:10px;text-align:right;">Subtotal</th>
									</tr>
								</thead>
								<tbody>
									${itemsRows || `<tr><td colspan="4" style="padding:12px;text-align:center;color:#6b7280;">No items provided</td></tr>`}
									<tr>
										<td colspan="3" style="padding:12px 10px;text-align:right;font-weight:700;border-top:1px solid #e5e7eb;color:#111;">Total</td>
										<td style="padding:12px 10px;text-align:right;font-weight:700;border-top:1px solid #e5e7eb;color:#111;">$${totalAmount.toFixed(2)}</td>
									</tr>
								</tbody>
							</table>

							<p style="margin:22px 0 8px 0;font-size:13px;color:#6b7280;">Please review and fulfill this order. If payment is pending, wait for webhook/verification before shipping.</p>
						</td>
					</tr>
					<tr>
						<td style="background:#f3f4f6;color:#6b7280;font-size:12px;padding:14px 28px;text-align:center;">
							SK Auto Care · Admin Notification
						</td>
					</tr>
				</table>
			</td>
		</tr>
	</table>
</body>
</html>
	`;

	const textContent = `NEW ORDER RECEIVED\n\nOrder: ${orderId}\nPlaced: ${orderDate}\nPayment: ${paymentStatus}\nStripe Session: ${stripeSessionId}\n\nCustomer\n---------\n${customerName}\n${email}\n${mobile}\n${address}\n\nItems\n-----\n${itemsText || "(none)"}\n\nTOTAL: $${totalAmount.toFixed(2)}\n\nPlease review and fulfill. If payment is pending, wait for webhook/verification before shipping.`;

	return {
		subject: `New Order - ${orderId || "SK Auto Care"}`,
		htmlContent,
		textContent,
	};
};

