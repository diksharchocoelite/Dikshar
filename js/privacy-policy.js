document.addEventListener("DOMContentLoaded", () => {
    const nav = document.getElementById("policyNav"),
        btn = document.getElementById("backToTop"),
        links = [...document.querySelectorAll(".policy-toc a")],
        sections = links.map(a => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    document.getElementById("currentYear").textContent = new Date().getFullYear();
    const update = () => {
        const y = window.scrollY;
        nav.classList.toggle("is-scrolled", y > 20);
        btn.classList.toggle("visible", y > 500);
        let current = sections[0];
        sections.forEach(s => {
            if (s.getBoundingClientRect().top <= 145) current = s
        });
        links.forEach(a => a.classList.toggle("active", current && a.getAttribute("href") === `#${current.id}`))
    };
    window.addEventListener("scroll", update, {
        passive: true
    });
    update();
    btn.addEventListener("click", () => window.scrollTo({
        top: 0,
        behavior: "smooth"
    }));
    document.querySelectorAll("#policyMenu .nav-link").forEach(a => a.addEventListener("click", () => {
        const menu = document.getElementById("policyMenu"),
            c = bootstrap.Collapse.getInstance(menu);
        if (c) c.hide()
    }))
});