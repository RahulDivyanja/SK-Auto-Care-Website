import apiInstance from "../config/brevo.config.js";
import * as brevo from "@getbrevo/brevo";

export const sendEmail = async (to, subject, htmlContent, textContent) => {
  try {
    // Validate inputs
    if (!to) {
      throw new Error("Email recipient (to) is required");
    }
    if (!subject || !htmlContent) {
      throw new Error("Subject and htmlContent are required");
    }

    const sendSmtpEmail = new brevo.SendSmtpEmail();
    sendSmtpEmail.to = [{ email: to }]; // Use the 'to' parameter passed in
    sendSmtpEmail.subject = subject;
    sendSmtpEmail.htmlContent = htmlContent;
    sendSmtpEmail.textContent = textContent || "";
    sendSmtpEmail.sender = {
      email: process.env.BREVO_SENDER_EMAIL || "skautocare831@gmail.com",
      name: process.env.BREVO_SENDER_NAME || "SK Auto Care",
    };

    console.log("Preparing to send email to:", to);
    const response = await apiInstance.sendTransacEmail(sendSmtpEmail);
    console.log("Email sent successfully. MessageId:", response.messageId);

    return { success: true, messageId: response.messageId };
  } catch (error) {
    console.error("Email send error:", error.message);
    return { success: false, error: error.message };
  }
};