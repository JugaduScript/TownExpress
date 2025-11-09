;(() => {
  const $ = (sel) => document.querySelector(sel)
  const byId = (id) => document.getElementById(id)

  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

  function getDeliveryFee(distanceValue) {
    switch (distanceValue) {
      case "0.5-1":
        return 0
      case "1.2-3":
        return 30
      case "5-10":
        return 50
      default:
        return 0
    }
  }

  function loadOrders() {
    try {
      return JSON.parse(localStorage.getItem("te_orders") || "[]")
    } catch {
      return []
    }
  }

  function saveOrders(orders) {
    localStorage.setItem("te_orders", JSON.stringify(orders))
  }

  function formatINR(n) {
    return "₹" + Number(n).toLocaleString("en-IN")
  }

  function createOrderId() {
    return `TEX-${Date.now()}-${randInt(1000, 9999)}`
  }

  function computePriceBreakdown(price, distanceValue) {
    const delivery = getDeliveryFee(distanceValue)

    let extra = 0
    let handling = 0

    if (price > 100) {
      extra = randInt(1, 15)
    } else {
      handling = randInt(35, 60)
      extra = randInt(20, 35)
    }

    const total = price + delivery + extra + handling
    return { delivery, extra, handling, total }
  }

  function setYear() {
    document.querySelectorAll("#year").forEach((el) => (el.textContent = new Date().getFullYear()))
  }

  document.addEventListener("DOMContentLoaded", () => {
    setYear()

    const form = byId("orderForm")
    const summary = byId("summary")
    const btnTrack = byId("btnTrack")

    const sumPrice = byId("sumPrice")
    const sumExtra = byId("sumExtra")
    const sumHandling = byId("sumHandling")
    const sumDelivery = byId("sumDelivery")
    const sumTotal = byId("sumTotal")
    const orderIdLine = byId("orderIdLine")

    form?.addEventListener("submit", (e) => {
      e.preventDefault()

      const category = byId("category").value.trim()
      const rawPrice = Number.parseFloat(byId("price").value)
      const store = byId("store").value.trim()
      const address = byId("address").value.trim()
      const distance = byId("distance").value
      const notes = byId("notes").value.trim()

      if (!category || !rawPrice || rawPrice < 1 || !store || !address || !distance) {
        alert("Please fill all required fields.")
        return
      }

      const breakdown = computePriceBreakdown(rawPrice, distance)

      // Update UI
      sumPrice.textContent = formatINR(rawPrice)
      sumExtra.textContent = formatINR(breakdown.extra)
      sumHandling.textContent = formatINR(breakdown.handling)
      sumDelivery.textContent = formatINR(breakdown.delivery)
      sumTotal.textContent = formatINR(breakdown.total)
      summary.classList.remove("hidden")

      // Persist order
      const orderId = createOrderId()
      const newOrder = {
        id: orderId,
        category,
        price: rawPrice,
        store,
        address,
        distance,
        notes,
        charges: breakdown,
        status: "Confirmed",
        assignedPartnerId: null,
        createdAt: new Date().toISOString(),
      }

      const orders = loadOrders()
      orders.unshift(newOrder)
      saveOrders(orders)

      // set current
      localStorage.setItem("te_current_order_id", orderId)

      orderIdLine.textContent = `Order ID: ${orderId}`
      btnTrack?.classList.remove("hidden")

      btnTrack?.addEventListener(
        "click",
        () => {
          window.location.href = `track.html?orderId=${encodeURIComponent(orderId)}`
        },
        { once: true },
      )
    })
  })
})()
