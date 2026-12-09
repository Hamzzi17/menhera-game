import { useEffect, useRef, useState } from "react";
import { TIMING } from "../config.js";

function Dialogue({ speaker, text, onComplete }) {

  const narration = speaker === "나레이션";

  const [displayText, setDisplayText] = useState("");
  const [finished, setFinished] = useState(false);

  const timerRef = useRef(null);

  useEffect(() => {

    setDisplayText("");
    setFinished(false);

    let index = 0;

    timerRef.current = setInterval(() => {

      setDisplayText(text.slice(0, index + 1));

      index++;

      if (index >= text.length) {

        clearInterval(timerRef.current);
        setFinished(true);

      }

    }, TIMING.typeMs);

    return () => clearInterval(timerRef.current);

  }, [text]);


  function handleClick() {

    if (!finished) {

      // 타이핑 중 클릭하면 타이머를 멈추고 전체 대사를 바로 보여준다.
      clearInterval(timerRef.current);

      setDisplayText(text);
      setFinished(true);

      return;
    }

    onComplete();
  }


  return (

    <div
      className={`dialogue ${narration ? "narration" : ""}`}
      onClick={handleClick}
    >

      {!narration && (
        <div className="speaker">
          {speaker}
        </div>
      )}

      <div className="dialogue-text">
        {displayText}
        <span className="ghost" aria-hidden="true">{text.slice(displayText.length)}</span>
      </div>

      {finished && (
        <div className="next">
          ▼
        </div>
      )}

    </div>

  );
}

export default Dialogue;
