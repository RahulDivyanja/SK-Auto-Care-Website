import Stripe from "stripe";
import dotenv from "dotenv";
dotenv.config();

let _stripeClient = null;
function getStripe() {
  if (_stripeClient) return _stripeClient;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error(
      "STRIPE_SECRET_KEY is not set. Set STRIPE_SECRET_KEY in backend/.env or environment"
    );
  }
  _stripeClient = new Stripe(key);
  return _stripeClient;
}

function sanitizeImageUrl(url) {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  if (trimmed.length === 0) return null;

  if (/^data:/i.test(trimmed)) return null;
  try {
    const u = new URL(trimmed, "http://example.com");
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    if (trimmed.length > 2048) return null;
    return u.href;
  } catch (err) {
    return null;
  }
}

export { getStripe, sanitizeImageUrl };