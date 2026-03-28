import { useState, useEffect, useRef } from "react";

const COLORS = {
  linen: "#FAF6F1",
  cream: "#F5EDE4",
  amber: "#C4956A",
  amberLight: "#D4B896",
  amberGlow: "rgba(196, 149, 106, 0.15)",
  brown: "#3D2E2E",
  brownSoft: "#5C4A4A",
  sage: "#7E9478",
  sageSoft: "#A8BEA3",
  sageGlow: "rgba(126, 148, 120, 0.12)",
  rose: "#C19898",
  roseSoft: "#D4B8B8",
  white: "#FFFFFF",
  shadow: "rgba(61, 46, 46, 0.08)",
};

const fonts = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300;1,400&display=swap');
`;

// ─── Assessment Questions ───
const QUESTIONS = [
  {
    id: "opening",
    text: "First — you're here, and that takes courage. There are no wrong answers. Just tell me what you're seeing.",
    subtext: "This is not a diagnosis. It's a gentle way to help you understand what might come next.",
    type: "intro",
  },
  {
    id: "diagnosis",
    text: "Has your parent been diagnosed with a serious or life-limiting illness?",
    subtext: "This could include cancer, advanced heart failure, COPD, dementia, ALS, kidney disease, liver disease, or another condition a doctor has described as serious.",
    options: [
      { label: "Yes", value: "yes", weight: 2 },
      { label: "No, but I'm worried", value: "worried", weight: 1 },
      { label: "I'm not sure", value: "unsure", weight: 1 },
    ],
  },
  {
    id: "trajectory",
    text: "Over the past few months, has their overall health been getting worse — even with treatment?",
    subtext: "Think about whether the general direction feels like decline, even if there are good days mixed in.",
    options: [
      { label: "Yes, noticeably", value: "yes", weight: 2 },
      { label: "It's hard to tell", value: "maybe", weight: 1 },
      { label: "They seem stable", value: "no", weight: 0 },
    ],
  },
  {
    id: "hospital",
    text: "Have they been hospitalized or visited the ER more than once in the past six months?",
    subtext: "Repeated hospital visits can be a sign that the body is struggling in ways that treatment alone can't resolve.",
    options: [
      { label: "Yes, multiple times", value: "multiple", weight: 2 },
      { label: "Once", value: "once", weight: 1 },
      { label: "No", value: "no", weight: 0 },
    ],
  },
  {
    id: "daily_life",
    text: "How much help do they need with everyday things — eating, bathing, getting dressed, moving around?",
    subtext: "There is no shame in any answer here. Bodies change. That's what they do.",
    options: [
      { label: "They need help with most things", value: "most", weight: 2 },
      { label: "Some things, but they're mostly independent", value: "some", weight: 1 },
      { label: "They manage on their own", value: "independent", weight: 0 },
    ],
  },
  {
    id: "weight",
    text: "Have you noticed significant weight loss, even when they're trying to eat?",
    subtext: "Unintentional weight loss can be the body quietly telling a story the person can't.",
    options: [
      { label: "Yes, it's visible", value: "yes", weight: 2 },
      { label: "Maybe a little", value: "some", weight: 1 },
      { label: "No", value: "no", weight: 0 },
    ],
  },
  {
    id: "pain",
    text: "Are they experiencing pain, discomfort, or other symptoms that are hard to manage?",
    subtext: "This includes not just physical pain but also nausea, difficulty breathing, confusion, or deep fatigue.",
    options: [
      { label: "Yes, often", value: "yes", weight: 2 },
      { label: "Sometimes", value: "sometimes", weight: 1 },
      { label: "They're comfortable", value: "no", weight: 0 },
    ],
  },
  {
    id: "presence",
    text: "Has their engagement with the world around them changed?",
    subtext: "This might look like sleeping much more, withdrawing from conversations, losing interest in things they used to love, or seeming far away even when they're right there.",
    options: [
      { label: "Yes, a lot", value: "yes", weight: 2 },
      { label: "Somewhat", value: "some", weight: 1 },
      { label: "They're still themselves", value: "no", weight: 0 },
    ],
  },
  {
    id: "goals",
    text: "If you're being really honest with yourself — what feels most important right now?",
    subtext: "There is no wrong answer. This is for you.",
    options: [
      { label: "Keeping them comfortable and at peace", value: "comfort", weight: 2 },
      { label: "Trying everything possible to get better", value: "cure", weight: 0 },
      { label: "I honestly don't know anymore", value: "unsure", weight: 1 },
    ],
  },
  {
    id: "you",
    text: "One last thing — and this one is about you. How are you holding up?",
    subtext: "You matter in this too. You always did.",
    options: [
      { label: "I'm exhausted", value: "exhausted", weight: 0 },
      { label: "I'm managing, but barely", value: "barely", weight: 0 },
      { label: "I'm okay for now", value: "okay", weight: 0 },
    ],
  },
];

// ─── Result Interpretation ───
function getResult(answers) {
  const score = Object.values(answers).reduce((sum, a) => sum + (a?.weight || 0), 0);
  const caregiverState = answers.you?.value;

  if (score >= 12) {
    return {
      level: "high",
      title: "It may be time to have the conversation.",
      message:
        "Based on what you've shared, your parent may benefit from hospice care. This is not giving up — it's choosing to focus on comfort, dignity, and the quality of the time that remains. Hospice brings a whole team to your side: nurses, aides, social workers, chaplains, and volunteers who are there for your parent AND for you.",
      next: "The next step is a conversation with their doctor. You can say something as simple as: \"I'd like to talk about whether hospice might be right for my parent.\" The doctor can make a referral, and a hospice team will do their own evaluation. You are not making an irreversible decision — hospice can be paused or stopped at any time.",
      caregiverNote: caregiverState === "exhausted"
        ? "You said you're exhausted. Please hear this: hospice is also for you. It means you get to be their child again, not just their caregiver."
        : caregiverState === "barely"
        ? "You said you're barely managing. That's not sustainable, and you know it. Hospice means you don't carry this alone anymore."
        : null,
    };
  } else if (score >= 7) {
    return {
      level: "moderate",
      title: "It's worth starting to think about this.",
      message:
        "Your parent may not need hospice right now, but what you're describing suggests the road ahead may be difficult. This is a good time to learn about the options — palliative care, advance directives, and what hospice actually means — so that when the time comes, you're not making these decisions in a crisis.",
      next: "Consider asking their doctor about a palliative care consultation. Palliative care is like hospice's gentler sibling — it focuses on comfort and quality of life but can happen alongside active treatment. It's never too early for palliative care.",
      caregiverNote: caregiverState === "exhausted"
        ? "You're exhausted, and the situation may not yet warrant full hospice. But please look into caregiver support now. You can't pour from an empty vessel."
        : null,
    };
  } else {
    return {
      level: "low",
      title: "Hospice may not be needed yet — but you're wise to be thinking ahead.",
      message:
        "From what you've described, your parent may not be at the point where hospice is appropriate right now. But the fact that you're here, thinking about this, reading these words — that means you're paying attention. And that matters more than you know.",
      next: "This is a good time to have conversations about wishes and values while your parent can still participate in them. Look into advance directives and talk about what matters most to them. These conversations are hard to start and almost always worth having.",
      caregiverNote: null,
    };
  }
}

// ─── Resources ───
const RESOURCES = [
  {
    category: "Understanding Hospice",
    items: [
      {
        title: "What Hospice Actually Is",
        description: "Hospice is not a place — it's a philosophy of care. Most hospice care happens at home. It means a team of professionals focused entirely on comfort, pain management, and dignity. It includes nursing visits, medication for symptoms, medical equipment, and emotional and spiritual support — for the patient and the family. Medicare covers it fully for those who qualify.",
      },
      {
        title: "Hospice Is Not Giving Up",
        description: "This is the hardest thing to believe and the most important. Choosing hospice means choosing to spend whatever time remains focused on living — not on fighting. Many families say their only regret about hospice was not starting it sooner.",
      },
      {
        title: "You Can Change Your Mind",
        description: "Hospice is not a one-way door. Your parent can leave hospice care at any time if they want to resume treatment. There is no penalty, no judgment, no consequence. This decision is not permanent unless you want it to be.",
      },
    ],
  },
  {
    category: "Having the Conversation",
    items: [
      {
        title: "Talking to the Doctor",
        description: "You can ask: 'Would you be surprised if my parent did not survive the next six months?' This is a question doctors use among themselves. It gives them permission to be honest with you. You can also simply say: 'I'd like to understand all of our options, including hospice.'",
      },
      {
        title: "Talking to Your Parent",
        description: "You don't have to use the word 'hospice' if it feels too heavy. You can say: 'I want to make sure you're comfortable.' Or: 'What matters most to you right now?' Or simply: 'I love you and I want to know what you need.' Listen more than you speak.",
      },
      {
        title: "Talking to Siblings and Family",
        description: "Not everyone will be in the same place. Some family members may resist. Try: 'I'm not asking you to give up hope. I'm asking you to help me make sure they're not suffering.' Give people time. This is grief arriving early, and everyone processes it differently.",
      },
    ],
  },
  {
    category: "Finding Help",
    items: [
      {
        title: "National Hospice & Palliative Care Organization",
        description: "NHPCO's CaringInfo helpline — 1-800-658-8898 — can answer questions, help you find local hospice providers, and talk you through the process. They also have resources in Spanish.",
        link: "https://www.nhpco.org/patients-and-caregivers/",
      },
      {
        title: "Medicare Hospice Benefits",
        description: "If your parent is on Medicare, hospice care is a fully covered benefit under Medicare Part A. This includes doctor services, nursing care, medical equipment, medication for symptom control, aide services, and grief counseling for the family for 13 months after death.",
        link: "https://www.medicare.gov/coverage/hospice-care",
      },
      {
        title: "Caregiver Action Network",
        description: "You're a caregiver whether you call yourself one or not. The Caregiver Action Network offers support, a helpline (1-855-227-3640), and resources specifically for family caregivers. You deserve support too.",
        link: "https://www.caregiveraction.org/",
      },
    ],
  },
  {
    category: "For You, Right Now",
    items: [
      {
        title: "You Are Not Failing Them",
        description: "If you're here, reading this, wondering whether you're doing enough — you are doing enough. The fact that you're asking these questions means you love them. Seeking help is not a sign of failure. It's a sign of love that is strong enough to put their comfort above your fear.",
      },
      {
        title: "Anticipatory Grief Is Real",
        description: "You may already be grieving — for the person they were, for the future you imagined, for the conversations you won't get to have. This grief is real, it is valid, and it does not mean you've given up. It means your heart is already doing the impossible work of letting go and holding on at the same time.",
      },
      {
        title: "Sleep. Eat. Step Outside.",
        description: "You cannot care for someone else if you collapse. This is not selfish wisdom — it is structural. Drink water. Let someone else sit with them for an hour. You are not betraying them by taking care of yourself. You are making sure you can be there when it counts.",
      },
    ],
  },
];

// ─── Fade-In Component ───
function FadeIn({ children, delay = 0, className = "" }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  return (
    <div
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(12px)",
        transition: "opacity 0.8s ease, transform 0.8s ease",
      }}
    >
      {children}
    </div>
  );
}

// ─── Locator Component ───
function HospiceLocator({ onBack }) {
  const [zip, setZip] = useState("");
  const [searched, setSearched] = useState(false);
  const [zipError, setZipError] = useState(false);

  const handleSearch = () => {
    const cleaned = zip.replace(/\s/g, "");
    if (/^\d{5}$/.test(cleaned)) {
      setZipError(false);
      setSearched(true);
    } else {
      setZipError(true);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  const medicareUrl = `https://www.medicare.gov/care-compare/#search?searchType=Hospice&zip=${zip}&radius=25`;
  const nhpcoUrl = `https://www.nhpco.org/find-a-care-provider/`;

  return (
    <div style={{ paddingTop: 48, paddingBottom: 80 }}>
      <FadeIn>
        <button
          onClick={onBack}
          style={{
            background: "none", border: "none", color: COLORS.brownSoft,
            fontSize: 16, cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
            padding: "4px 0 36px", fontWeight: 300,
          }}
        >
          ← back
        </button>
      </FadeIn>

      <FadeIn delay={200}>
        <h2 style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: "clamp(30px, 6vw, 40px)",
          fontWeight: 300,
          lineHeight: 1.2,
          color: COLORS.brown,
          marginBottom: 14,
        }}>
          Find Hospice Care Nearby
        </h2>
        <p style={{
          fontSize: 18,
          color: COLORS.brownSoft,
          fontWeight: 300,
          lineHeight: 1.75,
          marginBottom: 44,
        }}>
          Enter your parent's zip code. We'll connect you to
          Medicare's official database of certified hospice providers
          near them — no guesswork, no sponsored results.
        </p>
      </FadeIn>

      <FadeIn delay={400}>
        <div style={{
          background: COLORS.white,
          border: `1px solid rgba(196, 149, 106, 0.2)`,
          borderRadius: 24,
          padding: "36px 32px",
          marginBottom: 32,
        }}>
          <label style={{
            display: "block",
            fontSize: 14,
            fontWeight: 500,
            color: COLORS.amber,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            marginBottom: 16,
          }}>
            Zip code
          </label>
          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <input
              type="text"
              inputMode="numeric"
              maxLength={5}
              value={zip}
              onChange={(e) => {
                setZip(e.target.value.replace(/\D/g, ""));
                setZipError(false);
                setSearched(false);
              }}
              onKeyDown={handleKeyDown}
              placeholder="e.g. 60614"
              style={{
                flex: "1 1 140px",
                minWidth: 140,
                padding: "16px 20px",
                fontSize: 22,
                fontFamily: "'DM Sans', sans-serif",
                fontWeight: 400,
                color: COLORS.brown,
                border: `1.5px solid ${zipError ? COLORS.rose : "rgba(196, 149, 106, 0.3)"}`,
                borderRadius: 14,
                background: COLORS.linen,
                outline: "none",
                letterSpacing: "0.08em",
                transition: "border-color 0.3s ease",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = COLORS.amber;
              }}
              onBlur={(e) => {
                e.target.style.borderColor = zipError ? COLORS.rose : "rgba(196, 149, 106, 0.3)";
              }}
            />
            <button
              onClick={handleSearch}
              style={{
                padding: "16px 32px",
                background: COLORS.brown,
                color: COLORS.linen,
                border: "none",
                borderRadius: 14,
                fontSize: 17,
                fontFamily: "'DM Sans', sans-serif",
                fontWeight: 400,
                cursor: "pointer",
                transition: "background 0.3s ease",
                whiteSpace: "nowrap",
              }}
              onMouseEnter={(e) => { e.target.style.background = COLORS.brownSoft; }}
              onMouseLeave={(e) => { e.target.style.background = COLORS.brown; }}
            >
              Search
            </button>
          </div>
          {zipError && (
            <p style={{ fontSize: 15, color: COLORS.rose, marginTop: 12, fontWeight: 300 }}>
              Please enter a 5-digit zip code.
            </p>
          )}
        </div>
      </FadeIn>

      {searched && (
        <FadeIn delay={100} key={zip}>
          <div style={{
            background: COLORS.white,
            border: `1px solid rgba(126, 148, 120, 0.25)`,
            borderRadius: 24,
            padding: "36px 32px",
            marginBottom: 24,
          }}>
            <div style={{
              width: 44, height: 44, borderRadius: "50%",
              background: COLORS.sageGlow,
              display: "flex", alignItems: "center", justifyContent: "center",
              marginBottom: 20, fontSize: 22,
            }}>
              ✓
            </div>
            <h3 style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: 26,
              fontWeight: 500,
              color: COLORS.brown,
              marginBottom: 14,
            }}>
              Providers near {zip}
            </h3>
            <p style={{
              fontSize: 17,
              lineHeight: 1.85,
              color: COLORS.brownSoft,
              fontWeight: 300,
              marginBottom: 28,
            }}>
              The links below will open the official, government-maintained databases
              of hospice providers in your area. These are not advertisements — they're
              Medicare-certified programs that meet federal quality standards.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <a
                href={medicareUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "block",
                  padding: "22px 26px",
                  background: COLORS.linen,
                  border: `1px solid rgba(196, 149, 106, 0.2)`,
                  borderRadius: 18,
                  textDecoration: "none",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = COLORS.amber;
                  e.currentTarget.style.boxShadow = `0 4px 20px ${COLORS.shadow}`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "rgba(196, 149, 106, 0.2)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <p style={{
                  fontSize: 20,
                  fontWeight: 500,
                  color: COLORS.brown,
                  marginBottom: 8,
                  fontFamily: "'Cormorant Garamond', serif",
                }}>
                  Medicare Care Compare →
                </p>
                <p style={{
                  fontSize: 16,
                  color: COLORS.brownSoft,
                  fontWeight: 300,
                  lineHeight: 1.7,
                }}>
                  The official Medicare tool. Search and compare hospice providers
                  by quality ratings, services offered, and patient experience scores.
                </p>
              </a>

              <a
                href={nhpcoUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "block",
                  padding: "22px 26px",
                  background: COLORS.linen,
                  border: `1px solid rgba(196, 149, 106, 0.2)`,
                  borderRadius: 18,
                  textDecoration: "none",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = COLORS.amber;
                  e.currentTarget.style.boxShadow = `0 4px 20px ${COLORS.shadow}`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "rgba(196, 149, 106, 0.2)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <p style={{
                  fontSize: 20,
                  fontWeight: 500,
                  color: COLORS.brown,
                  marginBottom: 8,
                  fontFamily: "'Cormorant Garamond', serif",
                }}>
                  NHPCO Provider Directory →
                </p>
                <p style={{
                  fontSize: 16,
                  color: COLORS.brownSoft,
                  fontWeight: 300,
                  lineHeight: 1.7,
                }}>
                  The National Hospice and Palliative Care Organization's directory.
                  Includes both Medicare-certified and community-based hospice programs.
                </p>
              </a>
            </div>
          </div>

          <div style={{
            background: `linear-gradient(135deg, ${COLORS.amberGlow}, rgba(193, 152, 152, 0.08))`,
            borderLeft: `3px solid ${COLORS.amber}`,
            borderRadius: "0 20px 20px 0",
            padding: "28px 28px",
          }}>
            <p style={{
              fontSize: 13,
              fontWeight: 500,
              color: COLORS.amber,
              marginBottom: 14,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}>
              What to ask when you call
            </p>
            <p style={{
              fontSize: 17,
              lineHeight: 1.9,
              color: COLORS.brown,
              fontWeight: 300,
            }}>
              You don't need to have everything figured out. When you call a hospice
              provider, you can say: "My parent has [condition] and I'd like to learn
              whether hospice might be appropriate." They will ask you questions — you
              don't need to have answers prepared. They do this every day, and they
              are kind. Most will send a nurse for a free, no-obligation evaluation
              in your parent's home.
            </p>
          </div>
        </FadeIn>
      )}

      {!searched && (
        <FadeIn delay={600}>
          <div style={{
            background: COLORS.white,
            border: `1px solid rgba(196, 149, 106, 0.15)`,
            borderRadius: 24,
            padding: "32px 32px",
            marginBottom: 24,
          }}>
            <h3 style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: 24,
              fontWeight: 500,
              color: COLORS.brown,
              marginBottom: 14,
            }}>
              Prefer to call someone?
            </h3>
            <p style={{
              fontSize: 17,
              lineHeight: 1.85,
              color: COLORS.brownSoft,
              fontWeight: 300,
              marginBottom: 22,
            }}>
              NHPCO's CaringInfo helpline can walk you through everything
              over the phone. Real people, not a phone tree.
            </p>
            <a
              href="tel:1-800-658-8898"
              style={{
                display: "inline-block",
                padding: "14px 28px",
                background: COLORS.linen,
                border: `1px solid rgba(196, 149, 106, 0.3)`,
                borderRadius: 100,
                color: COLORS.brown,
                fontSize: 20,
                fontFamily: "'DM Sans', sans-serif",
                fontWeight: 500,
                textDecoration: "none",
                letterSpacing: "0.04em",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.target.style.borderColor = COLORS.amber;
                e.target.style.background = COLORS.amberGlow;
              }}
              onMouseLeave={(e) => {
                e.target.style.borderColor = "rgba(196, 149, 106, 0.3)";
                e.target.style.background = COLORS.linen;
              }}
            >
              1-800-658-8898
            </a>
            <p style={{
              fontSize: 15,
              color: COLORS.roseSoft,
              fontWeight: 300,
              marginTop: 14,
            }}>
              Monday – Friday, 8am – 6pm ET
            </p>
          </div>
        </FadeIn>
      )}
    </div>
  );
}

// ─── Main App ───
export default function HospiceGuide() {
  const [screen, setScreen] = useState("landing");
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [fadeKey, setFadeKey] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const contentRef = useRef(null);

  const scrollToTop = () => {
    if (contentRef.current) {
      contentRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAnswer = (question, option) => {
    setSelectedOption(option.value);
    setTimeout(() => {
      setAnswers((prev) => ({ ...prev, [question.id]: option }));
      setSelectedOption(null);
      if (currentQ < QUESTIONS.length - 1) {
        setFadeKey((k) => k + 1);
        setCurrentQ((q) => q + 1);
        scrollToTop();
      } else {
        setScreen("results");
        scrollToTop();
      }
    }, 400);
  };

  const startOver = () => {
    setAnswers({});
    setCurrentQ(0);
    setFadeKey(0);
    setSelectedOption(null);
    setScreen("landing");
    scrollToTop();
  };

  const result = screen === "results" ? getResult(answers) : null;

  return (
    <div style={{
      minHeight: "100vh",
      background: `linear-gradient(180deg, ${COLORS.linen} 0%, ${COLORS.cream} 100%)`,
      fontFamily: "'DM Sans', sans-serif",
      color: COLORS.brown,
    }}>
      <style>{fonts}</style>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: ${COLORS.linen}; }
        ::selection { background: ${COLORS.amberLight}; color: ${COLORS.brown}; }
      `}</style>

      <div ref={contentRef} style={{ maxWidth: 660, margin: "0 auto", padding: "0 28px" }}>

        {/* ─── LANDING ─── */}
        {screen === "landing" && (
          <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", paddingBottom: 60 }}>
            <FadeIn delay={200}>
              <div style={{
                width: 48, height: 1, background: COLORS.amber, margin: "0 auto 40px",
                opacity: 0.6,
              }} />
            </FadeIn>

            <FadeIn delay={400}>
              <h1 style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: "clamp(36px, 8vw, 52px)",
                fontWeight: 300,
                lineHeight: 1.2,
                textAlign: "center",
                letterSpacing: "-0.02em",
                color: COLORS.brown,
                marginBottom: 24,
              }}>
                A Gentle Guide
              </h1>
            </FadeIn>

            <FadeIn delay={700}>
              <p style={{
                fontSize: 20,
                lineHeight: 1.7,
                textAlign: "center",
                color: COLORS.brownSoft,
                maxWidth: 480,
                margin: "0 auto 16px",
                fontWeight: 300,
              }}>
                Understanding when a parent might need hospice care
              </p>
            </FadeIn>

            <FadeIn delay={1000}>
              <div style={{
                width: 32, height: 1, background: COLORS.roseSoft, margin: "0 auto 40px",
              }} />
            </FadeIn>

            <FadeIn delay={1300}>
              <p style={{
                fontSize: 18,
                lineHeight: 1.8,
                textAlign: "center",
                color: COLORS.brownSoft,
                maxWidth: 440,
                margin: "0 auto 48px",
                fontWeight: 300,
                fontStyle: "italic",
              }}>
                If you're here, it's because you love someone and you're trying
                to do right by them. That's already enough. Take a breath.
                There's no rush.
              </p>
            </FadeIn>

            <FadeIn delay={1700}>
              <div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "center" }}>
                <button
                  onClick={() => { setScreen("assessment"); scrollToTop(); }}
                  style={{
                    background: COLORS.brown,
                    color: COLORS.linen,
                    border: "none",
                    padding: "18px 44px",
                    borderRadius: 100,
                    fontSize: 18,
                    fontFamily: "'DM Sans', sans-serif",
                    fontWeight: 400,
                    cursor: "pointer",
                    letterSpacing: "0.02em",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = COLORS.brownSoft;
                    e.target.style.transform = "translateY(-1px)";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = COLORS.brown;
                    e.target.style.transform = "translateY(0)";
                  }}
                >
                  Begin the assessment
                </button>
                <button
                  onClick={() => { setScreen("locator"); scrollToTop(); }}
                  style={{
                    background: "transparent",
                    color: COLORS.brownSoft,
                    border: `1px solid ${COLORS.sage}`,
                    padding: "16px 36px",
                    borderRadius: 100,
                    fontSize: 17,
                    fontFamily: "'DM Sans', sans-serif",
                    fontWeight: 400,
                    cursor: "pointer",
                    letterSpacing: "0.02em",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.borderColor = COLORS.sage;
                    e.target.style.color = COLORS.brown;
                    e.target.style.background = COLORS.sageGlow;
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.borderColor = COLORS.sage;
                    e.target.style.color = COLORS.brownSoft;
                    e.target.style.background = "transparent";
                  }}
                >
                  Find hospice near me
                </button>
                <button
                  onClick={() => { setScreen("resources"); scrollToTop(); }}
                  style={{
                    background: "transparent",
                    color: COLORS.brownSoft,
                    border: `1px solid ${COLORS.amberLight}`,
                    padding: "16px 36px",
                    borderRadius: 100,
                    fontSize: 17,
                    fontFamily: "'DM Sans', sans-serif",
                    fontWeight: 400,
                    cursor: "pointer",
                    letterSpacing: "0.02em",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.borderColor = COLORS.amber;
                    e.target.style.color = COLORS.brown;
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.borderColor = COLORS.amberLight;
                    e.target.style.color = COLORS.brownSoft;
                  }}
                >
                  Just show me the resources
                </button>
              </div>
            </FadeIn>

            <FadeIn delay={2200}>
              <p style={{
                fontSize: 15,
                lineHeight: 1.7,
                textAlign: "center",
                color: COLORS.roseSoft,
                maxWidth: 400,
                margin: "48px auto 0",
                fontWeight: 300,
              }}>
                This is not a medical tool. It cannot diagnose, prescribe, or
                replace the judgment of a doctor. It is a compassionate starting
                point for a conversation that matters.
              </p>
            </FadeIn>
          </div>
        )}

        {/* ─── ASSESSMENT ─── */}
        {screen === "assessment" && (
          <div style={{ minHeight: "100vh", paddingTop: 48, paddingBottom: 80 }}>
            <FadeIn>
              <div style={{ marginBottom: 48 }}>
                <div style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  marginBottom: 12,
                }}>
                  <button
                    onClick={() => {
                      if (currentQ === 0) { setScreen("landing"); scrollToTop(); }
                      else { setCurrentQ(q => q - 1); setFadeKey(k => k + 1); scrollToTop(); }
                    }}
                    style={{
                      background: "none", border: "none", color: COLORS.brownSoft,
                      fontSize: 16, cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                      padding: "4px 0", fontWeight: 300,
                    }}
                  >
                    ← {currentQ === 0 ? "back" : "previous"}
                  </button>
                  <span style={{ fontSize: 15, color: COLORS.roseSoft, fontWeight: 300 }}>
                    {currentQ + 1} of {QUESTIONS.length}
                  </span>
                </div>
                <div style={{
                  height: 2, background: COLORS.cream, borderRadius: 1,
                  overflow: "hidden",
                }}>
                  <div style={{
                    height: "100%",
                    width: `${((currentQ + 1) / QUESTIONS.length) * 100}%`,
                    background: `linear-gradient(90deg, ${COLORS.amber}, ${COLORS.rose})`,
                    borderRadius: 1,
                    transition: "width 0.6s ease",
                  }} />
                </div>
              </div>
            </FadeIn>

            <div key={fadeKey}>
              <FadeIn delay={100}>
                <h2 style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontSize: "clamp(26px, 5.5vw, 34px)",
                  fontWeight: 400,
                  lineHeight: 1.4,
                  color: COLORS.brown,
                  marginBottom: 18,
                }}>
                  {QUESTIONS[currentQ].text}
                </h2>
              </FadeIn>

              <FadeIn delay={300}>
                <p style={{
                  fontSize: 18,
                  lineHeight: 1.8,
                  color: COLORS.brownSoft,
                  marginBottom: 40,
                  fontWeight: 300,
                }}>
                  {QUESTIONS[currentQ].subtext}
                </p>
              </FadeIn>

              {QUESTIONS[currentQ].type === "intro" ? (
                <FadeIn delay={500}>
                  <button
                    onClick={() => { setCurrentQ(1); setFadeKey(k => k + 1); scrollToTop(); }}
                    style={{
                      background: COLORS.brown,
                      color: COLORS.linen,
                      border: "none",
                      padding: "18px 44px",
                      borderRadius: 100,
                      fontSize: 18,
                      fontFamily: "'DM Sans', sans-serif",
                      fontWeight: 400,
                      cursor: "pointer",
                      letterSpacing: "0.02em",
                      transition: "all 0.3s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.background = COLORS.brownSoft;
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = COLORS.brown;
                    }}
                  >
                    I'm ready
                  </button>
                </FadeIn>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {QUESTIONS[currentQ].options.map((opt, i) => (
                    <FadeIn key={opt.value} delay={500 + i * 120}>
                      <button
                        onClick={() => handleAnswer(QUESTIONS[currentQ], opt)}
                        style={{
                          width: "100%",
                          textAlign: "left",
                          background: selectedOption === opt.value
                            ? COLORS.amberGlow
                            : COLORS.white,
                          border: `1px solid ${
                            selectedOption === opt.value ? COLORS.amber : "rgba(196, 149, 106, 0.25)"
                          }`,
                          padding: "22px 28px",
                          borderRadius: 18,
                          fontSize: 18,
                          fontFamily: "'DM Sans', sans-serif",
                          fontWeight: 400,
                          color: COLORS.brown,
                          cursor: "pointer",
                          transition: "all 0.3s ease",
                          lineHeight: 1.5,
                          boxShadow: selectedOption === opt.value
                            ? `0 4px 20px ${COLORS.shadow}`
                            : "none",
                        }}
                        onMouseEnter={(e) => {
                          if (selectedOption !== opt.value) {
                            e.target.style.borderColor = COLORS.amber;
                            e.target.style.boxShadow = `0 2px 12px ${COLORS.shadow}`;
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (selectedOption !== opt.value) {
                            e.target.style.borderColor = "rgba(196, 149, 106, 0.25)";
                            e.target.style.boxShadow = "none";
                          }
                        }}
                      >
                        {opt.label}
                      </button>
                    </FadeIn>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ─── RESULTS ─── */}
        {screen === "results" && result && (
          <div style={{ minHeight: "100vh", paddingTop: 60, paddingBottom: 80 }}>
            <FadeIn delay={200}>
              <div style={{
                width: 48, height: 1, margin: "0 auto 36px",
                background: result.level === "high" ? COLORS.rose
                  : result.level === "moderate" ? COLORS.amber
                  : COLORS.sage,
                opacity: 0.6,
              }} />
            </FadeIn>

            <FadeIn delay={500}>
              <h2 style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: "clamp(28px, 6vw, 38px)",
                fontWeight: 400,
                lineHeight: 1.3,
                textAlign: "center",
                color: COLORS.brown,
                marginBottom: 32,
              }}>
                {result.title}
              </h2>
            </FadeIn>

            <FadeIn delay={900}>
              <p style={{
                fontSize: 18,
                lineHeight: 1.85,
                color: COLORS.brownSoft,
                marginBottom: 32,
                fontWeight: 300,
              }}>
                {result.message}
              </p>
            </FadeIn>

            <FadeIn delay={1200}>
              <div style={{
                background: COLORS.white,
                border: `1px solid rgba(196, 149, 106, 0.2)`,
                borderRadius: 22,
                padding: "32px 30px",
                marginBottom: 28,
              }}>
                <p style={{
                  fontSize: 14,
                  fontWeight: 500,
                  color: COLORS.amber,
                  marginBottom: 14,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}>
                  What to do next
                </p>
                <p style={{
                  fontSize: 18,
                  lineHeight: 1.85,
                  color: COLORS.brown,
                  fontWeight: 300,
                }}>
                  {result.next}
                </p>
              </div>
            </FadeIn>

            {result.caregiverNote && (
              <FadeIn delay={1500}>
                <div style={{
                  background: `linear-gradient(135deg, ${COLORS.amberGlow}, rgba(193, 152, 152, 0.1))`,
                  borderLeft: `3px solid ${COLORS.rose}`,
                  borderRadius: "0 18px 18px 0",
                  padding: "28px 28px",
                  marginBottom: 28,
                }}>
                  <p style={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: COLORS.rose,
                    marginBottom: 12,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                  }}>
                    About you
                  </p>
                  <p style={{
                    fontSize: 18,
                    lineHeight: 1.85,
                    color: COLORS.brown,
                    fontWeight: 300,
                    fontStyle: "italic",
                  }}>
                    {result.caregiverNote}
                  </p>
                </div>
              </FadeIn>
            )}

            <FadeIn delay={1800}>
              <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 40, alignItems: "center" }}>
                <button
                  onClick={() => { setScreen("locator"); scrollToTop(); }}
                  style={{
                    background: COLORS.brown,
                    color: COLORS.linen,
                    border: "none",
                    padding: "18px 36px",
                    borderRadius: 100,
                    fontSize: 18,
                    fontFamily: "'DM Sans', sans-serif",
                    fontWeight: 400,
                    cursor: "pointer",
                    letterSpacing: "0.02em",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => { e.target.style.background = COLORS.brownSoft; }}
                  onMouseLeave={(e) => { e.target.style.background = COLORS.brown; }}
                >
                  Find hospice near me
                </button>
                <button
                  onClick={() => { setScreen("resources"); scrollToTop(); }}
                  style={{
                    background: "transparent",
                    color: COLORS.brownSoft,
                    border: `1px solid ${COLORS.amberLight}`,
                    padding: "16px 36px",
                    borderRadius: 100,
                    fontSize: 17,
                    fontFamily: "'DM Sans', sans-serif",
                    fontWeight: 400,
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.borderColor = COLORS.amber;
                    e.target.style.color = COLORS.brown;
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.borderColor = COLORS.amberLight;
                    e.target.style.color = COLORS.brownSoft;
                  }}
                >
                  See resources & guides
                </button>
                <button
                  onClick={startOver}
                  style={{
                    background: "none",
                    border: "none",
                    color: COLORS.brownSoft,
                    fontSize: 16,
                    cursor: "pointer",
                    fontFamily: "'DM Sans', sans-serif",
                    fontWeight: 300,
                    padding: "8px 0",
                  }}
                >
                  Start over
                </button>
              </div>
            </FadeIn>
          </div>
        )}

        {/* ─── RESOURCES ─── */}
        {screen === "resources" && (
          <div style={{ paddingTop: 48, paddingBottom: 80 }}>
            <FadeIn>
              <button
                onClick={() => { setScreen(Object.keys(answers).length > 0 ? "results" : "landing"); scrollToTop(); }}
                style={{
                  background: "none", border: "none", color: COLORS.brownSoft,
                  fontSize: 16, cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                  padding: "4px 0 36px", fontWeight: 300,
                }}
              >
                ← back
              </button>
            </FadeIn>

            <FadeIn delay={200}>
              <h2 style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: "clamp(30px, 6vw, 42px)",
                fontWeight: 300,
                lineHeight: 1.2,
                color: COLORS.brown,
                marginBottom: 14,
              }}>
                Resources
              </h2>
              <p style={{
                fontSize: 18,
                color: COLORS.brownSoft,
                fontWeight: 300,
                lineHeight: 1.75,
                marginBottom: 48,
              }}>
                Everything here is written for you, not for a medical professional. Take what helps. Leave the rest.
              </p>
            </FadeIn>

            {RESOURCES.map((section, si) => (
              <FadeIn key={section.category} delay={400 + si * 200}>
                <div style={{ marginBottom: 48 }}>
                  <p style={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: COLORS.amber,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    marginBottom: 22,
                  }}>
                    {section.category}
                  </p>

                  <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                    {section.items.map((item) => (
                      <div
                        key={item.title}
                        style={{
                          background: COLORS.white,
                          border: `1px solid rgba(196, 149, 106, 0.15)`,
                          borderRadius: 22,
                          padding: "28px 28px",
                          transition: "box-shadow 0.3s ease",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.boxShadow = `0 4px 24px ${COLORS.shadow}`;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.boxShadow = "none";
                        }}
                      >
                        <h3 style={{
                          fontFamily: "'Cormorant Garamond', serif",
                          fontSize: 24,
                          fontWeight: 500,
                          color: COLORS.brown,
                          marginBottom: 14,
                          lineHeight: 1.3,
                        }}>
                          {item.title}
                        </h3>
                        <p style={{
                          fontSize: 17,
                          lineHeight: 1.85,
                          color: COLORS.brownSoft,
                          fontWeight: 300,
                        }}>
                          {item.description}
                        </p>
                        {item.link && (
                          <a
                            href={item.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: "inline-block",
                              marginTop: 16,
                              fontSize: 16,
                              color: COLORS.amber,
                              fontWeight: 400,
                              textDecoration: "none",
                              borderBottom: `1px solid ${COLORS.amberLight}`,
                              paddingBottom: 2,
                              transition: "border-color 0.3s ease",
                            }}
                          >
                            Visit resource →
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </FadeIn>
            ))}

            <FadeIn delay={1200}>
              <div style={{
                textAlign: "center",
                paddingTop: 36,
                borderTop: `1px solid rgba(196, 149, 106, 0.15)`,
              }}>
                <p style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontSize: 23,
                  fontWeight: 400,
                  fontStyle: "italic",
                  color: COLORS.brownSoft,
                  lineHeight: 1.6,
                  maxWidth: 420,
                  margin: "0 auto 24px",
                }}>
                  "Glorify the Lord with me; let us exalt his name together." — Psalm 34:3
                </p>
                <button
                  onClick={startOver}
                  style={{
                    background: "none",
                    border: "none",
                    color: COLORS.brownSoft,
                    fontSize: 16,
                    cursor: "pointer",
                    fontFamily: "'DM Sans', sans-serif",
                    fontWeight: 300,
                    padding: "8px 0",
                  }}
                >
                  Return to beginning
                </button>
              </div>
            </FadeIn>
          </div>
        )}

        {/* ─── LOCATOR ─── */}
        {screen === "locator" && (
          <HospiceLocator onBack={() => {
            setScreen(Object.keys(answers).length > 0 ? "results" : "landing");
            scrollToTop();
          }} />
        )}
      </div>
    </div>
  );
}
