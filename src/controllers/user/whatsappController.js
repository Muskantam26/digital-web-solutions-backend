import { generateAIReply } from "../../services/geminiService.js";
import dotenv from "dotenv";

dotenv.config();

/**
 * Meta Webhook Verification (GET)
 * Validates token challenge from Facebook Developer Console
 */
export const verifyWebhook = (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  const localVerifyToken = process.env.WHATSAPP_VERIFY_TOKEN || "digitalwebsolutions_verify_token";

  if (mode && token) {
    if (mode === "subscribe" && token === localVerifyToken) {
      console.log("WhatsApp Webhook Verified Successfully.");
      return res.status(200).send(challenge);
    } else {
      console.warn("WhatsApp Webhook Verification Failed: Token mismatch.");
      return res.status(403).sendStatus(403);
    }
  }
  return res.status(400).sendStatus(400);
};

/**
 * Meta Webhook Event Handler (POST)
 * Receives messages, calls Gemini AI, and triggers Meta Outbox Message API
 */
export const receiveMessage = async (req, res) => {
  try {
    const { body } = req;

    // Check if event is from WhatsApp API
    if (body.object === "whatsapp_business_account") {
      const entry = body.entry?.[0];
      const changes = entry?.changes?.[0];
      const value = changes?.value;
      const message = value?.messages?.[0];

      if (message && message.type === "text") {
        const fromNumber = message.from; // Sender's phone number
        const textBody = message.text.body; // Inbound message text
        
        console.log(`\n--- Inbound WhatsApp Msg from ${fromNumber} ---`);
        console.log(`Message: "${textBody}"`);

        // Generate AI response
        const aiReply = await generateAIReply(textBody);

        // Send message to WhatsApp via Meta API
        await sendWhatsAppMessage(fromNumber, aiReply);
      }

      // Return 200 to acknowledge Meta webhook reception
      return res.status(200).send("EVENT_RECEIVED");
    }

    return res.status(404).send("NOT_A_WHATSAPP_EVENT");
  } catch (error) {
    console.error("WhatsApp Webhook Handler Error:", error.message);
    res.status(500).send("INTERNAL_SERVER_ERROR");
  }
};

/**
 * Call Meta Cloud Messages API to dispatch text outbox messages
 * @param {string} to - Recipient phone number
 * @param {string} bodyText - Message text to send
 */
const sendWhatsAppMessage = async (to, bodyText) => {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (!token || !phoneId || token === "your_whatsapp_access_token") {
    console.log("\n========================================================================");
    console.log("🤖 WHATSAPP AI OUTBOX MESSAGE SIMULATION (KEYS NOT CONFIGURED)");
    console.log(`To:      ${to}`);
    console.log(`Message: "${bodyText}"`);
    console.log("========================================================================\n");
    return;
  }

  try {
    const url = `https://graph.facebook.com/v18.0/${phoneId}/messages`;
    const payload = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to,
      type: "text",
      text: { body: bodyText },
    };

    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Meta HTTP status ${res.status}: ${errText}`);
    }

    console.log(`WhatsApp reply successfully dispatched to ${to}`);
  } catch (error) {
    console.error("Meta WhatsApp dispatch error:", error.message);
  }
};
