/* Deterministic suggested replies for KS board cards.
 * Keyword pick from the latest customer (incoming) message. No invented prices/times.
 * Keep in sync with public/js/reply-templates.js.
 * Does not pitch lessons or rentals as sold offerings.
 */

"use strict";

function firstName(contactName) {
  const raw = String(contactName == null ? "" : contactName).trim();
  if (!raw) return "";
  const first = raw.split(/\s+/)[0];
  if (!first || /^unknown$/i.test(first) || /^email$/i.test(first) || /^guest$/i.test(first)) {
    return "";
  }
  return first;
}

function greet(contactName) {
  const n = firstName(contactName);
  return n ? "Hi " + n + "," : "Hi,";
}

function latestCustomerText(card) {
  if (!card || typeof card !== "object") return "";
  const thread = Array.isArray(card.thread) ? card.thread : [];
  for (let i = thread.length - 1; i >= 0; i--) {
    const m = thread[i];
    if (!m) continue;
    if (m.direction === "incoming" || m.message_type === 0 || m.message_type === "incoming") {
      return String(m.text || "").trim();
    }
  }
  if (card.last_message && card.last_message.direction === "incoming") {
    return String(card.last_message.text || "").trim();
  }
  return "";
}

function pickSuggestedReply(options) {
  const opts = options || {};
  const text = String(opts.latestCustomerText != null ? opts.latestCustomerText : "").toLowerCase();
  const hello = greet(opts.contactName);
  const sign = "\n\n— Kudo Surf team";

  const consign =
    /\b(consign|consignment|trade[- ]?in|sell (my|this)|what('s| is) it worth)\b/.test(text);
  const repair = /\b(repair|ding|resin|fix my board|broken)\b/.test(text);
  const surfboard =
    /\b(surfboard|shortboard|longboard|buy (a |this )?board|looking (for|to buy) (a )?board)\b/.test(
      text
    );
  const gear = /\b(gear|wetsuit|leash|fin|fins|wax|soft[- ]?top|rent|rental)\b/.test(text);
  const pricing = /\b(price|pricing|how much|quote|offer|budget)\b/.test(text);

  if (consign || (surfboard && pricing)) {
    return (
      hello +
      " thanks for reaching out about boards. " +
      "Could you share the model/size (and a couple of photos if you have them), and whether you're looking to buy or consign?" +
      sign
    );
  }
  if (repair) {
    return (
      hello +
      " thanks for writing in. Happy to help with a repair question. " +
      "What kind of damage is it, and do you have a photo you can send?" +
      sign
    );
  }
  if (surfboard) {
    return (
      hello +
      " thanks for getting in touch! " +
      "Which length/style are you after, and is this for yourself or a gift? We'll check what we have in the shop." +
      sign
    );
  }
  if (gear) {
    return (
      hello +
      " thanks for the message! " +
      "What day are you hoping for, and which size or style do you need? We'll check stock at the desk." +
      sign
    );
  }
  return (
    hello +
    " thanks for getting in touch with Kudo Surf! " +
    "Tell us a bit more about what you need and which day you're hoping for, and we'll help from there." +
    sign
  );
}

function suggestedReplyForCard(card) {
  return pickSuggestedReply({
    contactName: card && card.contact && card.contact.name,
    latestCustomerText: latestCustomerText(card),
  });
}

module.exports = {
  latestCustomerText,
  pickSuggestedReply,
  suggestedReplyForCard,
};
