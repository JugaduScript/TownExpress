;(() => {
  const byId = (id) => document.getElementById(id)

  function setYear() {
    document.querySelectorAll("#year").forEach((el) => (el.textContent = new Date().getFullYear()))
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

  const STATUSES = ["Confirmed", "Picked up", "On the way", "Arriving", "Delivered"]

  function render() {
    const ordersTbody = byId("ordersTbody")
    const partnersTbody = byId("partnersTbody")
    const orders = getOrders()
    const partners = getPartners()

    // Orders table
    ordersTbody.innerHTML = ""
    for (const o of orders) {
      const tr = document.createElement("tr")
      const assigned = partners.find((p) => p.id === o.assignedPartnerId)
      tr.innerHTML = `
        <td>${o.id}</td>
        <td>₹${o.price}</td>
        <td>${o.status}</td>
        <td>${assigned ? assigned.name : "-"}</td>
        <td></td>
        <td></td>
      `

      // Assign select
      const assignTd = tr.children[4]
      const sel = document.createElement("select")
      sel.innerHTML =
        `<option value="">Unassigned</option>` +
        partners
          .map((p) => `<option value="${p.id}" ${o.assignedPartnerId === p.id ? "selected" : ""}>${p.name}</option>`)
          .join("")
      sel.addEventListener("change", () => {
        o.assignedPartnerId = sel.value || null
        if (o.assignedPartnerId && o.status === "Confirmed") {
          o.status = "Picked up"
        }
        saveOrders(orders)
        render()
      })
      assignTd.appendChild(sel)

      // Advance button
      const advTd = tr.children[5]
      const btn = document.createElement("button")
      btn.className = "btn btn-outline sm"
      btn.textContent = "Next"
      btn.addEventListener("click", () => {
        const idx = Math.max(0, STATUSES.indexOf(o.status))
        o.status = STATUSES[Math.min(STATUSES.length - 1, idx + 1)]
        saveOrders(orders)
        render()
      })
      advTd.appendChild(btn)

      ordersTbody.appendChild(tr)
    }

    // Partners table
    partnersTbody.innerHTML = ""
    for (const p of partners) {
      const tr = document.createElement("tr")
      tr.innerHTML = `
        <td>${p.name}</td>
        <td>${p.email}</td>
        <td>${p.phone}</td>
        <td>₹${(p.earnings || 0).toLocaleString("en-IN")}</td>
        <td></td>
      `
      const rmTd = tr.children[4]
      const btn = document.createElement("button")
      btn.className = "btn btn-outline sm"
      btn.textContent = "Remove"
      btn.addEventListener("click", () => {
        const list = getPartners().filter((x) => x.id !== p.id)
        savePartners(list)
        // Unassign any orders
        const os = getOrders().map((o) => (o.assignedPartnerId === p.id ? { ...o, assignedPartnerId: null } : o))
        saveOrders(os)
        render()
      })
      rmTd.appendChild(btn)
      partnersTbody.appendChild(tr)
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    setYear()

    const authBox = byId("adminAuth")
    const app = byId("adminApp")
    const passInput = byId("adminPass")

    const authed = sessionStorage.getItem("te_admin_ok") === "1"
    if (authed) {
      authBox.classList.add("hidden")
      app.classList.remove("hidden")
      render()
    }

    byId("btnAdminLogin")?.addEventListener("click", () => {
      const pass = passInput.value
      if (pass === "admin123") {
        sessionStorage.setItem("te_admin_ok", "1")
        authBox.classList.add("hidden")
        app.classList.remove("hidden")
        render()
      } else {
        alert("Incorrect password. Hint: admin123")
      }
    })

    byId("btnRefresh")?.addEventListener("click", render)

    byId("btnSeedPartners")?.addEventListener("click", () => {
      const have = getPartners()
      if (have.length >= 2) return alert("Partners already present.")
      const seed = [
        {
          id: `P-${Date.now()}`,
          name: "Asha Kumar",
          email: "asha@example.com",
          phone: "9990001111",
          password: "1234",
          online: true,
          earnings: 120,
        },
        {
          id: `P-${Date.now() + 1}`,
          name: "Ravi Singh",
          email: "ravi@example.com",
          phone: "9990002222",
          password: "1234",
          online: false,
          earnings: 80,
        },
      ]
      savePartners(seed)
      render()
    })
  })
})()
