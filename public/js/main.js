document.documentElement.classList.add('js-loaded');

const reveals = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
reveals.forEach(el => observer.observe(el));

document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
});

const form = document.getElementById('lead-form');
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('submit-btn');
    const result = document.getElementById('form-result');

    const name = document.getElementById('lead-name').value.trim();
    const email = document.getElementById('lead-email').value.trim();
    const firmName = document.getElementById('lead-firm').value.trim();
    const industry = document.getElementById('lead-industry').value;

    if (!name || !email || !firmName) {
      result.textContent = 'Please fill in all fields.';
      result.className = 'mt-4 p-4 font-mono-label text-[10px] uppercase tracking-widest text-center text-red-400';
      return;
    }

    btn.textContent = 'Sending...';
    btn.disabled = true;

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, firmName, industry })
      });

      if (res.ok) {
        form.reset();
        btn.textContent = 'Application Received \u2726';
        btn.className = btn.className.replace('bg-amber', 'bg-forest');
        result.textContent = "You're on the list. We'll be in touch within 48 hours.";
        result.className = 'mt-4 p-4 font-mono-label text-[10px] uppercase tracking-widest text-center text-moonlit/70';
      } else {
        throw new Error('Server error');
      }
    } catch (err) {
      btn.textContent = 'Request Access \u2726';
      btn.disabled = false;
      result.textContent = 'Something went wrong. Email us directly: hello@werewood.com';
      result.className = 'mt-4 p-4 font-mono-label text-[10px] uppercase tracking-widest text-center text-red-400';
    }
  });
}
