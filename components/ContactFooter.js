import Link from "next/link";

const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";
const linkedInProfile = "https://www.linkedin.com/in/krishna-soni-a00910279";

export default function ContactFooter() {
  return (
    <footer
      className="cinema-footer"
      id="contact"
      aria-labelledby="contact-title"
    >
      <div className="cinema-wrap">
        <p className="cinema-eyebrow">Contact</p>
        <h2 id="contact-title" className="cinema-close-word">
          Let’s <em>talk.</em>
        </h2>

        <div className="cinema-close-row">
          <p className="cinema-lead">
            I’m open to AI application engineering roles and bot projects. For a thumbnail, share your channel and game.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            {contactEmail ? (
              <a
                href={`mailto:${contactEmail}`}
                className="cinema-btn cinema-btn--primary"
              >
                Send an email
              </a>
            ) : (
              <a
                href={linkedInProfile}
                target="_blank"
                rel="noreferrer"
                className="cinema-btn cinema-btn--primary"
              >
                Connect on LinkedIn
              </a>
            )}
            {contactEmail && (
              <a
                href={linkedInProfile}
                target="_blank"
                rel="noreferrer"
                className="cinema-btn"
              >
                Connect on LinkedIn
              </a>
            )}
            <a href="https://krishna-gaming-thumbnails.chalkystar4096.chatgpt.site" className="cinema-btn">
              Request a thumbnail<span className="link-arrow" aria-hidden="true" />
            </a>
            <a
              href="https://github.com/krishna3251"
              target="_blank"
              rel="noreferrer"
              className="cinema-btn"
            >
              View GitHub
            </a>
          </div>
        </div>

        <div className="cinema-footer-bottom">
          <span>© {new Date().getFullYear()} Krishna Soni · Hyderabad</span>
          <Link href="#top">Back to top</Link>
        </div>
      </div>
    </footer>
  );
}
