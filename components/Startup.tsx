import { useEffect } from "react";
import { ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { Mark } from "./Icons";

const h =
  "M13 147 C61 110 114 30 85 28 C63 26 45 123 37 166 C54 110 103 75 89 135 C77 188 105 168 127 132";
const greetings = [
  {
    word: "hello",
    lang: "en",
    width: 402,
    path:
      h +
      " C163 131 181 99 156 101 C127 104 103 178 150 166 C201 153 250 23 216 27 C193 30 159 167 198 166 C240 165 302 24 270 27 C248 29 210 166 250 166 C269 166 287 135 299 118 C262 180 322 183 336 132 C349 87 302 96 302 113 C302 135 351 132 387 102",
  },
  {
    word: "hola",
    lang: "es",
    width: 360,
    path:
      h +
      " C152 83 192 99 170 144 C149 188 108 168 131 126 C146 97 171 94 169 115 C167 144 258 58 236 30 C210 3 175 167 208 166 C228 166 244 127 260 113 C279 94 299 104 296 118 C292 90 247 105 240 147 C234 181 270 172 296 113 C278 188 313 170 347 122",
  },
  { word: "नमस्ते", lang: "hi" },
];

const powerOn = 1650;
const greetingTime = 2150;
const total = powerOn + greetingTime * greetings.length;

export function Startup({ finish }: { finish: () => void }) {
  useEffect(() => {
    const timer = setTimeout(finish, total);
    return () => clearTimeout(timer);
  }, [finish]);

  return (
    <motion.button
      type="button"
      className="boot"
      aria-label="Skip startup"
      onClick={finish}
      exit={{ opacity: 0, transition: { duration: 0.44, ease: "easeInOut" } }}
    >
      <span className="boot-sky" aria-hidden />
      <span className="power-on" aria-hidden>
        <Mark />
        <span className="power-track" />
      </span>
      {greetings.map(({ word, lang, width, path }, index) => (
        <span
          key={lang}
          className="greeting"
          lang={lang}
          aria-hidden
          style={
            {
              "--start": powerOn + index * greetingTime + "ms",
              "--hold": greetingTime + "ms",
            } as React.CSSProperties
          }
        >
          {path ? (
            <svg viewBox={"0 0 " + width + " 204"} fill="none">
              <title>{word}</title>
              <path
                d={path}
                stroke="currentColor"
                strokeWidth="11"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength="1"
              />
            </svg>
          ) : (
            <span className="hindi">{word}</span>
          )}
        </span>
      ))}
      <span className="skip-boot">
        Skip intro <ChevronRight size={16} />
      </span>
    </motion.button>
  );
}
