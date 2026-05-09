import React, { useState, useEffect, useRef } from "react";

// ==========================================
// 資料庫與設定區
// ==========================================

// 單字庫分級 (Mode 1 使用)
const TIERS = [
  [
    "a",
    "am",
    "an",
    "as",
    "at",
    "be",
    "do",
    "go",
    "he",
    "i",
    "in",
    "is",
    "it",
    "me",
    "my",
    "no",
    "of",
    "on",
    "so",
    "to",
    "up",
    "we",
  ],
  [
    "cat",
    "dog",
    "pig",
    "cow",
    "sun",
    "run",
    "red",
    "big",
    "toy",
    "boy",
    "box",
    "car",
    "hat",
    "bat",
    "cup",
    "bus",
    "ant",
    "bug",
    "day",
    "eye",
  ],
  [
    "book",
    "tree",
    "jump",
    "fast",
    "play",
    "bird",
    "fish",
    "star",
    "moon",
    "cold",
    "warm",
    "blue",
    "cake",
    "milk",
    "rain",
    "snow",
    "game",
    "time",
  ],
  [
    "house",
    "apple",
    "table",
    "clock",
    "green",
    "happy",
    "water",
    "school",
    "friend",
    "animal",
    "family",
    "yellow",
    "orange",
    "flower",
    "pencil",
  ],
  [
    "picture",
    "morning",
    "science",
    "history",
    "library",
    "country",
    "machine",
    "weather",
    "window",
    "teacher",
    "student",
    "bicycle",
    "journey",
  ],
  [
    "environment",
    "government",
    "technology",
    "beautiful",
    "important",
    "computer",
    "knowledge",
    "language",
    "building",
    "society",
    "education",
  ],
  [
    "philosophy",
    "consequence",
    "hypothesis",
    "characteristic",
    "accommodate",
    "communication",
    "understanding",
    "development",
    "opportunity",
  ],
  [
    "sesquipedalian",
    "antidisestablishmentarianism",
    "sycophant",
    "obsequious",
    "serendipity",
    "quintessential",
    "idiosyncratic",
    "photosynthesis",
  ],
];

// 長篇文章庫 (Mode 2 使用)
const ARTICLES_DB = [
  "Space exploration is the use of astronomy and space technology to explore outer space. While the exploration of space is carried out mainly by astronomers with telescopes, its physical exploration is conducted both by unmanned robotic space probes and human spaceflight. The history of space exploration is rooted in the early observation of the stars and planets. Advancements in rocketry in the twentieth century enabled physical space exploration to become a reality. Common rationales for exploring space include advancing scientific research, national prestige, uniting different nations, ensuring the future survival of humanity, and developing military and strategic advantages against other countries.",
  "Artificial intelligence is intelligence demonstrated by machines, as opposed to the natural intelligence displayed by animals including humans. Leading AI textbooks define the field as the study of intelligent agents, any system that perceives its environment and takes actions that maximize its chance of achieving its goals. Some popular accounts use the term artificial intelligence to describe machines that mimic cognitive functions that humans associate with the human mind, such as learning and problem solving. The field was founded on the assumption that human intelligence can be so precisely described that a machine can be made to simulate it.",
  "The ocean covers more than seventy percent of the surface of our planet. It is hard to imagine, but about ninety-five percent of this massive body of water remains unexplored. The deep ocean is characterized by extreme cold, crushing pressure, and complete darkness. Despite these harsh conditions, a remarkable variety of life thrives there. Strange creatures with bioluminescent organs light up the dark depths to attract prey or find mates. Scientists believe that studying these resilient organisms can yield new medicines and a better understanding of how life might exist on other planets with extreme environments.",
  "The history of the keyboard begins with the invention of the typewriter in the nineteenth century. Christopher Latham Sholes patented the first practical typewriter and introduced the QWERTY layout. This specific arrangement of letters was designed to separate commonly used pairs of letters to prevent the mechanical keys from jamming. Although modern computers do not have mechanical arms that can jam, the QWERTY layout remains the standard worldwide due to muscle memory and widespread adoption. Over the years, alternative layouts like Dvorak have been created to improve typing speed and ergonomics, but QWERTY continues to dominate.",
  "Climate change includes both global warming driven by human-induced emissions of greenhouse gases and the resulting large-scale shifts in weather patterns. Though there have been previous periods of climatic change, since the mid-twentieth century humans have had an unprecedented impact on Earth's climate system and caused change on a global scale. The largest driver of warming is the emission of greenhouse gases, of which more than ninety percent are carbon dioxide and methane. Fossil fuel burning for energy consumption is the main source of these emissions, with additional contributions from agriculture, deforestation, and industrial processes.",
];

// ==========================================
// 遊戲模式一：極速打字王組件
// ==========================================
function SpeedMode({ goBack }) {
  const [level, setLevel] = useState(1);
  const [words, setWords] = useState([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [inputText, setInputText] = useState("");
  const [gameState, setGameState] = useState("idle");
  const [stats, setStats] = useState({ correct: 0, total: 0 });
  const [typingStarted, setTypingStarted] = useState(false);
  const [activeTimeSec, setActiveTimeSec] = useState(0);

  const inputRef = useRef(null);
  const MAX_LEVEL = 400;

  useEffect(() => {
    if (gameState === "idle") startLevel(level);
  }, [gameState, level]);

  useEffect(() => {
    let interval;
    if (gameState === "playing" && typingStarted) {
      interval = setInterval(() => setActiveTimeSec((prev) => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [gameState, typingStarted]);

  const startLevel = (lvl) => {
    let tierMin = 0,
      tierMax = 0;
    if (lvl <= 10) {
      tierMin = 0;
      tierMax = 0;
    } else if (lvl <= 30) {
      tierMin = 0;
      tierMax = 1;
    } else if (lvl <= 60) {
      tierMin = 1;
      tierMax = 2;
    } else if (lvl <= 100) {
      tierMin = 2;
      tierMax = 3;
    } else if (lvl <= 150) {
      tierMin = 2;
      tierMax = 4;
    } else if (lvl <= 220) {
      tierMin = 3;
      tierMax = 5;
    } else if (lvl <= 300) {
      tierMin = 4;
      tierMax = 6;
    } else if (lvl <= 380) {
      tierMin = 5;
      tierMax = 7;
    } else {
      tierMin = 6;
      tierMax = 7;
    }

    const generatedWords = [];
    // 依要求：模式一大約 10 個單字
    for (let i = 0; i < 10; i++) {
      const tier =
        Math.floor(Math.random() * (tierMax - tierMin + 1)) + tierMin;
      const tierWords = TIERS[tier];
      generatedWords.push(
        tierWords[Math.floor(Math.random() * tierWords.length)]
      );
    }

    setWords(generatedWords);
    setCurrentWordIndex(0);
    setInputText("");
    setGameState("playing");
    setTypingStarted(false);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleKeyDown = (e) => {
    if (gameState !== "playing") return;
    if (
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.key === "Shift" ||
      e.key === "CapsLock" ||
      e.key === "Tab"
    )
      return;
    if (e.key === "Backspace") return;

    if (!typingStarted && e.key.length === 1) setTypingStarted(true);

    const currentWord = words[currentWordIndex];
    const expectedChar = currentWord[inputText.length];

    if (e.key.length === 1) {
      setStats((prev) => ({ ...prev, total: prev.total + 1 }));
      if (
        e.key.toLowerCase() === expectedChar &&
        inputText === currentWord.substring(0, inputText.length)
      ) {
        setStats((prev) => ({ ...prev, correct: prev.correct + 1 }));
      }
    }
  };

  const handleChange = (e) => {
    if (gameState !== "playing") return;
    const val = e.target.value.replace(/\s/g, "").toLowerCase();
    setInputText(val);
    const currentWord = words[currentWordIndex];

    if (val === currentWord) {
      if (currentWordIndex + 1 < words.length) {
        setCurrentWordIndex((prev) => prev + 1);
        setInputText("");
      } else {
        if (level >= MAX_LEVEL) setGameState("game_over");
        else {
          setGameState("level_complete");
          setInputText("");
        }
      }
    }
  };

  const accuracy =
    stats.total > 0 ? ((stats.correct / stats.total) * 100).toFixed(1) : 100;
  const wpm =
    activeTimeSec > 0
      ? Math.round(stats.correct / 5 / (activeTimeSec / 60))
      : 0;
  const progress =
    words.length > 0 ? (currentWordIndex / words.length) * 100 : 0;

  return (
    <div
      className="w-full flex flex-col items-center"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="w-full flex justify-between items-center mb-4">
        <button
          onClick={goBack}
          className="text-slate-400 hover:text-white flex items-center transition"
        >
          <svg
            className="w-5 h-5 mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M15 19l-7-7 7-7"
            ></path>
          </svg>
          回首頁
        </button>
      </div>

      <div className="max-w-2xl w-full bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-slate-700">
        <div className="bg-slate-950 p-6 flex justify-between items-center border-b border-slate-700">
          <div>
            <h1 className="text-2xl font-bold text-indigo-400">極速打字王</h1>
            <p className="text-sm text-slate-400 mt-1">短單字連續反應訓練</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-black text-white">
              關卡 <span className="text-emerald-400">{level}</span>{" "}
              <span className="text-lg text-slate-500">/ {MAX_LEVEL}</span>
            </div>
            <div className="flex gap-4 justify-end text-sm font-medium text-slate-400 mt-1">
              <span>
                速度: <span className="text-indigo-400">{wpm} WPM</span>
              </span>
              <span>
                正確率:{" "}
                <span
                  className={
                    accuracy > 90
                      ? "text-emerald-400"
                      : accuracy > 70
                      ? "text-yellow-400"
                      : "text-rose-400"
                  }
                >
                  {accuracy}%
                </span>
              </span>
            </div>
          </div>
        </div>

        <div className="h-2 w-full bg-slate-700">
          <div
            className="h-full bg-emerald-500 transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        <div className="p-10 flex flex-col items-center justify-center min-h-[300px] relative">
          {gameState === "playing" && words.length > 0 && (
            <div className="w-full text-center">
              <div className="text-sm text-slate-400 mb-6 font-medium tracking-widest uppercase">
                Word {currentWordIndex + 1} of {words.length}
              </div>
              <div className="text-5xl sm:text-6xl md:text-7xl font-mono font-bold mb-8 tracking-wider flex justify-center flex-wrap gap-y-4">
                {words[currentWordIndex].split("").map((char, idx) => {
                  let colorClass = "text-slate-500";
                  if (idx < inputText.length)
                    colorClass =
                      inputText[idx] === char
                        ? "text-emerald-400"
                        : "text-rose-500 bg-rose-500/20 rounded";
                  else if (idx === inputText.length)
                    colorClass = "text-white border-b-4 border-indigo-500 pb-1";
                  return (
                    <span
                      key={idx}
                      className={`${colorClass} transition-colors duration-100 mx-[2px]`}
                    >
                      {char}
                    </span>
                  );
                })}
              </div>
              <input
                ref={inputRef}
                type="text"
                value={inputText}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                className="opacity-0 absolute top-0 left-0 w-full h-full cursor-default"
                autoComplete="off"
                spellCheck="false"
              />
            </div>
          )}

          {gameState === "level_complete" && (
            <div className="text-center animate-in fade-in zoom-in duration-300">
              <h2 className="text-3xl font-bold text-white mb-2">
                關卡 {level} 完成！
              </h2>
              <button
                onClick={() => {
                  setLevel((l) => l + 1);
                  setGameState("idle");
                }}
                className="mt-6 bg-indigo-500 hover:bg-indigo-400 text-white font-bold py-3 px-8 rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95"
              >
                進入下一關
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 遊戲模式二：英打文章挑戰組件
// ==========================================
function ArticleMode({ goBack }) {
  const [level, setLevel] = useState(1);
  const [words, setWords] = useState([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [inputText, setInputText] = useState("");
  const [gameState, setGameState] = useState("idle");
  const [stats, setStats] = useState({ correct: 0, total: 0 });
  const [typingStarted, setTypingStarted] = useState(false);
  const [activeTimeSec, setActiveTimeSec] = useState(0);

  const inputRef = useRef(null);
  const activeWordRef = useRef(null);
  const MAX_LEVEL = 200;

  useEffect(() => {
    if (gameState === "idle") startLevel(level);
  }, [gameState, level]);

  useEffect(() => {
    let interval;
    if (gameState === "playing" && typingStarted) {
      interval = setInterval(() => setActiveTimeSec((prev) => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [gameState, typingStarted]);

  // 確保正在打的單字保持在畫面可視範圍內
  useEffect(() => {
    if (activeWordRef.current) {
      activeWordRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [currentWordIndex]);

  const startLevel = (lvl) => {
    // 組合文章 (大約 150 詞，約 1000 字元)
    const p1 = ARTICLES_DB[(lvl * 2) % ARTICLES_DB.length];
    const p2 = ARTICLES_DB[(lvl * 2 + 1) % ARTICLES_DB.length];
    const fullText = `${p1} ${p2}`;

    // 拆分成單字陣列
    setWords(fullText.split(/\s+/).filter((w) => w.length > 0));
    setCurrentWordIndex(0);
    setInputText("");
    setGameState("playing");
    setTypingStarted(false);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleKeyDown = (e) => {
    if (gameState !== "playing") return;
    if (
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.key === "Shift" ||
      e.key === "CapsLock" ||
      e.key === "Tab"
    )
      return;

    if (!typingStarted && e.key.length === 1) setTypingStarted(true);

    const currentWord = words[currentWordIndex];

    // 特殊處理：文章模式需要按空白鍵來提交單字
    if (e.key === " ") {
      e.preventDefault(); // 防止畫面捲動
      if (inputText === currentWord) {
        // 單字正確，前進到下一個字
        if (currentWordIndex + 1 < words.length) {
          setCurrentWordIndex((prev) => prev + 1);
          setInputText("");
        } else {
          // 文章結束
          if (level >= MAX_LEVEL) setGameState("game_over");
          else setGameState("level_complete");
        }
      }
      return; // 空白鍵不列入一般字元統計，或可視情況列入
    }

    if (e.key === "Backspace") return;

    if (e.key.length === 1) {
      setStats((prev) => ({ ...prev, total: prev.total + 1 }));
      const expectedChar = currentWord[inputText.length];
      if (
        e.key === expectedChar &&
        inputText === currentWord.substring(0, inputText.length)
      ) {
        setStats((prev) => ({ ...prev, correct: prev.correct + 1 }));
      }
    }
  };

  const handleChange = (e) => {
    if (gameState !== "playing") return;
    const val = e.target.value.replace(/\s/g, ""); // 移除原生的空白輸入，由 KeyDown 接管
    setInputText(val);

    const currentWord = words[currentWordIndex];

    // 如果是文章的最後一個字，不需要按空白鍵，打完自動過關
    if (val === currentWord && currentWordIndex === words.length - 1) {
      if (level >= MAX_LEVEL) setGameState("game_over");
      else setGameState("level_complete");
    }
  };

  const accuracy =
    stats.total > 0 ? ((stats.correct / stats.total) * 100).toFixed(1) : 100;
  const wpm =
    activeTimeSec > 0
      ? Math.round(stats.correct / 5 / (activeTimeSec / 60))
      : 0;
  const progress =
    words.length > 0 ? (currentWordIndex / words.length) * 100 : 0;

  return (
    <div
      className="w-full flex flex-col items-center"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="w-full max-w-4xl flex justify-between items-center mb-4">
        <button
          onClick={goBack}
          className="text-slate-400 hover:text-white flex items-center transition"
        >
          <svg
            className="w-5 h-5 mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M15 19l-7-7 7-7"
            ></path>
          </svg>
          回首頁
        </button>
      </div>

      <div className="max-w-4xl w-full bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-slate-700">
        <div className="bg-slate-950 p-6 flex justify-between items-center border-b border-slate-700">
          <div>
            <h1 className="text-2xl font-bold text-amber-400">英打文章挑戰</h1>
            <p className="text-sm text-slate-400 mt-1">
              長篇實戰，需按空白鍵換字（區分大小寫與標點）
            </p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-black text-white">
              關卡 <span className="text-amber-400">{level}</span>{" "}
              <span className="text-lg text-slate-500">/ {MAX_LEVEL}</span>
            </div>
            <div className="flex gap-4 justify-end text-sm font-medium text-slate-400 mt-1">
              <span>
                速度: <span className="text-indigo-400">{wpm} WPM</span>
              </span>
              <span>
                正確率:{" "}
                <span
                  className={
                    accuracy > 90
                      ? "text-emerald-400"
                      : accuracy > 70
                      ? "text-yellow-400"
                      : "text-rose-400"
                  }
                >
                  {accuracy}%
                </span>
              </span>
            </div>
          </div>
        </div>

        <div className="h-2 w-full bg-slate-700">
          <div
            className="h-full bg-amber-500 transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        <div className="p-8 relative">
          {gameState === "playing" && words.length > 0 && (
            <>
              {/* 文章顯示區塊 - 採用專業打字軟體風格 */}
              <div className="h-[350px] overflow-y-auto custom-scrollbar pr-4 text-2xl leading-[2.5] font-mono tracking-wide text-left flex flex-wrap gap-x-3 gap-y-2 select-none">
                {words.map((word, wIdx) => {
                  // 已經打過的單字 (綠色)
                  if (wIdx < currentWordIndex) {
                    return (
                      <span key={wIdx} className="text-slate-500">
                        {word}
                      </span>
                    );
                  }

                  // 正在打的單字
                  if (wIdx === currentWordIndex) {
                    return (
                      <span
                        key={wIdx}
                        ref={activeWordRef}
                        className="relative bg-slate-700/50 rounded px-1 -mx-1"
                      >
                        {word.split("").map((char, cIdx) => {
                          let colorClass = "text-slate-400";
                          if (cIdx < inputText.length) {
                            colorClass =
                              inputText[cIdx] === char
                                ? "text-emerald-400 font-bold"
                                : "text-rose-400 bg-rose-500/20";
                          } else if (cIdx === inputText.length) {
                            colorClass =
                              "text-white border-b-2 border-amber-400 pb-0.5";
                          }
                          return (
                            <span key={cIdx} className={colorClass}>
                              {char}
                            </span>
                          );
                        })}
                        {/* 如果單字打完了但還沒按空白鍵，游標停在最後面 */}
                        {inputText.length >= word.length &&
                          inputText === word && (
                            <span className="text-white border-b-2 border-amber-400 ml-1 pb-0.5 opacity-70 animate-pulse">
                              _
                            </span>
                          )}
                      </span>
                    );
                  }

                  // 未來的單字 (深灰色)
                  return (
                    <span key={wIdx} className="text-slate-600">
                      {word}
                    </span>
                  );
                })}
              </div>

              <input
                ref={inputRef}
                type="text"
                value={inputText}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                className="opacity-0 absolute top-0 left-0 w-0 h-0"
                autoComplete="off"
                spellCheck="false"
              />
            </>
          )}

          {gameState === "level_complete" && (
            <div className="text-center py-20 animate-in fade-in zoom-in duration-300">
              <h2 className="text-3xl font-bold text-white mb-2">
                文章挑戰 {level} 完成！
              </h2>
              <button
                onClick={() => {
                  setLevel((l) => l + 1);
                  setGameState("idle");
                }}
                className="mt-6 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold py-3 px-8 rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95"
              >
                挑戰下一篇
              </button>
            </div>
          )}
        </div>
      </div>
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(30, 41, 59, 0.5); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(71, 85, 105, 0.8); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(100, 116, 139, 1); }
      `,
        }}
      />
    </div>
  );
}

// ==========================================
// 主應用程式 (首頁路由)
// ==========================================
export default function App() {
  const [route, setRoute] = useState("menu"); // 'menu', 'mode1', 'mode2'

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center justify-center p-4 font-sans selection:bg-indigo-500/30">
      {route === "menu" && (
        <div className="max-w-3xl w-full text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="mb-12">
            <h1 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-emerald-400 mb-4 tracking-tight">
              Typing Master
            </h1>
            <p className="text-lg text-slate-400">選擇你想挑戰的英文打字模式</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* 模式一按鈕 */}
            <button
              onClick={() => setRoute("mode1")}
              className="group relative bg-slate-800 border-2 border-slate-700 hover:border-indigo-500 rounded-3xl p-8 text-left transition-all duration-300 hover:shadow-[0_0_40px_rgba(99,102,241,0.2)] hover:-translate-y-2 overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                <svg
                  className="w-24 h-24 text-indigo-400"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                </svg>
              </div>
              <div className="inline-block px-3 py-1 bg-indigo-500/20 text-indigo-400 text-sm font-bold rounded-full mb-4">
                模式一
              </div>
              <h2 className="text-3xl font-bold text-white mb-2">極速打字王</h2>
              <p className="text-slate-400 mb-4">
                共 400 關，由淺入深的短單字訓練。每關 10
                個單字，訓練你的神經直覺與連打速度！
              </p>
              <div className="text-indigo-400 font-semibold group-hover:translate-x-2 transition-transform flex items-center">
                開始挑戰{" "}
                <svg
                  className="w-4 h-4 ml-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 5l7 7-7 7"
                  ></path>
                </svg>
              </div>
            </button>

            {/* 模式二按鈕 */}
            <button
              onClick={() => setRoute("mode2")}
              className="group relative bg-slate-800 border-2 border-slate-700 hover:border-amber-500 rounded-3xl p-8 text-left transition-all duration-300 hover:shadow-[0_0_40px_rgba(245,158,11,0.2)] hover:-translate-y-2 overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                <svg
                  className="w-24 h-24 text-amber-400"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M4 6h16M4 12h16M4 18h7" />
                </svg>
              </div>
              <div className="inline-block px-3 py-1 bg-amber-500/20 text-amber-400 text-sm font-bold rounded-full mb-4">
                模式二 (NEW)
              </div>
              <h2 className="text-3xl font-bold text-white mb-2">
                英打文章挑戰
              </h2>
              <p className="text-slate-400 mb-4">
                共 200 關，實戰長篇英語文章。約 1000
                字元的長度，需區分大小寫並使用空白鍵換字！
              </p>
              <div className="text-amber-400 font-semibold group-hover:translate-x-2 transition-transform flex items-center">
                開始挑戰{" "}
                <svg
                  className="w-4 h-4 ml-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 5l7 7-7 7"
                  ></path>
                </svg>
              </div>
            </button>
          </div>
        </div>
      )}

      {route === "mode1" && <SpeedMode goBack={() => setRoute("menu")} />}
      {route === "mode2" && <ArticleMode goBack={() => setRoute("menu")} />}
    </div>
  );
}
