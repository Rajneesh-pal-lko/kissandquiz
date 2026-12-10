import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Privacy policy | KissAndQuiz",
  description: "What KissAndQuiz stores, why, and how to delete it.",
};

// Plain-language privacy notice. Not legal advice; review before monetising or scaling.
export default function PrivacyPage() {
  return (
    <>
    <SiteHeader />
    <main className="wrap flow">
      <h1>Privacy policy</h1>
      <p className="muted">Last updated: 11 December 2026</p>

      <div className="card prose">
        <h2>What we store</h2>
        <ul>
          <li>
            <strong>Quizzes:</strong> the first name you type and your answers, so your partner can play.
          </li>
          <li>
            <strong>Results:</strong> your partner's guesses, score and (if they type it) their name, so you can see how
            they did.
          </li>
          <li>
            <strong>Two-player games (like Would You Rather):</strong> both players&apos; first names, picks and guesses,
            and the scores, so you can both see the reveal. Each player gets a private key on their phone; we store only
            a scrambled (hashed) copy of it.
          </li>
          <li>
            <strong>Kiss Wallet:</strong> the name you play with, and for each partner you play with a shared
            &quot;khata&quot;: how many kisses each of you owes, and a history (which game, how many kisses, when). Your
            wallet&apos;s private key stays on your phone; we store only a hashed copy. Only you and that partner can see
            your khata.
          </li>
          <li>
            <strong>Earn a Kiss Telegram bot:</strong> your Telegram user and chat ID (so the bot can reply), the name you
            type, your &quot;we&apos;re both 18+&quot; answer, who you&apos;re paired with, the questions you ask (text,
            options, right answer) and your partner&apos;s answers. The bot also keeps your Kiss Wallet&apos;s private key so
            it can send you your private page link. We don&apos;t read your other Telegram chats and never see your phone
            number.
          </li>
          <li>
            <strong>AI question ideas:</strong> when you ask the bot for ideas, your first name, your partner&apos;s first
            name and the mood you picked are sent to our AI provider (Anthropic) to write suggestions. Your questions and
            answers are never sent.
          </li>
          <li>
            <strong>Spam protection:</strong> a scrambled (hashed) version of your IP address when you start or join a
            game, kept for up to 2 hours.
          </li>
          <li>
            <strong>Accounts (optional):</strong> your name and email, so you can sign in on any phone. One account per
            email.
          </li>
          <li>
            <strong>On your phone:</strong> your quiz and game drafts, the private keys to your quizzes&apos; results and
            your games, in your browser&apos;s storage.
          </li>
        </ul>

        <h2>What we don't do</h2>
        <ul>
          <li>No passwords. You sign in with a one-time email link.</li>
          <li>We don't sell your data or send you marketing emails without asking first.</li>
          <li>Playing a quiz or a game never needs an account or an email.</li>
          <li>Your partner only sees your answers in a game after answering the same question themselves.</li>
        </ul>

        <h2>How long we keep it</h2>
        <ul>
          <li>Quizzes, results and two-player games are deleted automatically after 6 months.</li>
          <li>Kiss Wallets and khatas are deleted after 6 months without any activity; history lines after 6 months.</li>
          <li>Earn a Kiss bot data: your bot profile after 6 months without activity; questions after 6 months.</li>
          <li>Sign-in links expire after 15 minutes; sign-ins last 30 days.</li>
          <li>Your account stays until you delete it.</li>
        </ul>

        <h2>Your choices</h2>
        <ul>
          <li>
            Delete your account any time from <Link href="/account/">My account</Link>. This also deletes the quizzes
            saved in it and their results. Two-player games are not linked to accounts; they are deleted after 6 months.
          </li>
          <li>
            Delete your Kiss Wallet any time from the <Link href="/wallet/">Kiss Wallet</Link> page. This deletes your khatas
            and their history for both of you.
          </li>
          <li>
            In the Earn a Kiss bot, send <code>/delete</code> to delete your bot profile, your questions and your Kiss Wallet,
            or <code>/stop</code> to turn off the evening message.
          </li>
          <li>Questions or requests: contact the site owner (contact email coming soon).</li>
        </ul>

        <h2>Who processes data for us</h2>
        <ul>
          <li>Vercel (hosting), MongoDB Atlas (database), and an email provider (sign-in emails).</li>
        </ul>
      </div>
    </main>
    <SiteFooter />
    </>
  );
}
