// JavaScript responsável por comportamento responsivo e interação do frontend.
// Todas as ações são inicializadas após o carregamento do DOM.
document.addEventListener('DOMContentLoaded', function () {
    // Tela de carregamento com tempo elegante: oculta em sequência para suavizar transição.
    const loading = document.getElementById('loading');
    setTimeout(() => {
        loading.classList.add('hidden');
        setTimeout(() => {
            loading.style.display = 'none';
        }, 1000);
    }, 3000);

    // Elementos do menu mobile: botão de toggle, container do menu e ícone
    const mobileToggle = document.getElementById('mobile-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    const toggleIcon = mobileToggle.querySelector('i');

    // Abre/fecha o menu mobile. Quando aberto, evita que o body role (melhor experiência móvel).
    mobileToggle.addEventListener('click', () => {
        mobileMenu.classList.toggle('active');
        toggleIcon.classList.toggle('fa-bars');
        toggleIcon.classList.toggle('fa-times');

        // Impede scroll de fundo quando o menu mobile está ativo
        if (mobileMenu.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    });

    // Função utilitária para exibir mensagens de feedback do formulário (sucesso/erro).
    // Recebe o elemento do formulário, a mensagem a exibir e um booleano indicando sucesso.
    function showFormMessage(form, message, success) {
        // Remove mensagem existente, se houver
        const existing = form.querySelector('.form-message');
        if (existing) existing.remove();

        // Cria novo elemento de mensagem com estilo apropriado
        const div = document.createElement('div');
        div.className = 'form-message';
        if (success) {
            // Estilo visual para mensagem de sucesso
            div.style.cssText = 'background: rgba(184, 147, 90, 0.1); color: var(--accent-gold); padding: 1rem; border-radius: 8px; border-left: 4px solid var(--accent-gold); margin-bottom: 1rem; font-weight: 500;';
        } else {
            // Estilo visual para mensagem de erro
            div.style.cssText = 'background: rgba(255, 220, 220, 0.9); color: #7a1f1f; padding: 0.9rem; border-radius: 8px; border-left: 4px solid #b71c1c; margin-bottom: 1rem;';
        }
        div.innerHTML = (success ? '<i class="fas fa-check-circle" style="margin-right: 0.5rem;"></i>' : '<i class="fas fa-exclamation-circle" style="margin-right: 0.5rem;"></i>') + message;
        // Insere a mensagem no topo do formulário
        form.insertBefore(div, form.firstChild);
        // Se for sucesso, remove automaticamente após 7s
        if (success) setTimeout(() => div.remove(), 7000);
    }
    // Fecha o menu mobile ao clicar em um link
    document.querySelectorAll('#mobile-menu a').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('active');
            toggleIcon.classList.add('fa-bars');
            toggleIcon.classList.remove('fa-times');
            document.body.style.overflow = '';
        });
    });
    // Transição suave do cabeçalho ao rolar a página
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const header = document.getElementById('header');
        const currentScroll = window.pageYOffset;

        if (currentScroll > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        lastScroll = currentScroll;
    });
    // Rolagem suave aprimorada e fechamento automático do menu mobile
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const target = document.querySelector(targetId);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });

                // Close mobile menu if open
                mobileMenu.classList.remove('active');
                toggleIcon.classList.add('fa-bars');
                toggleIcon.classList.remove('fa-times');
                document.body.style.overflow = '';
            }
        });
    });
    // Melhorias touch-friendly para dispositivos móveis
    if ('ontouchstart' in window) {
        document.body.classList.add('touch-device');
    }
    // Observador de rolagem para animações com tempo escalonado
    const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('animated');
                }, index * 150);
            }
        });
    }, observerOptions);
    document.querySelectorAll('.animate-on-scroll').forEach((el, index) => {
        observer.observe(el);
    });
    // Tratamento do formulário de contato com validação básica
    const form = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        // Validação básica dos campos obrigatórios
        const requiredFields = form.querySelectorAll('[required]');
        let isValid = true;

        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                field.style.borderColor = 'rgba(255, 0, 0, 0.5)';
                isValid = false;
            } else {
                field.style.borderColor = 'rgba(255,255,255,0.1)';
            }
        });

        if (!isValid) {
            return;
        }
        const originalContent = submitBtn.innerHTML;
        const formData = new FormData(form);

        submitBtn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> <span>Processing...</span>';
        submitBtn.disabled = true;

        // Envia o formulário para o backend (endpoint /api/contact)
        fetch('/api/contact', {
            method: 'POST',
            headers: {
                'Accept': 'application/json'
            },
            body: formData
        })
        .then(async response => {
            submitBtn.innerHTML = originalContent;
            submitBtn.disabled = false;
            if (!response.ok) {
                const err = await response.json().catch(() => ({}));
                const message = err.title || err.error || (err.detail ? err.detail : 'Erro ao enviar a mensagem. Por favor tente novamente.');
                showFormMessage(form, message, false);
                return;
            }
            // success
            form.reset();
            showFormMessage(form, 'Obrigado pela sua consulta. Entraremos em contato em até 24 horas.', true);
        })
        .catch(err => {
            submitBtn.innerHTML = originalContent;
            submitBtn.disabled = false;
            showFormMessage(form, 'Erro de rede. Por favor verifique sua conexão e tente novamente.', false);
        });
    });
    // Language switcher with smooth transitions
    document.querySelectorAll('.language-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const lang = e.target.dataset.lang;
            switchLanguage(lang);
        });
    });
    // apply default language translations on load
    switchLanguage(currentLang);
    // Initialize hero typewriter with professional timing
    setTimeout(() => {
        typeWriterEffect();
    }, 1000);
    // Initialize GLightbox
    const lightbox = GLightbox({
        selector: '.glightbox',
        touchNavigation: true,
        loop: false
    });
    // Close mobile menu on window resize to desktop
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) {
            mobileMenu.classList.remove('active');
            toggleIcon.classList.add('fa-bars');
            toggleIcon.classList.remove('fa-times');
            document.body.style.overflow = '';
        }


    });
});
// O restante do JavaScript continua o mesmo (traduções e utilitários abaixo)
const translations = {
    en: {
        navHome: "Home",
        navServices: "Practice Areas",
        navAbout: "About",
        navContact: "Contact",
        logoName: "121 Immigra Services Group LLC",
        logoTagline: "Legal Counsel Since 1998",
        heroBadge: "ESTABLISHED 1998",
        whatsappText: "Contact us on WhatsApp",
        loading: { title: "121 Immigra Services Group LLC", subtitle: "Establishing Excellence" },
        hero: { title: "Justice Delivered with Precision", subtitle: "For over twenty-five years, we have represented clients with unwavering commitment to excellence and the highest ethical standards in the legal profession." },
        freeConsultation: "Schedule Consultation",
        ourServices: "Our Practice",
        services: { title: "Areas of Practice" },
        criminalDefense: "Criminal Defense",
        criminalDefenseDesc: "Sophisticated representation in complex federal and state criminal matters. From white-collar investigations to violent crime defense, we protect your rights with strategic precision.",
        civilLitigation: "Civil Litigation",
        civilLitigationDesc: "Comprehensive litigation services for complex commercial disputes, contract enforcement, and high-stakes civil matters. Proven results in federal and state courts.",
        familyLaw: "Family Law",
        familyLawDesc: "Discreet and strategic counsel for complex matrimonial matters, child custody arrangements, and family law litigation. Protecting your interests with sensitivity and expertise.",
        businessLaw: "Business Law",
        businessLawDesc: "Strategic transactional and regulatory counsel for multinational corporations and emerging enterprises. Structuring complex commercial transactions with precision.",
        personalInjury: "Personal Injury",
        personalInjuryDesc: "Aggressive representation for catastrophic injury claims and wrongful death actions. Securing maximum compensation through meticulous case preparation and expert testimony.",
        estatePlanning: "Estate Planning",
        estatePlanningDesc: "Comprehensive wealth preservation strategies including sophisticated trust structures, estate tax planning, and probate administration for high-net-worth individuals.",
        about: { title: "A Legacy of Distinguished Service", desc: "At <span class=\"highlight\">121 Immigra Services Group LLC</span>, our commitment to the rule of law and zealous advocacy has earned us the enduring trust of clients throughout the United States. Our principled approach combines intellectual rigor with practical wisdom." },
        credentials: { title: "Professional Distinctions" },
        barAdmitted: "Bar Admissions:",
        barStates: "California, New York, District of Columbia, U.S. Supreme Court",
        clientsServed: "Representative Matters:",
        clientNumber: "500+ Complex Cases",
        casesWon: "Professional Recognition:",
        successRate: "AV Preeminent® Rating",
        meetTeam: "Engage Our Counsel",
        meetTeamText: "Engage Our Counsel",
        contact: { title: "Engage Our Services", subtitle: "Our attorneys are prepared to provide strategic counsel tailored to your specific circumstances. Initial consultations are conducted with complete confidentiality." },
        addressLabel: "Principal Office:",
        address: "One Financial Plaza\nSuite 1800\nLos Angeles, CA 90071",
        phoneLabel: "Telephone:",
        phone: "(213) 555-1234",
        emailLabel: "Confidential:",
        email: "reception@lawsonassociates.com",
        nameLabel: "Full Name *",
        emailFormLabel: "Email Address *",
        phoneFormLabel: "Telephone *",
        messageLabel: "Nature of Legal Matter",
        sendMessage: "Submit Inquiry",
        footer: { title: "121 Immigra Services Group LLC", desc: "Principled representation through insight, experience, and unwavering commitment to our clients' interests and the rule of law.", quickLinks: "Navigation", servicesLink: "Practice Areas", aboutLink: "Our Firm", contactLink: "Contact", professionalServices: "Professional Services", attorneySearch: "Attorney Search", caseStatus: "Case Status", resources: "Legal Resources", legalNotice: "Legal Notice", privacyPolicy: "Privacy Policy", termsService: "Terms of Engagement", disclaimer: "Important Disclaimers", linkedinSocial: "LinkedIn", twitterSocial: "Twitter", copyright: "© 2025 121 Immigra Services Group LLC. All Rights Reserved. | Member of the California and New York Bar Associations. | Principal Office: Los Angeles, California." }
    },
    pt: {
        navHome: "Início",
        navServices: "Áreas de Atuação",
        navAbout: "Sobre",
        navContact: "Contato",
        logoName: "121 Immigra Services Group LLC",
        logoTagline: "Assessoria Jurídica Desde 1998",
        heroBadge: "ESTABELECIDO 1998",
        whatsappText: "Contate-nos pelo WhatsApp",
        loading: { title: "121 Immigra Services Group LLC", subtitle: "Estabelecendo Excelência" },
        hero: { title: "Justiça Entregue com Precisão", subtitle: "Há mais de vinte e cinco anos, representamos clientes com compromisso inabalável à excelência e aos mais altos padrões éticos da profissão jurídica." },
        freeConsultation: "Agendar Consulta",
        ourServices: "Nossa Prática",
        services: { title: "Áreas de Atuação" },
        criminalDefense: "Direito Penal",
        criminalDefenseDesc: "Representação sofisticada em questões criminais federais e estaduais complexas. De investigações de colarinho branco à defesa de crimes violentos, protegemos seus direitos com precisão estratégica.",
        civilLitigation: "Litígios Civis",
        civilLitigationDesc: "Serviços abrangentes de litígios para disputas comerciais complexas, execução de contratos e assuntos civis de alto risco. Resultados comprovados nos tribunais federais e estaduais.",
        familyLaw: "Direito de Família",
        familyLawDesc: "Conselho discreto e estratégico para assuntos matrimoniais complexos, arranjos de guarda de filhos e litígios de direito de família. Protegendo seus interesses com sensibilidade e expertise.",
        businessLaw: "Direito Empresarial",
        businessLawDesc: "Conselho transacional e regulatório estratégico para corporações multinacionais e empresas emergentes. Estruturando transações comerciais complexas com precisão.",
        personalInjury: "Responsabilidade Civil",
        personalInjuryDesc: "Representação agressiva para reivindicações de lesões catastróficas e ações por morte injusta. Garantindo compensação máxima através de preparação meticulosa do caso e testemunho especializado.",
        estatePlanning: "Planejamento Sucessório",
        estatePlanningDesc: "Estratégias abrangentes de preservação de patrimônio incluindo estruturas sofisticadas de trusts, planejamento tributário sucessório e administração de probate para indivíduos de alto patrimônio.",
        about: { title: "Um Legado de Serviço Distinto", desc: "Na <span class=\"highlight\">121 Immigra Services Group LLC</span>, nosso compromisso com o estado de direito e defesa zelosa nos conquistou a confiança duradoura de clientes em todo os Estados Unidos. Nossa abordagem principista combina rigor intelectual com sabedoria prática." },
        credentials: { title: "Distinções Profissionais" },
        barAdmitted: "Admissões na Ordem:",
        barStates: "Califórnia, Nova York, Distrito de Colúmbia, Suprema Corte dos EUA",
        clientsServed: "Assuntos Representativos:",
        clientNumber: "500+ Casos Complexos",
        casesWon: "Reconhecimento Profissional:",
        successRate: "Classificação AV Preeminent®",
        meetTeam: "Contrate Nossa Consultoria",
        meetTeamText: "Contrate Nossa Consultoria",
        contact: { title: "Contrate Nossos Serviços", subtitle: "Nossos advogados estão preparados para fornecer consultoria estratégica adaptada às suas circunstâncias específicas. Consultas iniciais são conduzidas com confidencialidade completa." },
        addressLabel: "Escritório Principal:",
        address: "One Financial Plaza\nSuite 1800\nLos Angeles, CA 90071",
        phoneLabel: "Telefone:",
        phone: "(213) 555-1234",
        emailLabel: "Confidencial:",
        email: "reception@lawsonassociates.com",
        nameLabel: "Nome Completo *",
        emailFormLabel: "Endereço de Email *",
        phoneFormLabel: "Telefone *",
        messageLabel: "Natureza da Questão Jurídica",
        sendMessage: "Enviar Consulta",
        footer: { title: "121 Immigra Services Group LLC", desc: "Representação principista através de insight, experiência e compromisso inabalável com os interesses dos nossos clientes e o estado de direito.", quickLinks: "Navegação", servicesLink: "Áreas de Atuação", aboutLink: "Nossa Firma", contactLink: "Contato", professionalServices: "Serviços Profissionais", attorneySearch: "Busca de Advogado", caseStatus: "Status do Caso", resources: "Recursos Jurídicos", legalNotice: "Aviso Legal", privacyPolicy: "Política de Privacidade", termsService: "Termos de Contratação", disclaimer: "Declarações Importantes", linkedinSocial: "LinkedIn", twitterSocial: "Twitter", copyright: "© 2025 121 Immigra Services Group LLC. Todos os Direitos Reservados. | Membro da Ordem da Califórnia e Nova York. | Escritório Principal: Los Angeles, Califórnia." }
    },
    es: {
        navHome: "Inicio",
        navServices: "Áreas de Práctica",
        navAbout: "Acerca de",
        navContact: "Contacto",
        logoName: "121 Immigra Services Group LLC",
        logoTagline: "Asesoría Legal Desde 1998",
        heroBadge: "ESTABLECIDO 1998",
        whatsappText: "Contáctanos por WhatsApp",
        loading: { title: "121 Immigra Services Group LLC", subtitle: "Estableciendo Excelencia" },
        hero: { title: "Justicia Entregada con Precisión", subtitle: "Durante más de veinticinco años, hemos representado clientes con compromiso inquebrantable hacia la excelencia y los más altos estándares éticos de la profesión legal." },
        freeConsultation: "Programar Consulta",
        ourServices: "Nuestra Práctica",
        services: { title: "Áreas de Práctica" },
        criminalDefense: "Derecho Penal",
        criminalDefenseDesc: "Representación sofisticada en asuntos penales federales y estatales complejos. Desde investigaciones de cuello blanco hasta defensa de crímenes violentos, protegemos sus derechos con precisión estratégica.",
        civilLitigation: "Litigios Civiles",
        civilLitigationDesc: "Servicios integrales de litigios para disputas comerciales complejas, ejecución de contratos y asuntos civiles de alto riesgo. Resultados comprobados en tribunais federales y estatales.",
        familyLaw: "Derecho de Familia",
        familyLawDesc: "Consejo discreto y estratégico para asuntos matrimoniales complejos, arreglos de custodia infantil y litigios de derecho de familia. Protegiendo sus intereses con sensibilidad y experiencia.",
        businessLaw: "Derecho Empresarial",
        businessLawDesc: "Consejo transaccional y regulatorio estratégico para corporaciones multinacionales y empresas emergentes. Estructurando transacciones comerciales complejas con precisión.",
        personalInjury: "Responsabilidad Civil",
        personalInjuryDesc: "Representación agresiva para reclamaciones de lesiones catastróficas y acciones por muerte injusta. Asegurando compensación máxima a través de preparación meticulosa del caso y testimonio especializado.",
        estatePlanning: "Planificación Patrimonial",
        estatePlanningDesc: "Estrategias integrales de preservación de patrimonio incluyendo estructuras sofisticadas de fideicomisos, planificación fiscal sucesoria y administración de sucesiones para individuos de alto patrimonio.",
        about: { title: "Un Legado de Servicio Distinguido", desc: "En <span class=\"highlight\">121 Immigra Services Group LLC</span>, nuestro compromiso con el estado de derecho y defensa apasionada nos ha ganado la confianza duradera de clientes en todo Estados Unidos. Nuestro enfoque principista combina rigor intelectual con sabiduría práctica." },
        credentials: { title: "Distinciones Profesionales" },
        barAdmitted: "Admisión al Colegio:",
        barStates: "California, Nueva York, Distrito de Columbia, Corte Suprema de EE.UU.",
        clientsServed: "Asuntos Representativos:",
        clientNumber: "500+ Casos Complejos",
        casesWon: "Reconocimiento Profesional:",
        successRate: "Calificación AV Preeminent®",
        meetTeam: "Contrate Nuestro Consejo",
        meetTeamText: "Contrate Nuestro Consejo",
        contact: { title: "Contrate Nuestros Servicios", subtitle: "Nuestros abogados están preparados para proporcionar consejo estratégico adaptado a sus circunstancias específicas. Las consultas iniciales se realizan con confidencialidad completa." },
        addressLabel: "Oficina Principal:",
        address: "One Financial Plaza\nSuite 1800\nLos Angeles, CA 90071",
        phoneLabel: "Teléfono:",
        phone: "(213) 555-1234",
        emailLabel: "Confidencial:",
        email: "reception@lawsonassociates.com",
        nameLabel: "Nombre Completo *",
        emailFormLabel: "Dirección de Email *",
        phoneFormLabel: "Teléfono *",
        messageLabel: "Naturaleza del Asunto Legal",
        sendMessage: "Enviar Consulta",
        footer: { title: "121 Immigra Services Group LLC", desc: "Representación principista a través de insight, experiencia y compromiso inquebrantable con los intereses de nuestros clientes y el estado de derecho.", quickLinks: "Navegación", servicesLink: "Áreas de Práctica", aboutLink: "Nuestra Firma", contactLink: "Contacto", professionalServices: "Servicios Profesionales", attorneySearch: "Búsqueda de Abogado", caseStatus: "Estado del Caso", resources: "Recursos Legales", legalNotice: "Aviso Legal", privacyPolicy: "Política de Privacidad", termsService: "Términos de Contratación", disclaimer: "Declaraciones Importantes", linkedinSocial: "LinkedIn", twitterSocial: "Twitter", copyright: "© 2025 121 Immigra Services Group LLC. Todos los Derechos Reservados. | Miembro del Colegio de California y Nueva York. | Oficina Principal: Los Ángeles, California." }
    }
};
let currentLang = 'en';
function switchLanguage(lang) {
    currentLang = lang;

    document.querySelectorAll('.language-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    // Activate all language buttons (desktop + mobile)
    document.querySelectorAll(`[data-lang="${lang}"]`).forEach(btn => btn.classList.add('active'));

    // Update translations with smooth transition
    document.body.style.transition = 'opacity 0.3s ease';
    document.body.style.opacity = '0.7';

    // helper to convert camelCase to kebab-case
    function toKebab(s) {
        return s.replace(/([a-z0-9])([A-Z])/g, '$1-$2')
                .replace(/[_\s]+/g, '-')
                .toLowerCase();
    }

    setTimeout(() => {
        Object.keys(translations[lang]).forEach(key => {
            // nested objects (sections)
            if (key === 'loading' || key === 'hero' || key === 'services' || key === 'about' || key === 'contact' || key === 'footer') {
                Object.keys(translations[lang][key]).forEach(subKey => {
                    const candidates = [
                        `${key}-${subKey}`,
                        `${toKebab(key)}-${toKebab(subKey)}`,
                        `${key}-${toKebab(subKey)}`,
                        `${toKebab(key)}-${subKey}`,
                        // also try subKey alone (some IDs are not namespaced)
                        `${subKey}`,
                        `${toKebab(subKey)}`
                    ];
                    let element = null;
                    for (const id of candidates) {
                        element = document.getElementById(id);
                        if (element) break;
                    }
                    if (!element) {
                        // try data-translate attribute
                        const attrCandidates = [subKey, toKebab(subKey)];
                        for (const attr of attrCandidates) {
                            const els = document.querySelectorAll(`[data-translate="${attr}"]`);
                            if (els.length) {
                                els.forEach(el => {
                                    // if element contains only an icon (<i>) set aria-label instead of replacing content
                                    const hasIconOnly = el.querySelector('i') && el.textContent.trim() === '';
                                    if (hasIconOnly) {
                                        el.setAttribute('aria-label', translations[lang][key][subKey]);
                                    } else if (subKey === 'desc' && el.innerHTML) {
                                        el.innerHTML = translations[lang][key][subKey];
                                    } else {
                                        el.textContent = translations[lang][key][subKey];
                                    }
                                });
                                element = true; // mark handled
                                break;
                            }
                        }
                    }
                    if (element && element !== true) {
                        const hasIconOnly = element.querySelector && element.querySelector('i') && element.textContent.trim() === '';
                        if (hasIconOnly) {
                            element.setAttribute('aria-label', translations[lang][key][subKey]);
                        } else if (subKey === 'desc' && element.innerHTML) {
                            element.innerHTML = translations[lang][key][subKey];
                        } else {
                            element.textContent = translations[lang][key][subKey];
                        }
                    }
                });
            } else {
                const candidates = [key, toKebab(key)];
                let element = null;
                for (const id of candidates) {
                    element = document.getElementById(id);
                    if (element) break;
                }
                if (element) {
                    const hasIconOnly = element.querySelector && element.querySelector('i') && element.textContent.trim() === '';
                    if (hasIconOnly) {
                        element.setAttribute('aria-label', translations[lang][key]);
                    } else {
                        element.textContent = translations[lang][key];
                    }
                }

                // also update any elements using data-translate attribute (allows multiple elements)
                const dataCandidates = [key, toKebab(key)];
                dataCandidates.forEach(k => {
                    document.querySelectorAll(`[data-translate="${k}"]`).forEach(el => {
                        const hasIconOnly = el.querySelector && el.querySelector('i') && el.textContent.trim() === '';
                        if (hasIconOnly) {
                            el.setAttribute('aria-label', translations[lang][key]);
                        } else {
                            el.textContent = translations[lang][key];
                        }
                    });
                });
            }
        });
        document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang === 'es' ? 'es' : 'en';
        document.body.style.opacity = '1';
        document.body.style.transition = '';
    }, 150);
}
function scrollToSection(sectionId) {
    const target = document.getElementById(sectionId);
    if (target) {
        target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}
function typeWriterEffect() {
    const heroTitle = document.getElementById('hero-title');
    if (heroTitle) {
        const text = heroTitle.textContent;
        heroTitle.textContent = '';
        let i = 0;

        function type() {
            if (i < text.length) {
                heroTitle.textContent += text.charAt(i);
                i++;
                setTimeout(type, 80 + Math.random() * 50); // Variable timing for natural effect
            }
        }
        type();
    }
}
// Subtle parallax effect for hero (only on desktop)
if (window.innerWidth > 768) {
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const hero = document.querySelector('.hero');
        if (hero && scrolled < window.innerHeight) {
            const rate = scrolled / window.innerHeight;
            hero.style.transform = `translateY(${rate * 20}px)`;
        }
    });
}
// Performance optimization - lazy load images
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src || img.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });
    document.querySelectorAll('img').forEach(img => {
        if (img.complete) {
            img.classList.add('loaded');
        } else {
            imageObserver.observe(img);
        }
    });
}
