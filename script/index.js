const createElements = (arr) => arr.map(el => `<span class="btn">${el}</span>`).join("");

function pronounceWord(word) {
    if (!word) return;
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = "en-EN";
    window.speechSynthesis.speak(utterance);
}

function manageSpinner(status) {
    const spinner = document.getElementById("spinner");
    const wordContainer = document.getElementById("word-container");
    if (!spinner || !wordContainer) return;
    spinner.classList.toggle("hidden", !status);
    wordContainer.classList.toggle("hidden", status);
}

function loadLessons() {
    manageSpinner(true);
    fetch("https://openapi.programming-hero.com/api/levels/all")
        .then(res => res.json())
        .then(json => displayLessons(json.data))
        .catch(err => console.error(err));
}

function removeActive() {
    document.querySelectorAll(".lesson-btn").forEach(btn => {
        btn.classList.remove("btn-primary");
        btn.classList.add("btn-outline");
    });
}

function loadLevelWord(id) {
    if (!id) return;
    manageSpinner(true);
    fetch(`https://openapi.programming-hero.com/api/level/${id}`)
        .then(res => res.json())
        .then(data => {
            removeActive();
            const btn = document.getElementById(`lesson-btn-${id}`);
            if (btn) {
                btn.classList.add("btn-primary");
                btn.classList.remove("btn-outline");
            }
            displayLevelWord(data.data);
        })
        .catch(err => console.error(err));
}

async function loadWordDetail(id) {
    try {
        const res = await fetch(`https://openapi.programming-hero.com/api/word/${id}`);
        const data = await res.json();
        displayWordDetails(data.data);
    } catch (err) {
        console.error(err);
    }
}

function displayWordDetails(word) {
    if (!word) return;
    const detailsBox = document.getElementById("details-container");
    if (!detailsBox) return;
    detailsBox.innerHTML = `
        <div>
            <h2 class="text-2xl font-bold">${word.word} (<i class="fa-solid fa-microphone-lines"></i>: ${word.pronunciation})</h2>
        </div>
        <div>
            <h2 class="font-bold">Meaning</h2>
            <p>${word.meaning}</p>
        </div>
        <div>
            <h2 class="font-bold">Example</h2>
            <p>${word.sentence}</p>
        </div>
        <div>
            <h2 class="font-bold">Synonyms</h2>
            <div>${createElements(word.synonyms)}</div>
        </div>
    `;
    document.getElementById("word_modal").showModal();
}

function displayLevelWord(words) {
    const container = document.getElementById("word-container");
    if (!container) return;
    container.innerHTML = "";
    if (!words || words.length === 0) {
        container.innerHTML = `
            <div class="text-center col-span-full rounded py-10 space-y-6 font-bangla">
                <img class="mx-auto" src="./assets/alert-error.png" alt="No words" />
                <p class="text-xl font-medium text-gray-300">এই Lesson এ এখনো কোন Vocabulary যুক্ত করা হয়নি।</p>
                <h2 class="font-bold text-4xl">নেক্সট Lesson এ যান</h2>
            </div>
        `;
        manageSpinner(false);
        return;
    }
    words.forEach(word => {
        const card = document.createElement("div");
        card.innerHTML = `
            <div class="bg-white rounded-xl shadow-sm text-center py-10 px-5 space-y-4">
                <h2 class="font-bold text-2xl">${word.word || "শব্দ পাওয়া যায়নি"}</h2>
                <p class="font-semibold">Meaning / Pronunciation</p>
                <div class="text-2xl font-medium font-bangla">"${word.meaning || "অর্থ পাওয়া যায়নি"} / ${word.pronunciation || "Pronunciation পাওয়া যায়নি"}"</div>
                <div class="flex justify-between items-center">
                    <button onclick="loadWordDetail(${word.id})" class="btn bg-[#1a91ff0f] hover:bg-[#1A91FF]" aria-label="info"><i class="fa-solid fa-circle-info"></i></button>
                    <button onclick="pronounceWord('${word.word}')" class="btn bg-[#1A91FF10] hover:bg-[#1A91FF]" aria-label="volume"><i class="fa-solid fa-volume-high"></i></button>
                </div>
            </div>
        `;
        container.append(card);
    });
    manageSpinner(false);
}

function displayLessons(lessons) {
    const container = document.getElementById("level-container");
    if (!container || !lessons) return;
    container.innerHTML = "";
    lessons.forEach(lesson => {
        const btnDiv = document.createElement("div");
        btnDiv.innerHTML = `
            <button id="lesson-btn-${lesson.level_no}" onclick="loadLevelWord(${lesson.level_no})" class="btn btn-outline lesson-btn">
                <i class="fa-solid fa-book-open"></i> Lesson - ${lesson.level_no}
            </button>
        `;
        container.append(btnDiv);
    });
    manageSpinner(false);
}

const inputSearch = document.getElementById("input-search");
const btnSearch = document.getElementById("btn-search");

function searchVocabulary() {
    if (!inputSearch) return;
    const searchValue = inputSearch.value.trim().toLowerCase();
    manageSpinner(true);
    removeActive();
    fetch("https://openapi.programming-hero.com/api/words/all")
        .then(res => res.json())
        .then(data => {
            const filtered = data.data.filter(word => word.word.toLowerCase().includes(searchValue));
            displayLevelWord(filtered);
        })
        .catch(err => console.error(err));
}

btnSearch.addEventListener("click", searchVocabulary);
inputSearch.addEventListener("keypress", e => { if (e.key === "Enter") searchVocabulary(); });

const faqSearchInput = document.getElementById("faq-search");
const faqSearchBtn = document.getElementById("btn-faq-search");
const faqContainer = document.querySelector("#faq-container");

if (faqSearchInput && faqSearchBtn && faqContainer) {
    const faqItems = Array.from(faqContainer.querySelectorAll(".collapse"));

    function filterFAQs() {
        const term = faqSearchInput.value.trim().toLowerCase();
        faqItems.forEach(item => {
            const title = item.querySelector(".collapse-title").textContent.toLowerCase() || "";
            const content = item.querySelector(".collapse-content").textContent.toLowerCase() || "";
            item.classList.toggle("hidden", !(title.includes(term) || content.includes(term)));
        });
    }
    faqSearchBtn.addEventListener("click", filterFAQs);
    faqSearchInput.addEventListener("keypress", e => { if (e.key === "Enter") filterFAQs(); });
    faqSearchInput.addEventListener("input", filterFAQs);
}

loadLessons();