import React, { useEffect, useRef, useState } from "react";
import { parse } from "subtitle";

export default function VideoCCGenerator({ videoSrc, subtitleSrc }) {
  const videoRef = useRef(null);
  const [captions, setCaptions] = useState([]);
  const [currentTime, setCurrentTime] = useState(0);

  // Load subtitle file
  useEffect(() => {
    fetch(subtitleSrc)
      .then((res) => res.text())
      .then((data) => {
        const parsed = parse(data).map((c) => ({
          start: c.start / 1000, // ms → s
          end: c.end / 1000,
          text: c.text,
        }));
        setCaptions(parsed);
      });
  }, [subtitleSrc]);

  // Update current time
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const updateTime = () => setCurrentTime(video.currentTime);
    video.addEventListener("timeupdate", updateTime);
    return () => video.removeEventListener("timeupdate", updateTime);
  }, []);

  // Find current caption index
  const currentIndex = captions.findIndex(
    (c) => currentTime >= c.start && currentTime <= c.end
  );

  // Jump to caption
  const jumpTo = (time) => {
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      videoRef.current.play();
    }
  };

  return (
    <div style={styles.wrapper}>
      {/* Video Player */}
      <video
        ref={videoRef}
        src={videoSrc}
        controls
        style={styles.video}
      />

      {/* Captions Panel */}
      <div style={styles.captionPanel}>
        {captions.map((c, i) => (
          <div
            key={i}
            onClick={() => jumpTo(c.start)}
            style={{
              ...styles.captionLine,
              ...(i === currentIndex ? styles.activeLine : {}),
            }}
          >
            {c.text}
          </div>
        ))}
      </div>
    </div>
  );
}

// --- Simple styles ---
const styles = {
  wrapper: { maxWidth: 800, margin: "0 auto" },
  video: { width: "100%", borderRadius: 10, marginBottom: 12 },
  captionPanel: {
    maxHeight: 250,
    overflowY: "auto",
    border: "1px solid #ddd",
    borderRadius: 8,
    padding: 10,
    background: "#fafafa",
  },
  captionLine: {
    padding: "6px 10px",
    cursor: "pointer",
    borderRadius: 6,
  },
  activeLine: {
    background: "#e6f0ff",
    fontWeight: "bold",
  },
};






// import React, { useState, useEffect } from "react";
// import "./App.css";

// export default function App() {
//   const [word, setWord] = useState("");
//   const [data, setData] = useState(null);
//   const [selectedLang, setSelectedLang] = useState("ta"); 
//   const [translation, setTranslation] = useState("");
//   const [history, setHistory] = useState([]);
//   const [showHistory, setShowHistory] = useState(false);

//   const languages = {
//     hi: "Hindi",
//     es: "Spanish",
//     fr: "French",
//     de: "German",
//     ta: "Tamil",
//   };

//   const fetchWord = async (searchWord = word) => {
//     if (!searchWord.trim()) return;
//     try {
//       const res = await fetch(
//         `https://api.dictionaryapi.dev/api/v2/entries/en/${searchWord}`
//       );
//       if (!res.ok) {
//         setData(null);
//         setTranslation("");
//         return;
//       }
//       const json = await res.json();
//       setData(json[0]);


//       setSelectedLang("ta");
//       fetchTranslation(searchWord, "ta");

//       if (!history.includes(searchWord.toLowerCase())) {
//         setHistory([searchWord.toLowerCase(), ...history]);
//       }
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   const fetchTranslation = async (text = word, lang = selectedLang) => {
//     if (!text.trim()) return;
//     try {
//       const res = await fetch(
//         `https://api.mymemory.translated.net/get?q=${text}&langpair=en|${lang}`
//       );
//       const json = await res.json();
//       setTranslation(json.responseData.translatedText);
//     } catch (err) {
//       console.error(err);
//     }
//   };


//   useEffect(() => {
//     if (word) {
//       fetchTranslation(word, selectedLang);
//     }

//   }, [selectedLang]);

//   const speakText = (text, lang = "en") => {
//     const utterance = new SpeechSynthesisUtterance(text);
//     utterance.lang = lang;
//     window.speechSynthesis.speak(utterance);
//   };

//   return (
//     <div className="app">
//       <h1>Dictionary Lookup + Translator</h1>

//       <div className="search-box">
//         <input
//           type="text"
//           placeholder="Enter a word..."
//           value={word}
//           onChange={(e) => setWord(e.target.value)}
//           onFocus={() => setShowHistory(true)}
//           onBlur={() => setTimeout(() => setShowHistory(false), 200)}
//         />
//         <button onClick={() => fetchWord()}>Search</button>

//         {showHistory && history.length > 0 && (
//           <ul className="history-list">
//             {history.map((item, idx) => (
//               <li
//                 key={idx}
//                 onClick={() => {
//                   setWord(item);
//                   fetchWord(item);
//                   setShowHistory(false);
//                 }}
//               >
//                 {item}
//               </li>
//             ))}
//           </ul>
//         )}
//       </div>

//       {data && (
//         <table className="dictionary-table">
//           <thead>
//             <tr>
//               <th>Word</th>
//               <th>Part of Speech</th>
//               <th>Definition</th>
//               <th>Audio</th>
//             </tr>
//           </thead>
//           <tbody>
//             {data.meanings.map((meaning, i) =>
//               meaning.definitions.map((def, j) => (
//                 <tr key={i + "-" + j}>
//                   <td>{data.word}</td>
//                   <td>{meaning.partOfSpeech}</td>
//                   <td>{def.definition}</td>
//                   <td>
//                     {data.phonetics?.[0]?.audio ? (
//                       <>
//                         <button
//                           className="audio-btn"
//                           onClick={() => speakText(data.word, "en-US")}
//                         >
//                           🔊
//                         </button>
//                         <a
//                           href={data.phonetics?.[0]?.audio}
//                           target="_blank"
//                           rel="noreferrer"
//                         >
//                           English
//                         </a>
//                       </>
//                     ) : (
//                       "N/A"
//                     )}
//                   </td>
//                 </tr>
//               ))
//             )}
//           </tbody>
//         </table>
//       )}

//       <div className="translate-section">
//         <label>Translate to:</label>
//         <select
//           value={selectedLang}
//           onChange={(e) => setSelectedLang(e.target.value)}
//         >
//           {Object.entries(languages).map(([code, name]) => (
//             <option key={code} value={code}>
//               {name}
//             </option>
//           ))}
//         </select>
//       </div>

//       {translation && (
//         <div className="translation-box">
//           <h3>Translation ({languages[selectedLang]}):</h3>
//           <p>{translation}</p>
//           <button
//             className="audio-btn"
//             onClick={() => speakText(translation, selectedLang)}
//           >
//             🔊 Play Translation
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }




