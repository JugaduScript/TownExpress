;(() => {
  const byId = (id) => document.getElementById(id)
  const $ = (sel) => document.querySelector(sel)

  function getPartners() {
    try {
      return JSON.parse(localStorage.getItem("te_partners") || "[]")
    } catch {
      return []
    }
  }
  function savePartners(list) {
    localStorage.setItem("te_partners", JSON.stringify(list))
  }
  function getOrders() {
    try {
      return JSON.parse(localStorage.getItem("te_orders") || "[]")
    } catch {
      return []
    }
  }
  function saveOrders(list) {
    localStorage.setItem("te_orders", JSON.stringify(list))
  }

  function setYear() {
    document.querySelectorAll("#year").forEach((el) => (el.textContent = new Date().getFullYear()))
  }

  function formatINR(n) {
    return "₹" + Number(n).toLocaleString("en-IN")
  }

  let currentPartner = null

  function setSession(partner) {
    currentPartner = partner
    localStorage.setItem("te_partner_session", JSON.stringify({ id: partner.id }))
  }

  function loadSession() {
    try {
      const s = JSON.parse(localStorage.getItem("te_partner_session") || "null")
      if (!s) return null
      const partners = getPartners()
      const p = partners.find((x) => x.id === s.id)
      return p || null
    } catch {
      return null
    }
  }

  function renderApp() {
    const app = byId("partnerApp")
    const pName = byId("pName")
    const pStatus = byId("pStatus")
    const pEarnings = byId("pEarnings")
    const availableEl = byId("availableOrders")
    const myEl = byId("myOrders")

    if (!currentPartner) {
      app.classList.add("hidden")
      return
    }

    app.classList.remove("hidden")
    pName.textContent = currentPartner.name
    pStatus.textContent = currentPartner.online ? "Online" : "Offline"
    pStatus.style.background = currentPartner.online ? "#dcfce7" : "#e2e8f0"
    pStatus.style.color = currentPartner.online ? "#166534" : "#0b6ea8"
    pEarnings.textContent = Number(currentPartner.earnings || 0).toLocaleString("en-IN")

    // Available orders (unassigned and confirmed)
    const orders = getOrders()
    const available = orders.filter((o) => !o.assignedPartnerId && ["Confirmed", "Order placed"].includes(o.status))
    const mine = orders.filter((o) => o.assignedPartnerId === currentPartner.id && o.status !== "Delivered")

    availableEl.innerHTML = available.length ? "" : "<li>No available orders.</li>"
    for (const o of available) {
      const li = document.createElement("li")
      li.innerHTML = `
        <div>
          <strong>${o.category}</strong> • ${formatINR(o.price)}<br/>
          <small>${o.store} → ${o.address}</small>
        </div>
        <button class="btn btn-primary sm">Accept</button>
      `
      li.querySelector("button").addEventListener("click", () => {
        o.assignedPartnerId = currentPartner.id
        o.status = "Picked up"
        saveOrders(orders)
        renderApp()
      })
      availableEl.appendChild(li)
    }

    myEl.innerHTML = mine.length ? "" : "<li>No active orders.</li>"
    for (const o of mine) {
      const li = document.createElement("li")
      li.innerHTML = `
        <div>
          <strong>${o.category}</strong> • ${o.status}<br/>
          <small>${o.store} → ${o.address}</small>
        </div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-outline sm" data-action="progress">Next</button>
          <button class="btn btn-accent sm" data-action="delivered">Mark Delivered</button>
        </div>
      `

      li.querySelector('[data-action="progress"]').addEventListener("click", () => {
        const orderStatuses = ["Confirmed", "Picked up", "On the way", "Arriving", "Delivered"]
        const idx = Math.max(0, orderStatuses.indexOf(o.status))
        o.status = orderStatuses[Math.min(orderStatuses.length - 1, idx + 1)]
        saveOrders(orders)
        renderApp()
      })

      li.querySelector('[data-action="delivered"]').addEventListener("click", () => {
        if (o.status !== "Delivered") {
          o.status = "Delivered"
          // Simple earnings: distance-based
          const pay = o.distance === "1.2-3" ? 40 : o.distance === "5-10" ? 60 : 30
          const partners = getPartners()
          const i = partners.findIndex((p) => p.id === currentPartner.id)
          if (i >= 0) {
            partners[i].earnings = (partners[i].earnings || 0) + pay
            savePartners(partners)
            currentPartner = partners[i]
            setSession(currentPartner)
          }
          const all = getOrders()
          const oi = all.findIndex((x) => x.id === o.id)
          if (oi >= 0) {
            all[oi] = o
            saveOrders(all)
          }
        }
        renderApp()
      })

      myEl.appendChild(li)
    }
  }

  function switchTab(name) {
    document.querySelectorAll(".te-tab").forEach((btn) => btn.classList.toggle("is-active", btn.dataset.tab === name))
    document.querySelectorAll(".te-form[data-panel]").forEach((panel) => {
      panel.classList.toggle("hidden", panel.dataset.panel !== name)
    })
  }

  document.addEventListener("DOMContentLoaded", () => {
    setYear()

    // Tabs
    document.querySelectorAll(".te-tab").forEach((tab) => {
      tab.addEventListener("click", () => switchTab(tab.dataset.tab))
    })

    // Signup
    byId("signupForm")?.addEventListener("submit", (e) => {
      e.preventDefault()
      const name = byId("name").value.trim()
      const email = byId("email").value.trim().toLowerCase()
      const phone = byId("phone").value.trim()
      const password = byId("password").value

      if (!name || !email || !phone || !password) {
        alert("Please fill all fields.")
        return
      }

      const partners = getPartners()
      if (partners.some((p) => p.email === email)) {
        alert("Email already registered.")
        return
      }

      const partner = {
        id: `P-${Date.now()}`,
        name,
        email,
        phone,
        password,
        online: false,
        earnings: 0,
      }
      partners.push(partner)
      savePartners(partners)
      setSession(partner)

      document.querySelector(".te-tabs")?.classList.add("hidden")
      renderApp()
    })

    // Login
    byId("loginForm")?.addEventListener("submit", (e) => {
      e.preventDefault()
      const email = byId("loginEmail").value.trim().toLowerCase()
      const password = byId("loginPassword").value
      const partners = getPartners()
      const partner = partners.find((p) => p.email === email && p.password === password)
      if (!partner) {
        alert("Invalid credentials.")
        return
      }
      setSession(partner)
      document.querySelector(".te-tabs")?.classList.add("hidden")
      renderApp()
    })

    // Try existing session
    const sess = loadSession()
    if (sess) {
      currentPartner = sess
      document.querySelector(".te-tabs")?.classList.add("hidden")
      renderApp()
    }

    // Controls
    byId("btnToggleOnline")?.addEventListener("click", () => {
      if (!currentPartner) return
      const partners = getPartners()
      const i = partners.findIndex((p) => p.id === currentPartner.id)
      if (i >= 0) {
        partners[i].online = !partners[i].online
        savePartners(partners)
        currentPartner = partners[i]
        renderApp()
      }
    })

    byId("btnLogout")?.addEventListener("click", () => {
      localStorage.removeItem("te_partner_session")
      currentPartner = null
      document.querySelector(".te-tabs")?.classList.remove("hidden")
      byId("partnerApp").classList.add("hidden")
    })
  })
})()
