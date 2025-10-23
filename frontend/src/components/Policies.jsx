import React from "react";

export const PoliciesContent = () => (
  <div className="prose max-w-none text-sm text-gray-700">
    <h3>SK Auto Care – Privacy Policy</h3>
    <p className="text-xs text-gray-500">Last updated: [Insert Date]</p>

    <p>
      We collect and use your personal information to process orders, provide
      customer support, and improve our services. We will not sell your personal
      data to third parties. For marketing communications, we will only contact
      you with your consent, and you can opt out at any time.
    </p>

    <h4>Data We Collect</h4>
    <ul>
      <li>Contact information (name, email, phone number)</li>
      <li>Shipping address</li>
      <li>Order history and product preferences</li>
    </ul>

    <h4>How We Use Your Data</h4>
    <p>
      We use your data to fulfill orders, respond to inquiries, and improve
      product recommendations. We may share data with payment processors and
      shipping partners as required to complete your order.
    </p>

    <h4>Security</h4>
    <p>
      We use industry-standard security measures to protect your information.
      However, no online transmission is completely secure. If you have
      concerns, contact us for alternative arrangements.
    </p>

    <h4>Cookies</h4>
    <p>
      We use cookies to improve site functionality and analytics. You can
      disable cookies in your browser, but some site features may stop working.
    </p>

    <h4>Refunds and Returns</h4>
    <p>
      Returns are accepted within [insert days] of delivery for unused items in
      original packaging. Refunds are processed after inspection.
    </p>

    <h4>Contact</h4>
    <p>
      Questions about privacy or your personal data should be directed to:
      <br />
      📧 Email: [insert your email]
    </p>
  </div>
);

const Policies = ({
  open = false,
  onClose = () => {},
  title = "Privacy Policy",
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg shadow-lg max-w-3xl w-full mx-4 p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 text-xl"
          aria-label="Close policies"
        >
          ×
        </button>
        <h2 className="text-2xl font-semibold mb-4">{title}</h2>
        <div className="overflow-y-auto max-h-[60vh] px-1">
          <PoliciesContent />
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

export default Policies;
