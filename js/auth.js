;(() => {
  const USERS_KEY = "te_users"
  const SESSION_KEY = "te_current_user"
  const REDIRECT_AFTER_AUTH = "index.html"

  const readUsers = () => {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY) || "[]")
    } catch {
      return []
    }
  }
  const saveUsers = (users) => localStorage.setItem(USERS_KEY, JSON.stringify(users))
  const setSession = (user) =>
    localStorage.setItem(SESSION_KEY, JSON.stringify({ id: user.id, name: user.name, email: user.email }))
  const hash = (s) => {
    try {
      return btoa(unescape(encodeURIComponent(s)))
    } catch {
      return s
    }
  } // demo-only

  function register(name, email, password, confirm) {
    if (!name || name.trim().length < 2) return "Please enter your full name."
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) return "Please enter a valid email address."
    if (!password || password.length < 6) return "Password must be at least 6 characters."
    if (password !== confirm) return "Passwords do not match."
    const users = readUsers()
    const emailKey = email.toLowerCase()
    if (users.some((u) => u.email.toLowerCase() === emailKey)) return "An account with this email already exists."
    const user = {
      id: Date.now(),
      name: name.trim(),
      email: emailKey,
      password: hash(password),
      createdAt: new Date().toISOString(),
    }
    users.push(user)
    saveUsers(users)
    setSession(user)
    return null
  }

  function login(email, password) {
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) return "Please enter a valid email address."
    if (!password || password.length < 6) return "Password must be at least 6 characters."
    const users = readUsers()
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.password === hash(password))
    if (!user) return "Invalid email or password."
    setSession(user)
    return null
  }

  function on(el, type, handler) {
    if (el) el.addEventListener(type, handler)
  }

  document.addEventListener("DOMContentLoaded", () => {
    const lf = document.getElementById("loginForm")
    const lerr = document.getElementById("loginError")
    on(lf, "submit", (e) => {
      e.preventDefault()
      const f = e.currentTarget
      const err = login(f.email.value.trim(), f.password.value)
      if (err) {
        lerr.textContent = err
        return
      }
      lerr.textContent = ""
      window.location.href = REDIRECT_AFTER_AUTH
    })

    const rf = document.getElementById("registerForm")
    const rerr = document.getElementById("registerError")
    on(rf, "submit", (e) => {
      e.preventDefault()
      const f = e.currentTarget
      const err = register(f.name.value.trim(), f.email.value.trim(), f.password.value, f.confirm.value)
      if (err) {
        rerr.textContent = err
        return
      }
      rerr.textContent = ""
      window.location.href = REDIRECT_AFTER_AUTH
    })
  })
})()
