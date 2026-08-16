"use client";

import { useEffect, useState, useRef } from "react";

export function Modal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [firstName, setFirstName] = useState("there");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      document.documentElement.classList.add("scroll-lock");
      setTimeout(() => inputRef.current?.focus(), 120);
    } else {
      document.documentElement.classList.remove("scroll-lock");
      setTimeout(() => {
        setSubmitted(false);
        setSubmitting(false);
        setName("");
        setEmail("");
        setMessage("");
      }, 350);
    }
    return () => {
      document.documentElement.classList.remove("scroll-lock");
    };
  }, [isOpen]);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape" && isOpen) onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const first = name.trim().split(" ")[0] || "there";
    setFirstName(first);
    setTimeout(() => {
      setSubmitted(true);
      setSubmitting(false);
    }, 700);
  }

  return (
    <div
      className={`modal${isOpen ? " open" : ""}`}
      id="modal"
      aria-hidden={!isOpen}
    >
      <div className="modal-backdrop" onClick={onClose}></div>
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modalTitle"
      >
        <button
          className="modal-close"
          onClick={onClose}
          aria-label="Close"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        {!submitted ? (
          <>
            <span className="eyebrow dark">Get in touch</span>
            <h3 className="modal-title" id="modalTitle">
              <span className="clip">
                <span>We&rsquo;d love</span>
              </span>
              <span className="clip">
                <span>to help</span>
              </span>
            </h3>
            <form
              className="modal-form"
              onSubmit={handleSubmit}
              noValidate
            >
              <div className="field">
                <label htmlFor="fName">Full name</label>
                <input
                  id="fName"
                  ref={inputRef}
                  name="name"
                  type="text"
                  placeholder="Alex Rivera"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="fEmail">Email</label>
                <input
                  id="fEmail"
                  name="email"
                  type="email"
                  placeholder="you@email.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="fMsg">Message</label>
                <textarea
                  id="fMsg"
                  name="message"
                  rows={3}
                  placeholder="I have a question about your products…"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                ></textarea>
              </div>
              <button
                className="submit-btn"
                type="submit"
                disabled={submitting}
              >
                {submitting ? "Sending…" : "Send message"}
              </button>
            </form>
          </>
        ) : (
          <div className="success-panel">
            <div className="success-check">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3>Message sent</h3>
            <p>
              Thanks, {firstName} — our team will get back to you
              within 24 hours.
            </p>
            <button className="submit-btn" onClick={onClose}>
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
