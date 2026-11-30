/* Greetings, thanks and goodbyes. A student who types "hi" or "hellow" is not asking a question, so the knowledge
   base has nothing to match and the bot used to answer "I couldn't find a suitable answer" and file the greeting under
   Unanswered. These get a short friendly reply instead. Only a message that is nothing but small talk counts: "hello,
   what is the cost in Germany" goes on to the normal matcher. Needs no AI and no key. */

const GREET = /^(h+i+|h+e+y+|h+e+l+o+w*|h+e+l+l+o+w*|helo+|hai|hallo|hola|namaste|namaskar|good (morning|afternoon|evening|day)|gm|yo)$/;
const HOW = /^(how are you|how r u|how are u|how are you doing|how do you do|whats up|what s up|sup)$/;
const THANKS = /^(thanks|thank you|thankyou|thank u|thx|ty|thanks a lot|thank you so much|many thanks|ok thanks|okay thanks|thanks tisa|thank you tisa)$/;
const BYE = /^(bye|byee+|goodbye|good bye|see you|see ya|ok bye|okay bye|good night)$/;
const ADDRESS = /\b(there|team|sir|madam|mam|maam|tisa|everyone)\b/g;

const clean = (s: string) => s.toLowerCase().replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim();

/** A short reply when the whole message is small talk, otherwise null. */
export function smallTalk(message: string, name = "Tisa"): string | null {
  if (message.length > 40) return null;
  const t = clean(message);
  if (!t || t.split(" ").length > 5) return null;
  const bare = t.replace(ADDRESS, "").replace(/\s+/g, " ").trim();
  if (GREET.test(bare) || (bare === "" && /\b(there|team|sir|madam|mam|maam|everyone)\b/.test(t))) {
    return `Hi! 👋 I'm ${name}, the Trinity Study Abroad assistant. I can help with countries, courses, visas, fees, scholarships or intakes. What would you like to know?`;
  }
  if (HOW.test(t)) return `I'm doing well, thank you! How can I help with your study abroad plans?`;
  if (THANKS.test(t)) return `You're welcome! 😊 If you have more questions about studying abroad, just ask.`;
  if (BYE.test(t)) return `Goodbye! 👋 Come back any time you have questions about studying abroad.`;
  return null;
}
