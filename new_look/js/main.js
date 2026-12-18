(function () {
  'use strict'
  function init() {
    const page = location.pathname.replace(/\/$/, '/index.html')
    document.querySelectorAll('.desktop-nav a').forEach(function (link) {
      const href = link.getAttribute('href')
      if (href && page === new URL(href, location.href).pathname.replace(/\/$/, '/index.html')) {
        link.classList.add('active')
        link.setAttribute('aria-current', 'page')
      }
    })
    const trigger = document.querySelector('.hamburger-btn')
    const overlay = document.querySelector('.offcanvas')
    const panel = document.querySelector('.offcanvas-panel')
    const closeButton = document.querySelector('.offcanvas-close')
    let previousFocus
    let inertSiblings = []
    function closeMenu(restoreFocus) {
      overlay.classList.remove('is-open')
      overlay.setAttribute('aria-hidden', 'true')
      overlay.inert = true
      trigger.classList.remove('is-open')
      trigger.setAttribute('aria-expanded', 'false')
      trigger.setAttribute('aria-label', 'Open menu')
      document.body.classList.remove('menu-open')
      inertSiblings.forEach(function (entry) { entry.element.inert = entry.wasInert })
      inertSiblings = []
      if (restoreFocus && previousFocus && previousFocus.isConnected) previousFocus.focus()
    }
    function openMenu() {
      previousFocus = document.activeElement
      overlay.inert = false
      overlay.setAttribute('aria-hidden', 'false')
      overlay.classList.add('is-open')
      trigger.classList.add('is-open')
      trigger.setAttribute('aria-expanded', 'true')
      trigger.setAttribute('aria-label', 'Close menu')
      document.body.classList.add('menu-open')
      inertSiblings = Array.from(document.body.children).filter(function (element) {
        return element !== overlay && element.tagName !== 'SCRIPT'
      }).map(function (element) {
        const entry = { element: element, wasInert: element.inert }
        element.inert = true
        return entry
      })
      requestAnimationFrame(function () {
        if (overlay.classList.contains('is-open')) (closeButton || panel).focus()
      })
    }
    if (trigger && overlay && panel) {
      trigger.addEventListener('click', function () {
        if (overlay.classList.contains('is-open')) closeMenu(true)
        else openMenu()
      })
      if (closeButton) closeButton.addEventListener('click', function () { closeMenu(true) })
      overlay.addEventListener('click', function (event) { if (event.target === overlay) closeMenu(true) })
      overlay.querySelectorAll('a').forEach(function (link) { link.addEventListener('click', function () { closeMenu(false) }) })
      document.addEventListener('keydown', function (event) {
        if (!overlay.classList.contains('is-open')) return
        if (event.key === 'Escape') { event.preventDefault(); closeMenu(true) }
        if (event.key === 'Tab') {
          const controls = Array.from(panel.querySelectorAll('a[href], button:not([disabled]), [tabindex="0"]'))
          const first = controls[0]
          const last = controls[controls.length - 1]
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
        }
      })
      window.matchMedia('(min-width: 1200px)').addEventListener('change', function (event) {
        if (event.matches && overlay.classList.contains('is-open')) closeMenu(false)
      })
    }
    const paypalButton = document.getElementById('donate-paypal')
    if (paypalButton) {
      document.addEventListener('click', function (event) {
        if (location.hash !== '#donate-paypal' || event.defaultPrevented || event.button !== 0 ||
            event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        if (!event.target.closest('a[href="#donate-paypal"], a[href="donate.html#donate-paypal"]')) return

        event.preventDefault()
        paypalButton.focus({ preventScroll: true })
        paypalButton.scrollIntoView({ block: 'start' })

        // Apply the reset before restoring the CSS pulse for the unchanged fragment.
        paypalButton.style.animation = 'none'
        void paypalButton.offsetWidth
        paypalButton.style.removeProperty('animation')
      })
    }
    const backToTop = document.querySelector('.back-to-top')
    if (backToTop) {
      function toggle() { backToTop.classList.toggle('is-visible', window.scrollY > 300) }
      window.addEventListener('scroll', toggle, { passive: true })
      toggle()
      backToTop.addEventListener('click', function () {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' })
      })
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init)
  else init()
})()
