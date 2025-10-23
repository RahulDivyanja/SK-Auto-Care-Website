import React from "react";

export const TermsContent = () => (
  <div className="prose max-w-none text-sm text-gray-700">
    <h3>SK Auto Care – Terms and Conditions</h3>
    <p className="text-xs text-gray-500">Last updated: [Insert Date]</p>

    <p>
      Welcome to SK Auto Care. These Terms and Conditions ("Terms") govern your
      use of our website and services. By accessing or purchasing from our
      website, you agree to comply with these Terms. Please read them carefully
      before proceeding with any purchase.
    </p>

    <h4>1. General Information</h4>
    <p>
      SK Auto Care is an online platform that sells genuine and aftermarket auto
      parts for various vehicle brands. By using our website, you confirm that
      you are at least 18 years old or have legal consent from a
      parent/guardian. We reserve the right to modify or update these Terms at
      any time without prior notice.
    </p>

    <h4>2. Product Information</h4>
    <p>
      We strive to ensure that product details, descriptions, and images are
      accurate. However, minor differences may occur. Product availability is
      subject to change without notice. Prices displayed on the website are in
      [insert your currency, e.g., LKR] and are subject to change at any time.
    </p>

    <h4>3. Orders and Payments</h4>
    <p>
      When you place an order, you will receive a confirmation email. This does
      not guarantee acceptance — we reserve the right to cancel or decline
      orders. Payment must be completed using the available methods displayed at
      checkout. In case of payment failure or fraud suspicion, your order may be
      canceled automatically.
    </p>

    <h4>4. Shipping and Delivery</h4>
    <p>
      Orders are processed and shipped within [insert days, e.g., 3–7 business
      days] after confirmation. Delivery times depend on your location and
      courier service. SK Auto Care is not responsible for delays caused by
      third-party couriers or unforeseen events.
    </p>

    <h4>5. Returns and Refunds</h4>
    <p>
      Returns are accepted within [insert days, e.g., 7 days] of delivery,
      provided the item is unused and in original packaging. Refunds will be
      processed to the original payment method after inspection. Electrical
      parts, custom orders, and clearance items are non-returnable.
    </p>

    <h4>6. Warranty</h4>
    <p>
      Some products may include manufacturer warranties. Please refer to the
      product details or contact us for warranty claims. SK Auto Care does not
      provide additional warranties beyond those of the manufacturer.
    </p>

    <h4>7. Limitation of Liability</h4>
    <p>
      SK Auto Care is not responsible for damages, losses, or injuries resulting
      from improper installation, misuse, or vehicle compatibility issues. We
      are not liable for indirect or consequential damages arising from product
      use or website operation.
    </p>

    <h4>8. Privacy</h4>
    <p>
      Your personal information is handled according to our Privacy Policy. We
      use your data only for order processing, customer support, and marketing
      (with consent).
    </p>

    <h4>9. Intellectual Property</h4>
    <p>
      All website content, including images, text, logos, and graphics, is the
      property of SK Auto Care. You may not reproduce or redistribute any
      content without written permission.
    </p>

    <h4>10. Governing Law</h4>
    <p>
      These Terms are governed by the laws of [insert country, e.g., Sri Lanka].
      Any disputes arising from these Terms shall be settled in the competent
      courts of [insert location, e.g., Colombo].
    </p>

    <h4>11. Contact Us</h4>
    <p>
      If you have any questions about these Terms, please contact us:
      <br />
      📧 Email: skautocare@gmail.com
      <br />
      📞 Phone: [insert your phone number]
      <br />
      📍 Address: [insert your business address]
    </p>
  </div>
);

const TermsModal = ({ open = false, onClose = () => {}, title = "Terms" }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg shadow-lg max-w-3xl w-full mx-4 p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 text-xl"
          aria-label="Close terms"
        >
          ×
        </button>
        <h2 className="text-2xl font-semibold mb-4">{title}</h2>
        <div className="overflow-y-auto max-h-[60vh] px-1">
          <TermsContent />
        </div>
        <div className="mt-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-amber-500 text-white rounded hover:bg-amber-600"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default TermsModal;
