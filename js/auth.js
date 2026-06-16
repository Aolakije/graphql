const SIGNIN_URL = "https://zone01normandie.org/api/auth/signin";

//GRAB dom elements
document.addEventListener("DOMContentLoaded", () => {
  const loginbtn = document.getElementById("login-btn");
  const errorMsg = document.getElementById("error-msg");

  //ADD event listener to login button
  loginbtn.addEventListener("click", handleLogin);

  async function handleLogin(event) {
    const identifier = document.getElementById("identifier").value.trim();
    const password = document.getElementById("password").value.trim();

    // Validate input fields
    if (!identifier || !password) {
      showError("Please enter both your username/email and password.");
      return;
    }

    //hide error message
    hideError();
    loginbtn.textContent = "Logging in...";
    loginbtn.disabled = true;

    try {
      const jwt = await signIn(identifier, password);
      localStorage.setItem("jwt", jwt);
      window.location.href = "profile.html";
    } catch (error) {
      showError(error.message);
    } finally {
      loginbtn.textContent = "Login";
      loginbtn.disabled = false;
    }
  }

  async function signIn(identifier, password) {
    // basic auth base64 encoding
    const credentials = btoa(`${identifier}:${password}`);

    const response = await fetch(SIGNIN_URL, {
      method: "POST",
      headers: {
        Authorization: `Basic ${credentials}`,
      },
    });

    if (!response.ok) {
      // 401 wrong creedentials
      if (response.status === 401) {
        throw new Error("Invalid username/email or password try again..");
      }
    }

    const jwt = await response.json();
    return jwt;
  }

  function showError(message) {
    errorMsg.textContent = message;
    errorMsg.classList.remove("hidden");
  }

  function hideError() {
    errorMsg.textContent = " ";
    errorMsg.classList.add("hidden");
  }
});
