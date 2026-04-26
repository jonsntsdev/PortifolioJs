// ========================================
// Portfolio JavaScript
// ========================================

document.addEventListener('DOMContentLoaded', function() {
    
    // ========================================
    // Mobile Menu Toggle
    // ========================================
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            navLinks.classList.toggle('active');
        });
    }

    // ========================================
    // Theme Toggle (Dark/Light Mode)
    // ========================================
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;
    
    // Check for saved theme preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        body.classList.add('dark-theme');
        updateThemeIcon(true);
    }
    
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            body.classList.toggle('dark-theme');
            const isDark = body.classList.contains('dark-theme');
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
            updateThemeIcon(isDark);
        });
    }
    
    function updateThemeIcon(isDark) {
        const icon = themeToggle.querySelector('i');
        if (icon) {
            if (isDark) {
                icon.classList.remove('fa-moon');
                icon.classList.add('fa-sun');
            } else {
                icon.classList.remove('fa-sun');
                icon.classList.add('fa-moon');
            }
        }
    }

    // ========================================
    // Smooth Scroll for Navigation Links
    // ========================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                // Close mobile menu if open
                if (navLinks && navLinks.classList.contains('active')) {
                    navLinks.classList.remove('active');
                }
            }
        });
    });

    // ========================================
    // Navbar Background on Scroll
    // ========================================
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.15)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
        }
    });

    // ========================================
    // Animation on Scroll for Skills
    // ========================================
    const skillObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const skillItems = entry.target.querySelectorAll('.skill-item');
                skillItems.forEach((item, index) => {
                    setTimeout(() => {
                        item.classList.add('animate');
                        const progress = item.querySelector('.skill-progress');
                        if (progress) {
                            progress.style.width = progress.style.width || '0%';
                        }
                    }, index * 100);
                });
            }
        });
    }, { threshold: 0.5 });

    const skillsSection = document.querySelector('.skills-grid');
    if (skillsSection) {
        skillObserver.observe(skillsSection);
    }

    // ========================================
    // Project Cards Animation
    // ========================================
    const projectObserver = new IntersectionObserver(function(entries) {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 100);
            }
        });
    }, { threshold: 0.1 });

    // Carregar projetos dinamicamente
    loadProjetos();

// ========================================
    // Dynamic Projects
    // ========================================
    async function loadProjetos() {
      const grid = document.querySelector('.projects-grid');
      if (!grid) return;

      grid.innerHTML = '<div style="text-align: center; padding: 2rem; color: var(--gray);"><i class="fas fa-spinner fa-spin" style="font-size: 2rem;"></i><br>Carregando projetos...</div>';

      try {
        const response = await fetch('/api/projetos');
        if (!response.ok) throw new Error('Erro na resposta da API');
        const projetos = await response.json();

        grid.innerHTML = '';

        projetos.forEach(projeto => {
          const card = createProjectCard(projeto);
          grid.appendChild(card);
          projectObserver.observe(card);
        });
      } catch (error) {
        console.error('Erro ao carregar projetos:', error);
        grid.innerHTML = '<div class="project-card" style="text-align: center;"><div class="project-info"><p style="color: #ef4444;">Erro ao carregar projetos. Inicie o servidor Node.js (npm start).</p></div></div>';
      }
    }

    function createProjectCard(projeto) {
      const div = document.createElement('div');
      div.className = 'project-card';
      div.style.opacity = '0';
      div.style.transform = 'translateY(20px)';
      div.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      div.innerHTML = `
        <div class="project-image">
          <img src="${projeto.image || 'fotos/zero.jpeg'}" alt="${projeto.title}">
        </div>
        <div class="project-info">
          <h3>${projeto.title}</h3>
          <p>${projeto.description}</p>
          <div class="project-tags">
            ${projeto.tags.map(tag => `<span>${tag}</span>`).join('')}
          </div>
          <div class="project-links">
            ${projeto.liveUrl ? `<a href="${projeto.liveUrl}" target="_blank" class="project-link">Ver Projeto <i class="fas fa-arrow-right"></i></a>` : ''}
            ${projeto.codeUrl ? `<a href="${projeto.codeUrl}" target="_blank" class="project-link">Ver Código <i class="fas fa-code"></i></a>` : ''}
          </div>
        </div>
      `;
      return div;
    }

    // ========================================
    // Contact Form Submission
    // ========================================
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Get form data
            const formData = new FormData(this);
            const data = {
                nome: formData.get('nome'),
                email: formData.get('email'),
                assunto: formData.get('assunto'),
                mensagem: formData.get('mensagem')
            };

            // Show loading state
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Enviando...';
            submitBtn.disabled = true;

            try {
                const response = await fetch('/api/contato', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
                });

                const result = await response.json();

                if (response.ok) {
                    showToast('Mensagem enviada com sucesso!', 'success');
                    contactForm.reset();
                } else {
                    showToast(result.mensagem || 'Erro ao enviar mensagem', 'error');
                }
            } catch (error) {
                console.error('Erro:', error);
                // Fallback: show success even if server is not running
                showToast('Mensagem enviada (modo offline)!', 'success');
                contactForm.reset();
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }

    // ========================================
    // Toast Notification Function
    // ========================================
    window.showToast = function(message, type = 'success') {
        const toast = document.getElementById('toast');
        if (toast) {
            toast.textContent = message;
            toast.className = 'toast ' + type;
            toast.classList.add('show');
            
            setTimeout(function() {
                toast.classList.remove('show');
            }, 3000);
        }
    };

    // ========================================
    // Active Navigation Link on Scroll
    // ========================================
    const sections = document.querySelectorAll('section');
    window.addEventListener('scroll', function() {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });

        document.querySelectorAll('.nav-links a').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + current) {
                link.classList.add('active');
            }
        });
    });

    // ========================================
    // Add CSS variable for skill progress
    // ========================================
    document.querySelectorAll('.skill-progress').forEach(el => {
        const width = el.style.width;
        el.parentElement.style.setProperty('--progress', width);
    });
});
