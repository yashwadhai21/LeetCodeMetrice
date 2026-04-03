document.addEventListener("DOMContentLoaded", () => {
  const searchButton = document.getElementById("search-btn");
  const usernameInput = document.getElementById("user-input");
  const statsContainer = document.querySelector(".stats-container");
  const cardStatsContainer = document.querySelector(".stats-cards");

  function validateUsername(username) {
    if (username.trim() === "") {
      showError("Username should not be empty");
      return false;
    }
    const regex = /^[a-zA-Z0-9_-]{1,15}$/;
    const isMatching = regex.test(username);
    if (!isMatching) {
      showError("Invalid username");
    }
    return isMatching;
  }

  function showError(message) {
    const existingError = document.querySelector(".error-message");
    if (existingError) {
      existingError.remove();
    }

    const errorDiv = document.createElement("div");
    errorDiv.className = "error-message";
    errorDiv.textContent = message;
    statsContainer.appendChild(errorDiv);
  }

  function clearMessages() {
    const errorMsg = document.querySelector(".error-message");
    const successMsg = document.querySelector(".success-message");
    if (errorMsg) errorMsg.remove();
    if (successMsg) successMsg.remove();
  }

  async function fetchUserDetails(username) {
    try {
      searchButton.textContent = "Searching...";
      searchButton.disabled = true;
      clearMessages();

      console.log("Making request for username:", username);

      // Call your backend proxy
      const response = await fetch("http://localhost:3000/leetcode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const parsedData = await response.json();
      console.log("Data from backend:", parsedData);

      if (!parsedData.data || !parsedData.data.matchedUser) {
        throw new Error("User not found or invalid data returned");
      }

      displayUserData(parsedData);
    } catch (error) {
      console.error("Error in fetchUserDetails:", error);
      showError(error.message || "Failed to fetch user data. Please try again.");
    } finally {
      searchButton.textContent = "Search";
      searchButton.disabled = false;
    }
  }

  function updateCombinedProgress(easyData, mediumData, hardData) {
    const { solved: easySolved, total: easyTotal } = easyData;
    const { solved: mediumSolved, total: mediumTotal } = mediumData;
    const { solved: hardSolved, total: hardTotal } = hardData;

    const totalSolved = easySolved + mediumSolved + hardSolved;
    const totalQuestions = easyTotal + mediumTotal + hardTotal;

    const easyPercentage = totalQuestions > 0 ? (easySolved / totalQuestions) * 100 : 0;
    const mediumPercentage = totalQuestions > 0 ? (mediumSolved / totalQuestions) * 100 : 0;
    const hardPercentage = totalQuestions > 0 ? (hardSolved / totalQuestions) * 100 : 0;

    console.log("Progress percentages:", { easyPercentage, mediumPercentage, hardPercentage });

    const combinedCircle = document.querySelector(".combined-progress");
    if (combinedCircle) {
      combinedCircle.style.setProperty("--easy-degree", `${easyPercentage}%`);
      combinedCircle.style.setProperty("--medium-degree", `${mediumPercentage}%`);
      combinedCircle.style.setProperty("--hard-degree", `${hardPercentage}%`);
    }

    const totalSolvedEl = document.getElementById("total-solved");
    const totalQuestionsEl = document.getElementById("total-questions");
    const easyLabelEl = document.getElementById("easy-label");
    const mediumLabelEl = document.getElementById("medium-label");
    const hardLabelEl = document.getElementById("hard-label");

    if (totalSolvedEl) totalSolvedEl.textContent = totalSolved;
    if (totalQuestionsEl) totalQuestionsEl.textContent = totalQuestions;
    if (easyLabelEl) easyLabelEl.textContent = `${easySolved}/${easyTotal}`;
    if (mediumLabelEl) mediumLabelEl.textContent = `${mediumSolved}/${mediumTotal}`;
    if (hardLabelEl) hardLabelEl.textContent = `${hardSolved}/${hardTotal}`;
  }

  function displayUserData(parsedData) {
    try {
      clearMessages();

      console.log("Displaying user data:", parsedData);

      const allQuestionsCount = parsedData.data.allQuestionsCount;
      const submitStats = parsedData.data.matchedUser.submitStats;

      const findByDifficulty = (arr, diff) => {
        const found = arr.find((item) => item.difficulty === diff);
        return found || { count: 0, submissions: 0 };
      };

      const totalEasy = findByDifficulty(allQuestionsCount, "Easy");
      const totalMedium = findByDifficulty(allQuestionsCount, "Medium");
      const totalHard = findByDifficulty(allQuestionsCount, "Hard");

      const solvedEasy = findByDifficulty(submitStats.acSubmissionNum, "Easy");
      const solvedMedium = findByDifficulty(submitStats.acSubmissionNum, "Medium");
      const solvedHard = findByDifficulty(submitStats.acSubmissionNum, "Hard");

      console.log("Extracted data:", {
        totalEasy: totalEasy.count,
        totalMedium: totalMedium.count,
        totalHard: totalHard.count,
        solvedEasy: solvedEasy.count,
        solvedMedium: solvedMedium.count,
        solvedHard: solvedHard.count,
      });

      updateCombinedProgress(
        { solved: solvedEasy.count, total: totalEasy.count },
        { solved: solvedMedium.count, total: totalMedium.count },
        { solved: solvedHard.count, total: totalHard.count },
      );

      // Solved problems data for cards
      const solvedAll = findByDifficulty(submitStats.acSubmissionNum, "All");
      const solvedEasyCard = findByDifficulty(submitStats.acSubmissionNum, "Easy");
      const solvedMediumCard = findByDifficulty(submitStats.acSubmissionNum, "Medium");
      const solvedHardCard = findByDifficulty(submitStats.acSubmissionNum, "Hard");

      const cardsData = [
        { label: "Overall Solved", value: solvedAll.count },
        { label: "Easy Solved", value: solvedEasyCard.count },
        { label: "Medium Solved", value: solvedMediumCard.count },
        { label: "Hard Solved", value: solvedHardCard.count },
      ];

      if (cardStatsContainer) {
        cardStatsContainer.innerHTML = cardsData
          .map(
            (data) =>
              `<div class="card">
                <h4>${data.label}</h4>
                <p>${data.value}</p>
              </div>`,
          )
          .join("");
      }

      const successDiv = document.createElement("div");
      successDiv.className = "success-message";
      successDiv.textContent = `Successfully loaded data for ${usernameInput.value}!`;
      statsContainer.appendChild(successDiv);
    } catch (error) {
      console.error("Error displaying data:", error);
      showError("Error parsing user data. Please check the console for details.");
    }
  }

  // Event listeners
  searchButton.addEventListener("click", () => {
    const username = usernameInput.value.trim();
    console.log("Search clicked for username:", username);
    if (validateUsername(username)) {
      fetchUserDetails(username);
    }
  });

  usernameInput.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
      const username = usernameInput.value.trim();
      console.log("Enter pressed for username:", username);
      if (validateUsername(username)) {
        fetchUserDetails(username);
      }
    }
  });
});