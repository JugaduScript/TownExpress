;(() => {
  const byId = (id) => document.getElementById(id)
  const setYear = () => {
    document.querySelectorAll("#year").forEach((el) => (el.textContent = new Date().getFullYear()))
  }

  document.addEventListener("DOMContentLoaded", () => {
    setYear()

    const btnOrderNow = byId("btnOrderNow")
    const btnBecomePartner = byId("btnBecomePartner")

    if (btnOrderNow)
      btnOrderNow.addEventListener("click", () => {
        window.location.href = "order.html"
      })

    if (btnBecomePartner)
      btnBecomePartner.addEventListener("click", () => {
        window.location.href = "partner.html"
      })
  })
})()
