function Choices({ choices, onChoice }) {

  return (

    <div className="choices">

      {/* choices: [{ choice, index }] — index 는 원래 선택지 목록의 번호 (조건에 맞는 것만 보여 준다) */}
      {choices.map(({ choice, index }, n) => (

        <button
          key={index}
          className="choice"
          onClick={() => onChoice(choice, index)}
        >

          <span>
            {n + 1}
          </span>

          {choice.text}

        </button>

      ))}

    </div>

  );
}

export default Choices;
