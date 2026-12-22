// NJ Faz Tudo — comportamentos da página
(function () {
    'use strict';

    // Marca que o JavaScript está ativo (libera a animação de entrada no CSS)
    document.documentElement.classList.add('js');

    var prefereMenosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Tela de carregamento ----------
       Some assim que a página termina de carregar, com teto de 1,2s
       para nunca segurar o visitante. */
    var loader = document.getElementById('loader');
    var loaderEscondido = false;

    function esconderLoader() {
        if (loaderEscondido || !loader) {
            return;
        }
        loaderEscondido = true;
        loader.classList.add('oculto');
        // Remove do caminho depois da transição
        setTimeout(function () {
            if (loader.parentNode) {
                loader.parentNode.removeChild(loader);
            }
        }, 600);
    }

    if (prefereMenosMovimento) {
        esconderLoader();
    } else {
        if (document.readyState === 'complete') {
            setTimeout(esconderLoader, 300);
        } else {
            window.addEventListener('load', function () {
                setTimeout(esconderLoader, 300);
            });
        }
        // Segurança: mesmo se algo travar no carregamento, o loader sai
        setTimeout(esconderLoader, 1200);
    }

    /* ---------- Navbar que encolhe ao rolar ---------- */
    var navbar = document.getElementById('navbar');

    function atualizarNavbar() {
        if (!navbar) {
            return;
        }
        navbar.classList.toggle('rolou', window.scrollY > 40);
    }

    window.addEventListener('scroll', atualizarNavbar, { passive: true });
    atualizarNavbar();

    /* ---------- Menu do celular ---------- */
    var menuBtn = document.getElementById('menuBtn');
    var navLinks = document.getElementById('navLinks');

    function fecharMenu() {
        if (!navLinks || !menuBtn) {
            return;
        }
        navLinks.classList.remove('aberto');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.setAttribute('aria-label', 'Abrir menu');
        var icone = menuBtn.querySelector('i');
        if (icone) {
            icone.className = 'fas fa-bars';
        }
    }

    if (menuBtn && navLinks) {
        menuBtn.addEventListener('click', function () {
            var aberto = navLinks.classList.toggle('aberto');
            menuBtn.setAttribute('aria-expanded', aberto ? 'true' : 'false');
            menuBtn.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
            var icone = menuBtn.querySelector('i');
            if (icone) {
                icone.className = aberto ? 'fas fa-times' : 'fas fa-bars';
            }
        });

        // Fecha ao tocar em um link do menu
        navLinks.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', fecharMenu);
        });

        // Fecha com a tecla Esc e devolve o foco ao botão
        document.addEventListener('keydown', function (evento) {
            if (evento.key === 'Escape' && navLinks.classList.contains('aberto')) {
                fecharMenu();
                menuBtn.focus();
            }
        });
    }

    /* ---------- Rolagem suave nas âncoras ---------- */
    document.querySelectorAll('a[href^="#"]').forEach(function (ancora) {
        ancora.addEventListener('click', function (evento) {
            var destino = ancora.getAttribute('href');
            if (!destino || destino === '#') {
                return;
            }
            var alvo = document.querySelector(destino);
            if (!alvo) {
                return;
            }
            evento.preventDefault();
            alvo.scrollIntoView({
                behavior: prefereMenosMovimento ? 'auto' : 'smooth',
                block: 'start'
            });
            // Atualiza o endereço sem pular a página
            if (window.history && window.history.pushState) {
                window.history.pushState(null, '', destino);
            }
        });
    });

    /* ---------- Animação de entrada ao rolar ---------- */
    var elementos = document.querySelectorAll('.reveal');

    if (prefereMenosMovimento || !('IntersectionObserver' in window)) {
        // Sem animação: mostra tudo de uma vez
        elementos.forEach(function (elemento) {
            elemento.classList.add('visivel');
        });
    } else {
        var observador = new IntersectionObserver(function (entradas) {
            entradas.forEach(function (entrada) {
                if (entrada.isIntersecting) {
                    entrada.target.classList.add('visivel');
                    observador.unobserve(entrada.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -40px 0px'
        });

        elementos.forEach(function (elemento) {
            observador.observe(elemento);
        });
    }

    /* ---------- Perguntas frequentes (acordeão) ---------- */
    var perguntas = document.querySelectorAll('.pergunta-faq');

    perguntas.forEach(function (pergunta) {
        pergunta.addEventListener('click', function () {
            var item = pergunta.closest('.item-faq');
            var resposta = document.getElementById(pergunta.getAttribute('aria-controls'));
            if (!item || !resposta) {
                return;
            }

            var vaiAbrir = !item.classList.contains('aberto');

            // Fecha as outras para manter a lista organizada
            perguntas.forEach(function (outra) {
                if (outra !== pergunta) {
                    var outroItem = outra.closest('.item-faq');
                    var outraResposta = document.getElementById(outra.getAttribute('aria-controls'));
                    if (outroItem) {
                        outroItem.classList.remove('aberto');
                    }
                    outra.setAttribute('aria-expanded', 'false');
                    if (outraResposta) {
                        outraResposta.hidden = true;
                    }
                }
            });

            item.classList.toggle('aberto', vaiAbrir);
            pergunta.setAttribute('aria-expanded', vaiAbrir ? 'true' : 'false');
            resposta.hidden = !vaiAbrir;
        });
    });
})();
