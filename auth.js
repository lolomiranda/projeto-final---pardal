// Login demonstrativo: roda só no navegador e NÃO protege dados reais.
(() => {
  const SESSION_KEY = "cineRosa.session.v1";
  const users = [
    { email: "admin@cinerosa.com", password: "Admin@123", name: "Ana Administradora", role: "admin" },
    { email: "diretor@cinerosa.com", password: "Diretor@123", name: "Diego Diretor", role: "diretor" },
    { email: "usuario@cinerosa.com", password: "Usuario@123", name: "Úrsula Usuária", role: "usuario" }
  ];
  const roles = {
    admin: { label: "Administrador", permissions: ["painel", "usuarios", "configuracoes", "comprar"] },
    diretor: { label: "Diretor", permissions: ["painel", "comprar"] },
    usuario: { label: "Usuário", permissions: ["comprar"] }
  };

  function publicData(user) {
    return { email: user.email, name: user.name, role: user.role, roleLabel: roles[user.role].label };
  }

  function currentUser() {
    const email = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    const user = users.find((item) => item.email === email);
    return user ? publicData(user) : null;
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
  }

  function login(email, password, remember) {
    const normalized = email.trim().toLowerCase();
    const user = users.find((item) => item.email === normalized && item.password === password);
    if (!user) {
      return null;
    }
    logout();
    (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, user.email);
    return publicData(user);
  }

  function can(permission) {
    const user = currentUser();
    return user !== null && roles[user.role].permissions.includes(permission);
  }

  window.CineRosaAuth = Object.freeze({
    login,
    logout,
    currentUser,
    can,
    listUsers: () => users.map(publicData)
  });
})();
