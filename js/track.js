;(() => {
  const qs = (k) => new URLSearchParams(window.location.search).get(k)
  const byId = (id) => document.getElementById(id)

  const STATUSES = ["Confirmed", "Picked up", "On the way", "Arriving", "Delivered"]

  function getOrders() {
    try {
      return JSON.parse(localStorage.getItem("te_orders") || "[]")
    } catch {
      return []
    }
  }
  function saveOrders(orders) {
    localStorage.setItem("te_orders", JSON.stringify(orders))
  }

  function setYear() {
    document.querySelectorAll("#year").forEach((el) => (el.textContent = new Date().getFullYear()))
  }

  function formatINR(n) {
    return "₹" + Number(n).toLocaleString("en-IN")
  }

  function findOrder(id) {
    return getOrders().find((o) => o.id === id) || null
  }

  let timer = null
  let progress = 0

  function setProgress(px) {
    const bar = byId("progressBar")
    if (bar) bar.style.width = Math.min(100, Math.max(0, px)) + "%"
    const courier = byId("courier")
    if (courier) courier.style.left = `calc(${Math.min(100, Math.max(0, px))}% - 14px)`
  }

  function setStatus(order, idx) {
    const badge = byId("statusBadge")
    const status = STATUSES[Math.min(idx, STATUSES.length - 1)]
    badge.textContent = status

    // Persist status to order
    const orders = getOrders()
    const i = orders.findIndex((o) => o.id === order.id)
    if (i >= 0) {
      orders[i].status = status
      saveOrders(orders)
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    setYear()

    const trackArea = byId("trackArea")
    const trackTitle = byId("trackTitle")
    const trackMeta = byId("trackMeta")
    const btnLoad = byId("btnLoad")
    const btnUseRecent = byId("btnUseRecent")
    const trackIdInput = byId("trackId")
    const btnStart = byId("btnStart")
    const btnReset = byId("btnReset")

    function loadUI(orderId) {
      const order = findOrder(orderId)
      if (!order) {
        alert("Order not found.")
        return
      }
      trackArea.classList.remove("hidden")
      trackTitle.textContent = `Order: ${order.id}`
      trackMeta.textContent = `${order.category} • ${formatINR(order.price)} • ${order.address}`
      setProgress(0)
      setStatus(order, 0)
    }

    // Auto-load from query or recent
    const q = qs("orderId") || localStorage.getItem("te_current_order_id")
    if (q) {
      trackIdInput.value = q
      loadUI(q)
    }

    btnLoad?.addEventListener("click", () => {
      const id = trackIdInput.value.trim()
      if (!id) return
      loadUI(id)
    })

    btnUseRecent?.addEventListener("click", () => {
      const id = localStorage.getItem("te_current_order_id")
      if (!id) {
        alert("No recent order found.")
        return
      }
      trackIdInput.value = id
      loadUI(id)
    })

    btnStart?.addEventListener("click", () => {
      const id = trackIdInput.value.trim()
      const order = findOrder(id)
      if (!order) return alert("Load a valid order first.")

      if (timer) clearInterval(timer)
      progress = 0
      let step = 0
      setStatus(order, step)
      setProgress(progress)

      timer = setInterval(() => {
        progress += 5 // smooth bar
        setProgress(progress)
        // Update step thresholds
        if (progress >= 5 && step === 0) {
          step = 1
          setStatus(order, step)
        }
        if (progress >= 40 && step === 1) {
          step = 2
          setStatus(order, step)
        }
        if (progress >= 70 && step === 2) {
          step = 3
          setStatus(order, step)
        }
        if (progress >= 96 && step === 3) {
          step = 4
          setStatus(order, step)
        }

        if (progress >= 100) {
          clearInterval(timer)
          timer = null
        }
      }, 350)
    })

    btnReset?.addEventListener("click", () => {
      if (timer) clearInterval(timer)
      timer = null
      setProgress(0)
      const id = trackIdInput.value.trim()
      const order = findOrder(id)
      if (order) setStatus(order, 0)
    })
  })
})()
