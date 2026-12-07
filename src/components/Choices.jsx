function Choices({ choices, onChoice }) {

  return (

    <div className="choices">

      {choices.map((choice, index) => (

        <button
          key={index}
          className="choice"
          onClick={() => onChoice(choice, index)}
        >

          <span>
            {index + 1}
          </span>

          {choice.text}

        </button>

      ))}

    </div>

  );
}

export default Choices;
