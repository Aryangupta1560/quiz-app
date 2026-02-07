// React se do hooks import kar rahe hain:
// useState = state (data) store karne ke liye
// useEffect = side effects (API call, timer, DOM change) ke liye
import { useEffect, useState } from "react";


// Default export: ye main component hai jo UI dikhata hai
export default function App() {

  // questions = API se aane wale saare questions ka array
  // setQuestions = questions state ko update karega
  const [questions, setQuestions] = useState([]);

  // current = kaunsa question abhi chal raha hai (index number)
  const [current, setCurrent] = useState(0);

  // score = user ne kitne correct answers diye
  const [score, setScore] = useState(0);

  // selected = user ne kaunsa option choose kiya
  const [selected, setSelected] = useState(null);

  // showScore = quiz khatam hone ke baad result screen dikhani hai ya nahi
  const [showScore, setShowScore] = useState(false);

  // timeLeft = question ke liye kitne seconds bache hain
  const [timeLeft, setTimeLeft] = useState(15);

  // loading = jab tak API se data nahi aata tab tak loading screen dikhani
  const [loading, setLoading] = useState(true);

  // darkMode = dark theme on/off karne ke liye
  const [darkMode, setDarkMode] = useState(false);



  // 🌍 useEffect = component load hote hi API call chalega
  useEffect(() => {

    // fetch = browser ka function jo internet se data laata hai
    fetch("https://opentdb.com/api.php?amount=10&category=18&difficulty=easy&type=multiple")

      // res.json() = response ko JSON format me convert karta hai
      .then((res) => res.json())

      // data = API se aaya hua final data
      .then((data) => {

        // map() = har question ko modify karke naya format banana
        const formatted = data.results.map((q) => {

          // incorrect + correct answers ko ek array me daal rahe hain
          // spread operator (...) = array copy karne ke liye
          const options = [...q.incorrect_answers, q.correct_answer]

            // sort() randomize karta hai options ka order
            .sort(() => Math.random() - 0.5);

          // har question ko custom format me return kar rahe hain
          return {
            question: q.question,       // question text
            options,                    // shuffled options
            answer: q.correct_answer,   // correct answer store
          };
        });

        setQuestions(formatted);  // questions state me save
        setLoading(false);        // loading band
      });

  }, []); // [] = sirf ek baar chalega (component mount par)



  // 🌙 Dark Mode Toggle Effect
  useEffect(() => {

    // document.documentElement = <html> tag
    // classList.toggle = class add/remove karta hai
    document.documentElement.classList.toggle("dark", darkMode);

  }, [darkMode]); // darkMode change hone par chalega



  // ⏱ Timer Effect
  useEffect(() => {

    // agar questions nahi aaye to timer mat chalao
    if (!questions.length) return;

    // agar time khatam ho gaya to next question
    if (timeLeft === 0) handleNext();

    // setTimeout = 1 second baad function chalega
    const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);

    // cleanup = purana timer clear karo jab effect dubara chale
    return () => clearTimeout(timer);

  }, [timeLeft, questions]); // inme se koi change hoga to effect chalega



  // User answer select karta hai
  const handleAnswer = (option) => {

    // agar pehle se select kiya hua hai to ignore karo
    if (selected) return;

    setSelected(option); // selected state set karo

    // agar option correct answer ke barabar hai to score +1
    if (option === questions[current].answer) {
      setScore((prev) => prev + 1); // prev = previous score
    }
  };



  // Next Question ya result screen
  const handleNext = () => {
    setSelected(null);  // next question ke liye reset
    setTimeLeft(15);    // timer reset

    const next = current + 1; // next question index

    // ternary operator (condition ? true : false)
    next < questions.length ? setCurrent(next) : setShowScore(true);
  };



  // Quiz restart karne ke liye page reload
  const restartQuiz = () => {
    window.location.reload(); // browser page reload
  };



  // Agar loading true hai to ye UI dikhana
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-2xl font-bold">
        Loading Questions...
      </div>
    );
  }



  // progressPercent = progress bar ki width calculate
  const progressPercent = (current / questions.length) * 100;



  return (

    // Outer container with light/dark background
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-950 transition-colors duration-500 p-4">

      {/* Main quiz card */}
      <div className="bg-gray-100 dark:bg-gray-900 w-full max-w-md rounded-2xl shadow-xl p-6 transition-colors duration-500">

        {/* Dark Mode Button */}
        <div className="flex justify-end mb-2">
          <button
            onClick={() => setDarkMode(!darkMode)} // toggle darkMode
            className="text-sm px-3 py-1 rounded-full bg-gray-200 dark:bg-gray-700 dark:text-white"
          >
            {darkMode ? "☀ Light" : "🌙 Dark"} {/* conditional text */}
          </button>
        </div>



        {showScore ? (  // agar quiz khatam ho gaya

          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">
              Your Score: {score} / {questions.length}
            </h2>

            <button
              onClick={restartQuiz}
              className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-lg"
            >
              Play Again
            </button>
          </div>

        ) : (

          <>
            {/* Progress Bar */}
            <div className="w-full bg-gray-300 dark:bg-gray-700 h-2 rounded-full mb-4">
              <div
                className="bg-indigo-500 h-2 rounded-full transition-all"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>

            {/* Timer Text */}
            <div className="text-right text-sm text-red-500 font-semibold mb-2">
              ⏱ {timeLeft}s
            </div>

            {/* Question Number */}
            <h2 className="text-sm text-gray-500 dark:text-gray-400 mb-1">
              Question {current + 1} of {questions.length}
            </h2>

            {/* Question Text (HTML render) */}
            <h3
              className="text-lg font-semibold text-gray-800 dark:text-white mb-4"
              dangerouslySetInnerHTML={{ __html: questions[current].question }}
            />

            {/* Options Buttons */}
            <div className="space-y-3">
              {questions[current].options.map((option, index) => {

                const isCorrect = option === questions[current].answer;
                const isSelected = option === selected;

                let btnClass = "w-full py-2 rounded-lg text-white transition ";

                if (selected) {
                  if (isCorrect) btnClass += "bg-green-500";
                  else if (isSelected) btnClass += "bg-red-500";
                  else btnClass += "bg-gray-400";
                } else {
                  btnClass += "bg-indigo-500 hover:bg-indigo-600";
                }

                return (
                  <button
                    key={index}
                    onClick={() => handleAnswer(option)}
                    className={btnClass}
                    dangerouslySetInnerHTML={{ __html: option }}
                  />
                );
              })}
            </div>

            {/* Next Button */}
            {selected && (
              <button
                onClick={handleNext}
                className="mt-5 w-full bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg"
              >
                Next Question →
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
