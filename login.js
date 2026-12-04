const loginForm = document.querySelector("#login-form");
const loginMessage = document.querySelector("#login-message");

function destination(user) {
  return user.role === "usuario" ? "index.html" : "admin.html";
}

function showLoginMessage(text) {
  loginMessage.textContent = text;
  loginMessage.hidden = false;
}

const loggedUser = CineRosaAuth.currentUser();
if (loggedUser) {
  location.replace(destination(loggedUser));
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(loginForm);
  const user = CineRosaAuth.login(String(data.get("email")), String(data.get("password")), data.has("remember"));
  if (!user) {
    showLoginMessage("E-mail ou senha incorretos.");
    return;
  }
  location.href = destination(user);
});

document.querySelector("#forgot-link").addEventListener("click", (event) => {
  event.preventDefault();
  showLoginMessage("Versão demonstrativa: consulte as senhas no arquivo LOGINS.md.");
});
