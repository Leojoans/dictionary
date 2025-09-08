
import React, { useState, useEffect } from "react";
import "./App.css";

export default function App() {
  const [word, setWord] = useState("");
  const [data, setData] = useState(null);
  const [selectedLang, setSelectedLang] = useState("ta"); 
  const [translation, setTranslation] = useState("");
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const languages = {
    hi: "Hindi",
    es: "Spanish",
    fr: "French",
    de: "German",
    ta: "Tamil",
  };

  const fetchWord = async (searchWord = word) => {
    if (!searchWord.trim()) return;
    try {
      const res = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${searchWord}`
      );
      if (!res.ok) {
        setData(null);
        setTranslation("");
        return;
      }
      const json = await res.json();
      setData(json[0]);


      setSelectedLang("ta");
      fetchTranslation(searchWord, "ta");

      if (!history.includes(searchWord.toLowerCase())) {
        setHistory([searchWord.toLowerCase(), ...history]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTranslation = async (text = word, lang = selectedLang) => {
    if (!text.trim()) return;
    try {
      const res = await fetch(
        `https://api.mymemory.translated.net/get?q=${text}&langpair=en|${lang}`
      );
      const json = await res.json();
      setTranslation(json.responseData.translatedText);
    } catch (err) {
      console.error(err);
    }
  };


  useEffect(() => {
    if (word) {
      fetchTranslation(word, selectedLang);
    }

  }, [selectedLang]);

  const speakText = (text, lang = "en") => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="app">
      <h1>Dictionary Lookup + Translator</h1>

      <div className="search-box">
        <input
          type="text"
          placeholder="Enter a word..."
          value={word}
          onChange={(e) => setWord(e.target.value)}
          onFocus={() => setShowHistory(true)}
          onBlur={() => setTimeout(() => setShowHistory(false), 200)}
        />
        <button onClick={() => fetchWord()}>Search</button>

        {showHistory && history.length > 0 && (
          <ul className="history-list">
            {history.map((item, idx) => (
              <li
                key={idx}
                onClick={() => {
                  setWord(item);
                  fetchWord(item);
                  setShowHistory(false);
                }}
              >
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>

      {data && (
        <table className="dictionary-table">
          <thead>
            <tr>
              <th>Word</th>
              <th>Part of Speech</th>
              <th>Definition</th>
              <th>Audio</th>
            </tr>
          </thead>
          <tbody>
            {data.meanings.map((meaning, i) =>
              meaning.definitions.map((def, j) => (
                <tr key={i + "-" + j}>
                  <td>{data.word}</td>
                  <td>{meaning.partOfSpeech}</td>
                  <td>{def.definition}</td>
                  <td>
                    {data.phonetics?.[0]?.audio ? (
                      <>
                        <button
                          className="audio-btn"
                          onClick={() => speakText(data.word, "en-US")}
                        >
                          🔊
                        </button>
                        <a
                          href={data.phonetics?.[0]?.audio}
                          target="_blank"
                          rel="noreferrer"
                        >
                          English
                        </a>
                      </>
                    ) : (
                      "N/A"
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}

      <div className="translate-section">
        <label>Translate to:</label>
        <select
          value={selectedLang}
          onChange={(e) => setSelectedLang(e.target.value)}
        >
          {Object.entries(languages).map(([code, name]) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {translation && (
        <div className="translation-box">
          <h3>Translation ({languages[selectedLang]}):</h3>
          <p>{translation}</p>
          <button
            className="audio-btn"
            onClick={() => speakText(translation, selectedLang)}
          >
            🔊 Play Translation
          </button>
        </div>
      )}
    </div>
  );
}




