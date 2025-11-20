document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const startScreen = document.getElementById('start-screen');
    const quizScreen = document.getElementById('quiz-screen');
    const resultScreen = document.getElementById('result-screen');
    
    const startBtn = document.getElementById('start-btn');
    const nextBtn = document.getElementById('next-btn');
    const restartBtn = document.getElementById('restart-btn');
    const retryWrongBtn = document.getElementById('retry-wrong-btn');
    
    const questionText = document.getElementById('question-text');
    const optionsContainer = document.getElementById('options-container');
    const currentScoreEl = document.getElementById('current-score');
    const questionCounterEl = document.getElementById('question-counter');
    const progressBar = document.getElementById('progress-bar');
    
    const finalScoreEl = document.getElementById('final-score');
    const feedbackText = document.getElementById('feedback-text');

    // State
    let allQuestions = [];
    let currentQuestions = [];
    let wrongQuestions = []; // Store wrong answers
    let currentQuestionIndex = 0;
    let score = 0;
    
    // Fetch Questions
    async function loadQuestions() {
        try {
            const response = await fetch('questions.json');
            allQuestions = await response.json();
            startBtn.disabled = false;
            startBtn.textContent = `Start Quiz (${allQuestions.length} Questions)`;
        } catch (error) {
            console.error('Error loading questions:', error);
            
            if (window.location.protocol === 'file:') {
                startBtn.textContent = "Error: Opened as File";
                alert("Error: You cannot run this app by opening the file directly. You MUST run the local server and use http://localhost:3000");
                feedbackText.textContent = "Please open http://localhost:3000 in your browser.";
                feedbackText.style.color = "#ef4444";
                showScreen(resultScreen); 
            } else {
                startBtn.textContent = "Error Loading Questions";
                alert("Failed to load questions. Check console for details.");
            }
        }
    }

    // Start Game (All Questions)
    function startGame() {
        if (allQuestions.length === 0) return;
        
        // Select ALL questions and shuffle them
        currentQuestions = allQuestions.sort(() => 0.5 - Math.random());
        startQuizSession();
    }

    // Start Game (Wrong Questions Only)
    function startWrongQuestionsGame() {
        if (wrongQuestions.length === 0) return;
        
        currentQuestions = [...wrongQuestions].sort(() => 0.5 - Math.random());
        startQuizSession();
    }

    function startQuizSession() {
        currentQuestionIndex = 0;
        score = 0;
        wrongQuestions = []; // Reset wrong questions for the new session
        
        updateUI();
        showScreen(quizScreen);
        loadQuestion();
    }

    // Load Single Question
    function loadQuestion() {
        const question = currentQuestions[currentQuestionIndex];
        
        // Animate out
        questionText.style.opacity = 0;
        optionsContainer.style.opacity = 0;
        
        setTimeout(() => {
            questionText.textContent = question.question;
            optionsContainer.innerHTML = '';
            
            question.options.forEach((option, index) => {
                const letter = String.fromCharCode(65 + index); // A, B, C, D
                const btn = document.createElement('div');
                btn.classList.add('option-btn');
                btn.innerHTML = `<span class="letter">${letter}</span> ${option}`;
                btn.dataset.letter = letter;
                btn.addEventListener('click', () => selectAnswer(letter, question.answer));
                optionsContainer.appendChild(btn);
            });

            // Animate in
            questionText.style.opacity = 1;
            optionsContainer.style.opacity = 1;
            
            updateProgress();
            nextBtn.disabled = true;
        }, 300);
    }

    // Handle Answer Selection
    function selectAnswer(selectedLetter, correctLetter) {
        const options = document.querySelectorAll('.option-btn');
        
        // Prevent multiple selections
        if (document.querySelector('.option-btn.correct') || document.querySelector('.option-btn.wrong')) return;

        let isCorrect = false;

        options.forEach(btn => {
            btn.classList.add('disabled'); // Disable hover effects
            if (btn.dataset.letter === correctLetter) {
                btn.classList.add('correct');
            }
            if (btn.dataset.letter === selectedLetter && selectedLetter !== correctLetter) {
                btn.classList.add('wrong');
            }
        });

        if (selectedLetter === correctLetter) {
            score++;
            isCorrect = true;
        } else {
            // Add to wrong questions if not already there (though logic resets it per session)
            wrongQuestions.push(currentQuestions[currentQuestionIndex]);
        }
        
        updateUI();
        nextBtn.disabled = false;
    }

    // Next Question
    function nextQuestion() {
        currentQuestionIndex++;
        if (currentQuestionIndex < currentQuestions.length) {
            loadQuestion();
        } else {
            endGame();
        }
    }

    // End Game
    function endGame() {
        finalScoreEl.textContent = score;
        document.querySelector('.score-circle .total').textContent = `/ ${currentQuestions.length}`;
        
        const percentage = (score / currentQuestions.length) * 100;
        if (percentage >= 80) {
            feedbackText.textContent = "Outstanding! You're a master!";
            feedbackText.style.color = "#4ade80";
        } else if (percentage >= 50) {
            feedbackText.textContent = "Good job! Keep practicing.";
            feedbackText.style.color = "#fbbf24";
        } else {
            feedbackText.textContent = "Better luck next time!";
            feedbackText.style.color = "#f87171";
        }

        // Show/Hide Retry Wrong Button
        if (wrongQuestions.length > 0) {
            retryWrongBtn.style.display = 'block';
            retryWrongBtn.textContent = `Retry Wrong Questions (${wrongQuestions.length})`;
        } else {
            retryWrongBtn.style.display = 'none';
        }

        showScreen(resultScreen);
    }

    // UI Helpers
    function updateUI() {
        currentScoreEl.textContent = score;
        questionCounterEl.textContent = `${currentQuestionIndex + 1} / ${currentQuestions.length}`;
    }

    function updateProgress() {
        const progress = ((currentQuestionIndex + 1) / currentQuestions.length) * 100;
        progressBar.style.width = `${progress}%`;
    }

    function showScreen(screen) {
        [startScreen, quizScreen, resultScreen].forEach(s => {
            s.classList.remove('active');
            s.style.display = 'none';
        });
        screen.style.display = 'block';
        setTimeout(() => screen.classList.add('active'), 10);
    }

    // Event Listeners
    startBtn.addEventListener('click', startGame);
    nextBtn.addEventListener('click', nextQuestion);
    restartBtn.addEventListener('click', startGame);
    retryWrongBtn.addEventListener('click', startWrongQuestionsGame);

    // Initial Load
    startBtn.textContent = "Loading...";
    startBtn.disabled = true;
    loadQuestions();
});
