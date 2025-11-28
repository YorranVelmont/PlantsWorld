// Sistema de animações com reset ao voltar ao topo
class AnimationManager {
    constructor() {
        this.animatedElements = [];
        this.lastScrollY = 0;
        this.scrollDirection = 'down';
        this.isScrolling = false;
        this.scrollTimer = null;
        
        this.init();
    }
    
    init() {
        this.setupLoading();
        this.setupScrollEvents();
        this.setupBackToTop();
        this.setupIntersectionObserver();
    }
    
    setupLoading() {
        const loading = document.querySelector('.page-loading');
        if (loading) {
            // Remover loading após 1.5 segundos
            setTimeout(() => {
                loading.classList.add('hidden');
                // Iniciar animações após o loading
                setTimeout(() => this.checkAnimations(), 100);
            }, 1500);
        } else {
            this.checkAnimations();
        }
    }
    
    setupScrollEvents() {
        let ticking = false;
        
        const updateScrollDirection = () => {
            const currentScrollY = window.scrollY;
            
            if (currentScrollY > this.lastScrollY) {
                this.scrollDirection = 'down';
            } else {
                this.scrollDirection = 'up';
                
                // Reset animações quando chegar perto do topo
                if (currentScrollY < 100) {
                    this.resetAnimations();
                }
            }
            
            this.lastScrollY = currentScrollY;
            ticking = false;
        };
        
        const onScroll = () => {
            if (!ticking) {
                requestAnimationFrame(updateScrollDirection);
                ticking = true;
            }
            
            // Mostrar/ocultar botão voltar ao topo
            this.toggleBackToTop();
        };
        
        window.addEventListener('scroll', onScroll, { passive: true });
        
        // Detectar fim do scroll
        window.addEventListener('scroll', () => {
            this.isScrolling = true;
            
            clearTimeout(this.scrollTimer);
            this.scrollTimer = setTimeout(() => {
                this.isScrolling = false;
                // Verificar animações quando parar de scrollar
                this.checkAnimations();
            }, 100);
        });
    }
    
    setupBackToTop() {
        const backToTopBtn = document.createElement('button');
        backToTopBtn.className = 'back-to-top';
        backToTopBtn.innerHTML = '<i class="fas fa-chevron-up"></i>';
        backToTopBtn.setAttribute('aria-label', 'Voltar ao topo');
        document.body.appendChild(backToTopBtn);
        
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
            
            // Resetar animações após voltar ao topo
            setTimeout(() => this.resetAnimations(), 300);
        });
    }
    
    toggleBackToTop() {
        const backToTopBtn = document.querySelector('.back-to-top');
        if (backToTopBtn) {
            if (window.scrollY > 300) {
                backToTopBtn.classList.add('visible');
            } else {
                backToTopBtn.classList.remove('visible');
            }
        }
    }
    
    setupIntersectionObserver() {
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateElement(entry.target);
                } else if (this.scrollDirection === 'up' && window.scrollY < 500) {
                    // Reset animação quando elemento sair da tela e estiver scrollando para cima
                    this.resetElement(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });
        
        // Observar elementos para animação
        this.animatedElements = document.querySelectorAll('.animated-element');
        
        this.animatedElements.forEach(el => {
            this.observer.observe(el);
        });
    }
    
    animateElement(element) {
        element.classList.add('animate');
    }
    
    resetElement(element) {
        element.classList.remove('animate');
    }
    
    resetAnimations() {
        this.animatedElements.forEach(element => {
            // Só reseta elementos que não estão mais visíveis
            const rect = element.getBoundingClientRect();
            if (rect.top > window.innerHeight || rect.bottom < 0) {
                this.resetElement(element);
            }
        });
        
        // Re-observar elementos após reset
        setTimeout(() => {
            this.animatedElements.forEach(el => {
                this.observer.unobserve(el);
                this.observer.observe(el);
            });
        }, 100);
    }
    
    checkAnimations() {
        this.animatedElements.forEach(element => {
            const rect = element.getBoundingClientRect();
            const isVisible = (
                rect.top <= (window.innerHeight || document.documentElement.clientHeight) &&
                rect.bottom >= 0
            );
            
            if (isVisible) {
                this.animateElement(element);
            }
        });
    }
}

// Classe para gerenciar o slider hero
class HeroSlider {
    constructor() {
        this.slides = document.querySelectorAll('.slide');
        this.dots = document.querySelectorAll('.slider-dot');
        this.prevBtn = document.querySelector('.slider-prev');
        this.nextBtn = document.querySelector('.slider-next');
        this.currentSlide = 0;
        this.slideInterval = null;
        this.slideDuration = 5000; // 5 segundos
        
        if (this.slides.length > 0) {
            this.init();
        }
    }
    
    init() {
        // Iniciar primeiro slide
        this.showSlide(0);
        
        // Configurar autoplay
        this.startAutoPlay();
        
        // Event listeners para controles
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => {
                this.prevSlide();
                this.resetAutoPlay();
            });
        }
        
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => {
                this.nextSlide();
                this.resetAutoPlay();
            });
        }
        
        // Event listeners para dots
        this.dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                this.showSlide(index);
                this.resetAutoPlay();
            });
        });
        
        // Pausar autoplay quando o mouse estiver sobre o slider
        const slider = document.querySelector('.hero-slider');
        if (slider) {
            slider.addEventListener('mouseenter', () => {
                this.stopAutoPlay();
            });
            
            slider.addEventListener('mouseleave', () => {
                this.startAutoPlay();
            });
        }
        
        // Pausar autoplay quando a janela não estiver visível
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.stopAutoPlay();
            } else {
                this.startAutoPlay();
            }
        });
    }
    
    showSlide(index) {
        // Remover classe active de todos os slides e dots
        this.slides.forEach(slide => slide.classList.remove('active'));
        this.dots.forEach(dot => dot.classList.remove('active'));
        
        // Adicionar classe active ao slide e dot atual
        if (this.slides[index]) {
            this.slides[index].classList.add('active');
        }
        if (this.dots[index]) {
            this.dots[index].classList.add('active');
        }
        
        this.currentSlide = index;
    }
    
    nextSlide() {
        let nextIndex = this.currentSlide + 1;
        if (nextIndex >= this.slides.length) {
            nextIndex = 0;
        }
        this.showSlide(nextIndex);
    }
    
    prevSlide() {
        let prevIndex = this.currentSlide - 1;
        if (prevIndex < 0) {
            prevIndex = this.slides.length - 1;
        }
        this.showSlide(prevIndex);
    }
    
    startAutoPlay() {
        this.stopAutoPlay(); // Garantir que não há intervalos duplicados
        this.slideInterval = setInterval(() => {
            this.nextSlide();
        }, this.slideDuration);
    }
    
    stopAutoPlay() {
        if (this.slideInterval) {
            clearInterval(this.slideInterval);
            this.slideInterval = null;
        }
    }
    
    resetAutoPlay() {
        this.stopAutoPlay();
        this.startAutoPlay();
    }
}

// Menu mobile e outras funcionalidades
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM carregado - inicializando animações');
    
    // Inicializar gerenciador de animações
    const animationManager = new AnimationManager();
    
    // Inicializar slider hero (se existir na página)
    const heroSlider = new HeroSlider();
    
    // Menu mobile
    const mobileMenu = document.querySelector('.mobile-menu');
    const navMenu = document.querySelector('.nav-menu');
    
    if (mobileMenu && navMenu) {
        mobileMenu.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            const icon = mobileMenu.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-bars');
                icon.classList.toggle('fa-times');
            }
        });
    }
    
    // Fechar menu ao clicar em um link
    const navLinks = document.querySelectorAll('.nav-menu a');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu) {
                navMenu.classList.remove('active');
                const icon = mobileMenu?.querySelector('i');
                if (icon) {
                    icon.classList.add('fa-bars');
                    icon.classList.remove('fa-times');
                }
            }
        });
    });
    
    // Filtro de dicas
    const filterButtons = document.querySelectorAll('.filtro-btn');
    const cards = document.querySelectorAll('.card[data-category]');
    
    if (filterButtons.length > 0 && cards.length > 0) {
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                // Remove active class de todos os botões
                filterButtons.forEach(btn => btn.classList.remove('active'));
                
                // Adiciona active class ao botão clicado
                this.classList.add('active');
                
                const filterValue = this.getAttribute('data-filter');
                
                // Filtra os cards com animação
                cards.forEach(card => {
                    if (filterValue === 'all' || card.getAttribute('data-category') === filterValue) {
                        card.style.display = 'block';
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'scale(1)';
                        }, 100);
                    } else {
                        card.style.opacity = '0';
                        card.style.transform = 'scale(0.8)';
                        setTimeout(() => {
                            card.style.display = 'none';
                        }, 300);
                    }
                });
                
                // Re-animar cards após filtro
                setTimeout(() => animationManager.checkAnimations(), 400);
            });
        });
    }
    
    // Newsletter form
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const emailInput = this.querySelector('.newsletter-input');
            const email = emailInput?.value;
            
            // Simulação de envio com animação
            if (email) {
                const btn = this.querySelector('.newsletter-btn');
                const originalText = btn.textContent;
                
                btn.textContent = 'Enviando...';
                btn.style.opacity = '0.7';
                
                setTimeout(() => {
                    btn.textContent = 'Inscrito!';
                    btn.style.backgroundColor = 'var(--verde-claro)';
                    
                    setTimeout(() => {
                        btn.textContent = originalText;
                        btn.style.opacity = '1';
                        btn.style.backgroundColor = '';
                        if (emailInput) emailInput.value = '';
                    }, 2000);
                }, 1000);
            }
        });
    }
    
    // Newsletter do footer
    const footerNewsletter = document.querySelector('.footer-newsletter');
    if (footerNewsletter) {
        footerNewsletter.addEventListener('submit', function(e) {
            e.preventDefault();
            const input = this.querySelector('input');
            if (input && input.value) {
                input.value = '';
                input.placeholder = 'Obrigado!';
                setTimeout(() => {
                    input.placeholder = 'Seu email';
                }, 2000);
            }
        });
    }
    
    // Adicionar classe active ao link atual
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinksAll = document.querySelectorAll('nav a');
    
    navLinksAll.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
        }
    });
    
    // Prevenir comportamento padrão de links âncora suaves
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});

// Fallback: Se algo der errado, garantir que o loading seja removido
window.addEventListener('load', function() {
    const loading = document.querySelector('.page-loading');
    if (loading) {
        // Garantir que o loading seja removido mesmo se houver algum erro
        setTimeout(() => {
            loading.classList.add('hidden');
        }, 3000); // Máximo 3 segundos
    }
});