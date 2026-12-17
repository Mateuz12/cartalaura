/* ============================================================
   CARTA DE AMOR - JAVASCRIPT PRINCIPAL
   Modulos: Particulas, Envelope, Audio, Contador,
            Reveal on Scroll, Player (3 faixas), Easter Egg
   ============================================================ */

'use strict';

// -------------------------------------------------------------
// CONFIGURACAO CENTRAL
// -------------------------------------------------------------
const CONFIG = {
  dataInicio: new Date(2026, 5, 16, 0, 0, 0), // 16/06/2026

  // PLAYLIST - 3 musicas (edite os dados abaixo)
  playlist: [
    {
      src: 'assets/music/music 1.mp3',
      titulo: 'Exagerado',
      artista: 'Cazuza',
    },
    {
      src: 'assets/music/music 2.mp3',
      titulo: 'Foi assim',
      artista: 'Sotam',
    },
    {
      src: 'assets/music/music 3.mp3',
      titulo: 'Chuva De Arroz',
      artista: 'Luan Santana',
    },
  ],

  /* =================================================================
     CONFIGURAÇÃO DOS STORIES (COISAS QUE EU AMO EM VOCÊ)
     =================================================================
     COMO EDITAR AS FOTOS DOS STORIES:
     1. Coloque as fotos na pasta: assets/photos/
     2. Nomeie cada imagem conforme abaixo:
        - Item 1 (Tagarelice):  assets/photos/story1.jpg
        - Item 2 (Toque):        assets/photos/story2.jpg
        - Item 3 (Cuidado):      assets/photos/story3.jpg
        - Item 4 (Caretas):      assets/photos/story4.jpg
        - Item 5 (Vlogs):        assets/photos/story5.jpg
        - Item 6 (Sorriso):      assets/photos/story6.jpg
        - Item 7 (Cabelo):       assets/photos/story7.jpg
        - Item 8 (Tudo):         assets/photos/story8.jpg
     ================================================================= */
  coisasQueAmo: [
    {
      id: 1,
      titulo: 'Sua tagarelice',
      subtitulo: '(amo te observar e te ouvir falar)',
      imagem: 'assets/photos/story1.mp4',
      tempo: '1 h',
      gradiente: 'linear-gradient(135deg, #4A0E4E, #9B72AA)',
    },
    {
      id: 2,
      titulo: 'O jeito como você me ama',
      subtitulo: 'em cada toque 💖',
      imagem: 'assets/photos/story2.jpg',
      tempo: '2 h',
      gradiente: 'linear-gradient(135deg, #2D0A31, #7B5B9E)',
    },
    {
      id: 3,
      titulo: 'O jeito que você cuida',
      subtitulo: 'de quem você ama 💜',
      imagem: 'assets/photos/story3.jpeg',
      tempo: '3 h',
      gradiente: 'linear-gradient(135deg, #3D1545, #9B72AA)',
    },
    {
      id: 4,
      titulo: 'As suas caretas',
      subtitulo: 'bem expressivas 🤪',
      imagem: 'assets/photos/story4.jpg',
      tempo: '4 h',
      gradiente: 'linear-gradient(135deg, #4A0E4E, #C0A0D8)',
    },
    {
      id: 5,
      titulo: 'Os seus vlogs diários',
      subtitulo: 'que me alegram todo dia 📱',
      imagem: 'assets/photos/story5.mp4',
      tempo: '5 h',
      gradiente: 'linear-gradient(135deg, #1E0B35, #7B5B9E)',
    },
    {
      id: 6,
      titulo: 'O seu sorriso',
      subtitulo: 'que ilumina tudo ✨',
      imagem: 'assets/photos/story6.jpg',
      tempo: '6 h',
      gradiente: 'linear-gradient(135deg, #4A0E4E, #D4A5C9)',
    },
    {
      id: 7,
      titulo: 'Seu cabelo seboso',
      subtitulo: 'do jeito mais fofo do mundo 🙈',
      imagem: 'assets/photos/story7.jpg',
      tempo: '7 h',
      gradiente: 'linear-gradient(135deg, #2D0A31, #9B72AA)',
    },
    {
      id: 8,
      titulo: 'E por último...',
      subtitulo: 'simplesmente tudo em você! 💖',
      imagem: 'assets/photos/story8.jpg',
      tempo: 'Agora',
      gradiente: 'linear-gradient(135deg, #7000ff, #9c27b0)',
    },
  ],
};

// -------------------------------------------------------------
// 1. DESBLOQUEIO DE AUDIO (iOS Safari workaround)
// -------------------------------------------------------------
let audioContext = null;
let audioDesbloqueado = false;

async function desbloquearAudio() {
  if (audioDesbloqueado) return;

  try {
    const CtxClass = window.AudioContext || window.webkitAudioContext;
    if (!CtxClass) return;

    audioContext = new CtxClass();

    if (audioContext.state === 'suspended') {
      await audioContext.resume();
    }

    const buffer = audioContext.createBuffer(1, audioContext.sampleRate * 0.1, audioContext.sampleRate);
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    source.start(0);

    audioDesbloqueado = true;
    console.log('[Audio] Desbloqueado com sucesso');
  } catch (err) {
    console.warn('[Audio] Falha ao desbloquear:', err);
  }
}

// -------------------------------------------------------------
// 3. ABERTURA E DIARIO DIGITAL (navegacao + trilha automatica do Dia 2)
// -------------------------------------------------------------
const DIA2_INICIO_SEGUNDOS = 80; // 1:20
let pausarMusicaDia2Global = null;

function iniciarAbertura() {
  const btnIrDia2 = document.getElementById('btn-ir-dia-2');
  const btnContinuar = document.getElementById('btn-continuar');
  const secaoDia2 = document.getElementById('diario-dia-2');
  const conteudo = document.getElementById('conteudo-principal');
  const navBotoes = document.querySelectorAll('.diario-nav-btn[data-target]');

  const audioDia2 = document.getElementById('audio-diario-dia-2');
  const audioPrincipal = document.getElementById('audio');

  let dia2Visivel = false;
  let dia2AudioLiberado = false;
  let dia2JaIniciou = false;
  let navegandoParaDia2 = false;
  let navegandoTimer = null;
  let fadeTimer = null;
  let aguardandoGesto = false;

  function limparFade() {
    if (fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
  }

  function fadeVolume(el, alvo, duracaoMs, aoFinal) {
    limparFade();
    const passos = 20;
    const intervalo = duracaoMs / passos;
    const inicial = el.volume;
    const delta = (alvo - inicial) / passos;
    let contador = 0;

    fadeTimer = setInterval(function () {
      contador++;
      if (contador >= passos) {
        el.volume = Math.max(0, Math.min(1, alvo));
        limparFade();
        if (aoFinal) aoFinal();
      } else {
        el.volume = Math.max(0, Math.min(1, inicial + delta * contador));
      }
    }, intervalo);
  }

  function pausarMusicaDia2(comFade) {
    if (!audioDia2) return;
    limparFade();

    if (audioDia2.paused) {
      audioDia2.volume = 0;
      return;
    }

    if (comFade) {
      fadeVolume(audioDia2, 0, 550, function () {
        audioDia2.pause();
      });
    } else {
      audioDia2.pause();
      audioDia2.volume = 0;
    }
  }

  pausarMusicaDia2Global = pausarMusicaDia2;

  function posicionarEm120EFazerFade() {
    if (!audioDia2) return;
    try {
      if (!dia2JaIniciou || audioDia2.currentTime < DIA2_INICIO_SEGUNDOS || audioDia2.ended) {
        audioDia2.currentTime = DIA2_INICIO_SEGUNDOS;
      }
    } catch (e) {
      // Ignora se ainda nao estiver pronto para seek
    }
    dia2JaIniciou = true;
    audioDia2.muted = false;
    fadeVolume(audioDia2, 0.85, 900);
  }

  function registrarDesbloqueioAoTocar() {
    if (aguardandoGesto) return;
    aguardandoGesto = true;

    function aoInteragir() {
      aguardandoGesto = false;
      window.removeEventListener('pointerdown', aoInteragir);
      window.removeEventListener('touchend', aoInteragir);
      window.removeEventListener('click', aoInteragir);
      window.removeEventListener('keydown', aoInteragir);

      if (dia2Visivel && audioDia2 && audioDia2.paused) {
        tocarMusicaDia2(false);
      }
    }

    window.addEventListener('pointerdown', aoInteragir, { once: true, passive: true });
    window.addEventListener('touchend', aoInteragir, { once: true, passive: true });
    window.addEventListener('click', aoInteragir, { once: true });
    window.addEventListener('keydown', aoInteragir, { once: true });
  }

  function tocarMusicaDia2(forcarInicio120) {
    if (!audioDia2) return;

    if (audioPrincipal && !audioPrincipal.paused) {
      audioPrincipal.pause();
    }

    if (forcarInicio120) {
      dia2JaIniciou = false;
    }

    const precisaSeek = !dia2JaIniciou || audioDia2.currentTime < DIA2_INICIO_SEGUNDOS || audioDia2.ended;

    limparFade();
    audioDia2.muted = false;
    audioDia2.volume = 0;

    if (precisaSeek && audioDia2.readyState >= 1) {
      try {
        audioDia2.currentTime = DIA2_INICIO_SEGUNDOS;
      } catch (e) {
        // fallback no loadedmetadata abaixo
      }
    }

    const promessaPlay = audioDia2.play();
    if (promessaPlay && typeof promessaPlay.then === 'function') {
      promessaPlay.then(function () {
        dia2AudioLiberado = true;
        if (audioDia2.readyState >= 1) {
          posicionarEm120EFazerFade();
        } else {
          audioDia2.addEventListener('loadedmetadata', function aoCarregar() {
            audioDia2.removeEventListener('loadedmetadata', aoCarregar);
            if (!audioDia2.paused) {
              posicionarEm120EFazerFade();
            }
          });
        }
      }).catch(function () {
        registrarDesbloqueioAoTocar();
      });
    }
  }

  // Destrava o elemento de audio silenciosamente no primeiro toque/clique em qualquer parte do site
  // para que o autoplay funcione instantaneamente ao rolar ate o Dia 2
  function liberarAudioAntecipado() {
    if (!audioDia2 || dia2AudioLiberado) return;
    desbloquearAudio();

    if (dia2Visivel) {
      tocarMusicaDia2(false);
      return;
    }

    audioDia2.muted = true;
    audioDia2.volume = 0;
    const promessa = audioDia2.play();
    if (promessa && typeof promessa.then === 'function') {
      promessa.then(function () {
        dia2AudioLiberado = true;
        if (dia2Visivel || navegandoParaDia2) {
          posicionarEm120EFazerFade();
        } else {
          audioDia2.pause();
          audioDia2.muted = false;
          if (audioDia2.readyState >= 1) {
            try {
              audioDia2.currentTime = DIA2_INICIO_SEGUNDOS;
            } catch (e) { }
          }
        }
      }).catch(function () {
        audioDia2.muted = false;
      });
    }
  }

  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(function (evt) {
    window.addEventListener(evt, liberarAudioAntecipado, { once: true, passive: true });
  });

  if (audioDia2) {
    audioDia2.addEventListener('ended', function () {
      dia2JaIniciou = false;
    });
  }

  if (secaoDia2 && audioDia2) {
    const obsDia2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          dia2Visivel = true;
          navegandoParaDia2 = false;
          if (navegandoTimer) clearTimeout(navegandoTimer);
          if (audioDia2.paused) {
            tocarMusicaDia2(false);
          }
        } else {
          dia2Visivel = false;
          if (!navegandoParaDia2) {
            pausarMusicaDia2(true);
          }
        }
      });
    }, { threshold: 0.15 });

    obsDia2.observe(secaoDia2);
  }

  function irParaSecao(targetId) {
    const alvo = document.getElementById(targetId);
    if (!alvo) return;
    desbloquearAudio();

    if (targetId === 'diario-dia-2') {
      navegandoParaDia2 = true;
      if (navegandoTimer) clearTimeout(navegandoTimer);
      navegandoTimer = setTimeout(function () {
        navegandoParaDia2 = false;
      }, 1400);
      tocarMusicaDia2(!dia2JaIniciou);
    } else {
      navegandoParaDia2 = false;
      pausarMusicaDia2(true);
    }

    alvo.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (btnIrDia2) {
    btnIrDia2.addEventListener('click', function () {
      irParaSecao('diario-dia-2');
    });
  }

  navBotoes.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const targetId = btn.dataset.target;
      if (targetId) irParaSecao(targetId);
    });
  });

  if (btnContinuar && conteudo) {
    btnContinuar.addEventListener('click', function () {
      desbloquearAudio();
      navegandoParaDia2 = false;
      pausarMusicaDia2(true);
      conteudo.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
}

// -------------------------------------------------------------
// 4. CONTADOR DE DIAS JUNTOS
// -------------------------------------------------------------
let contadorInterval = null;

function iniciarContador() {
  const elDias = document.getElementById('cnt-dias');
  const elHoras = document.getElementById('cnt-horas');
  const elMinutos = document.getElementById('cnt-minutos');
  const elSegundos = document.getElementById('cnt-segundos');

  if (!elDias) return;

  function animarNumero(el, valorFinal, duracao) {
    duracao = duracao || 1200;
    const inicio = performance.now();

    function step(agora) {
      const progresso = Math.min((agora - inicio) / duracao, 1);
      const eased = 1 - Math.pow(1 - progresso, 3);
      const atual = Math.floor(valorFinal * eased);
      el.textContent = String(atual).padStart(2, '0');

      if (progresso < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = String(valorFinal).padStart(2, '0');
      }
    }
    requestAnimationFrame(step);
  }

  function calcularTempo() {
    const agora = new Date();
    const diff = agora - CONFIG.dataInicio;

    if (diff < 0) {
      return { dias: 0, horas: 0, minutos: 0, segundos: 0 };
    }

    const segundosTotais = Math.floor(diff / 1000);
    const dias = Math.floor(segundosTotais / 86400);
    const horas = Math.floor((segundosTotais % 86400) / 3600);
    const minutos = Math.floor((segundosTotais % 3600) / 60);
    const segundos = segundosTotais % 60;

    return { dias: dias, horas: horas, minutos: minutos, segundos: segundos };
  }

  var t = calcularTempo();
  animarNumero(elDias, t.dias, 1500);
  animarNumero(elHoras, t.horas, 1200);
  animarNumero(elMinutos, t.minutos, 900);
  animarNumero(elSegundos, t.segundos, 600);

  contadorInterval = setInterval(function () {
    var t = calcularTempo();
    elDias.textContent = String(t.dias).padStart(2, '0');
    elHoras.textContent = String(t.horas).padStart(2, '0');
    elMinutos.textContent = String(t.minutos).padStart(2, '0');
    elSegundos.textContent = String(t.segundos).padStart(2, '0');
  }, 1000);
}

// -------------------------------------------------------------
// 5. REVEAL ON SCROLL (Intersection Observer)
// -------------------------------------------------------------
function iniciarRevealObserver() {
  var isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

  var opcoes = {
    threshold: isTouchDevice ? 0.1 : 0.2,
    rootMargin: '0px 0px -40px 0px',
  };

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visivel');
        observer.unobserve(entry.target);
      }
    });
  }, opcoes);

  document.querySelectorAll('.reveal, .reveal-scale').forEach(function (el) {
    observer.observe(el);
  });

  var easterSection = document.getElementById('easter-egg');
  if (easterSection) {
    var easterObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          iniciarChuvaDeChuva(true);
          easterObs.disconnect();
        }
      });
    }, { threshold: 0.3 });

    easterObs.observe(easterSection);
  }
}

// -------------------------------------------------------------
// 5.5 CHAT INSTAGRAM ANIMADO (Oi -> Apagar -> Novo Oi)
// -------------------------------------------------------------
let chatAnimadoExecutado = false;

function iniciarChatInstagram() {
  const container = document.getElementById('ig-messages-container');
  const section = document.getElementById('chat-instagram');
  const btnReplay = document.getElementById('btn-replay-chat');
  if (!container || !section) return;

  function executarAnimacaoChat() {
    container.innerHTML = ''; // Limpa mensagens anteriores

    // Passo 1: Mostra o primeiro "Oi"
    setTimeout(function () {
      const bubbleWrapper1 = document.createElement('div');
      bubbleWrapper1.className = 'ig-bubble-wrapper';
      bubbleWrapper1.id = 'ig-msg-1';
      bubbleWrapper1.innerHTML = '<div class="ig-bubble">Oi</div><span class="ig-bubble-status">Enviado</span>';
      container.appendChild(bubbleWrapper1);

      // Passo 2: Após 1.6s, inicia a animação de apagar (unsend)
      setTimeout(function () {
        bubbleWrapper1.classList.add('cancelando');

        // Após animação de apagar (500ms), remove e coloca a notificação de cancelado
        setTimeout(function () {
          bubbleWrapper1.remove();

          const notice = document.createElement('div');
          notice.className = 'ig-unsend-notice';
          notice.textContent = 'Você cancelou o envio de uma mensagem';
          container.appendChild(notice);

          // Passo 3: Após 800ms, mostra a animação de digitação
          setTimeout(function () {
            const typing = document.createElement('div');
            typing.className = 'ig-typing-dots';
            typing.id = 'ig-typing';
            typing.innerHTML = '<span></span><span></span><span></span>';
            container.appendChild(typing);

            // Passo 4: Após 1.4s de digitação, envia o novo "Oi"
            setTimeout(function () {
              typing.remove();

              const bubbleWrapper2 = document.createElement('div');
              bubbleWrapper2.className = 'ig-bubble-wrapper';
              bubbleWrapper2.innerHTML = '<div class="ig-bubble">Oi, Dona Encrenca! 💜</div><span class="ig-bubble-status">Visto • Agora</span>';
              container.appendChild(bubbleWrapper2);
            }, 1400);

          }, 800);

        }, 500);

      }, 1600);

    }, 400);
  }

  // Observer para rodar automaticamente ao rolar até a seção
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting && !chatAnimadoExecutado) {
        chatAnimadoExecutado = true;
        executarAnimacaoChat();
      }
    });
  }, { threshold: 0.3 });

  observer.observe(section);

  // Permite assistir de novo ao clicar no botão
  if (btnReplay) {
    btnReplay.addEventListener('click', function () {
      executarAnimacaoChat();
    });
  }
}

// -------------------------------------------------------------
// 5.8 INSTAGRAM STORIES ("Coisas que eu amo em você" - Imagem & Vídeo)
// -------------------------------------------------------------
let storyAtualIndex = 0;
let storyTimer = null;
let storyProgressAnim = null;
let storyPausado = false;
let storyMuted = true;
let storyDurationAtual = 4500; // 4.5s padrão por story

function iniciarStories() {
  const storiesData = CONFIG.coisasQueAmo;
  if (!storiesData || storiesData.length === 0) return;

  const elBg = document.getElementById('story-bg');
  const elVideo = document.getElementById('story-video');
  const elNum = document.getElementById('story-num');
  const elTitulo = document.getElementById('story-titulo-item');
  const elSubtitulo = document.getElementById('story-subtitulo-item');
  const elTime = document.getElementById('story-time');
  const elCounter = document.getElementById('story-counter');
  const elTouchLeft = document.getElementById('story-touch-left');
  const elTouchRight = document.getElementById('story-touch-right');
  const btnHeart = document.getElementById('btn-story-heart');
  const btnMute = document.getElementById('btn-story-mute');
  const progressBarsContainer = document.getElementById('story-progress-bars');
  const storyCard = document.getElementById('story-card');

  if (!elBg || !elTitulo) return;

  const tracks = progressBarsContainer ? progressBarsContainer.querySelectorAll('.story-progress-fill') : [];

  // Alterna mute/unmute dos vídeos
  if (btnMute) {
    function toggleMute(e) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      storyMuted = !storyMuted;
      btnMute.textContent = storyMuted ? '🔇' : '🔊';
      if (elVideo) elVideo.muted = storyMuted;
    }
    btnMute.addEventListener('click', toggleMute);
    btnMute.addEventListener('touchstart', toggleMute, { passive: false });
  }

  function exibirStory(index) {
    if (index < 0) index = 0;
    if (index >= storiesData.length) index = 0;

    storyAtualIndex = index;
    const item = storiesData[index];
    storyDurationAtual = 4500; // Reseta padrão

    // Atualiza textos
    if (elNum) elNum.textContent = '#' + item.id;
    if (elTitulo) elTitulo.textContent = item.titulo;
    if (elSubtitulo) elSubtitulo.textContent = item.subtitulo;
    if (elTime) elTime.textContent = item.tempo;
    if (elCounter) elCounter.textContent = (index + 1) + '/' + storiesData.length;

    // Detecta se é vídeo
    const srcMidia = item.media || item.imagem || '';
    const isVideo = item.tipo === 'video' ||
      srcMidia.endsWith('.mp4') ||
      srcMidia.endsWith('.webm') ||
      srcMidia.endsWith('.mov');

    if (isVideo && elVideo) {
      // MODO VÍDEO
      elBg.style.display = 'none';
      elVideo.classList.remove('oculto');
      elVideo.src = srcMidia;
      elVideo.muted = storyMuted;
      elVideo.currentTime = 0;

      elVideo.onloadedmetadata = function () {
        if (elVideo.duration && !isNaN(elVideo.duration)) {
          storyDurationAtual = elVideo.duration * 1000;
        }
        elVideo.play().catch(() => { });
        iniciarTimerStory();
      };

      elVideo.onerror = function () {
        // Fallback se o vídeo não existir
        elVideo.classList.add('oculto');
        elBg.style.display = 'block';
        elBg.style.backgroundImage = item.gradiente;
        iniciarTimerStory();
      };

      elVideo.load();
    } else {
      // MODO IMAGEM
      if (elVideo) {
        elVideo.pause();
        elVideo.classList.add('oculto');
      }
      elBg.style.display = 'block';

      const imgTest = new Image();
      imgTest.onload = function () {
        elBg.style.backgroundImage = 'url("' + srcMidia + '")';
      };
      imgTest.onerror = function () {
        elBg.style.backgroundImage = item.gradiente;
      };
      imgTest.src = srcMidia;

      iniciarTimerStory();
    }

    // Atualiza barras de progresso
    tracks.forEach((fill, i) => {
      fill.style.transition = 'none';
      if (i < index) {
        fill.classList.add('concluido');
        fill.style.width = '100%';
      } else if (i > index) {
        fill.classList.remove('concluido');
        fill.style.width = '0%';
      } else {
        fill.classList.remove('concluido');
        fill.style.width = '0%';
      }
    });
  }

  function iniciarTimerStory() {
    clearTimeout(storyTimer);
    cancelAnimationFrame(storyProgressAnim);

    if (storyPausado) return;

    const fillAtual = tracks[storyAtualIndex];
    if (!fillAtual) return;

    const startTime = performance.now();

    function step(agora) {
      if (storyPausado) return;
      const decorrido = agora - startTime;
      const pct = Math.min((decorrido / storyDurationAtual) * 100, 100);
      fillAtual.style.width = pct + '%';

      if (decorrido < storyDurationAtual) {
        storyProgressAnim = requestAnimationFrame(step);
      } else {
        proximoStory();
      }
    }

    storyProgressAnim = requestAnimationFrame(step);
  }

  function proximoStory() {
    if (storyAtualIndex + 1 < storiesData.length) {
      exibirStory(storyAtualIndex + 1);
    } else {
      exibirStory(0);
    }
  }

  function storyAnterior() {
    if (storyAtualIndex > 0) {
      exibirStory(storyAtualIndex - 1);
    } else {
      exibirStory(0);
    }
  }

  // Toque nas zonas esquerda / direita
  if (elTouchRight) {
    elTouchRight.addEventListener('click', proximoStory);
  }
  if (elTouchLeft) {
    elTouchLeft.addEventListener('click', storyAnterior);
  }

  // Botão de coração (Cria animação de explosão de corações ❤️)
  if (btnHeart) {
    btnHeart.addEventListener('click', function () {
      const heartPop = document.createElement('span');
      heartPop.className = 'story-heart-pop';
      heartPop.textContent = ['❤️', '💖', '💜', '😍', '✨'][Math.floor(Math.random() * 5)];
      if (storyCard) storyCard.appendChild(heartPop);

      setTimeout(() => heartPop.remove(), 1000);
    });
  }

  // Observer para iniciar stories quando a seção aparecer no scroll
  const sectionStories = document.getElementById('stories');
  if (sectionStories) {
    let executado = false;
    const obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !executado) {
          executado = true;
          exibirStory(0);
        }
      });
    }, { threshold: 0.2 });

    obs.observe(sectionStories);
  }
}

// -------------------------------------------------------------
// 6. PLAYER DE MUSICA - PLAYLIST COM 3 FAIXAS
// -------------------------------------------------------------
let playerIniciado = false;
let faixaAtual = 0;

function iniciarPlayer() {
  if (playerIniciado) return;
  playerIniciado = true;

  var audio = document.getElementById('audio');
  var btnPlay = document.getElementById('player-btn-play');
  var btnAnterior = document.getElementById('player-btn-anterior');
  var btnProxima = document.getElementById('player-btn-proxima');
  var iconePlay = document.getElementById('player-play-icone');
  var disco = document.getElementById('player-disco');
  var barra = document.getElementById('player-progresso-barra');
  var tempoAtual = document.getElementById('player-tempo-atual');
  var tempoTotal = document.getElementById('player-tempo-total');
  var elTitulo = document.getElementById('player-titulo');
  var elArtista = document.getElementById('player-artista');
  var progressoEl = document.querySelector('.player-progresso');
  var dotsContainer = document.getElementById('player-faixas');
  var infoContainer = document.querySelector('.player-info');

  if (!audio || !btnPlay) return;

  var playlist = CONFIG.playlist;

  // Carregar uma faixa pelo indice
  function carregarFaixa(indice, autoPlay) {
    var faixa = playlist[indice];
    if (!faixa) return;

    faixaAtual = indice;

    if (infoContainer) infoContainer.classList.add('trocando');

    setTimeout(function () {
      audio.querySelector('source').src = faixa.src;
      audio.load();

      if (elTitulo) elTitulo.textContent = faixa.titulo;
      if (elArtista) elArtista.textContent = faixa.artista;

      if (barra) barra.style.width = '0%';
      if (tempoAtual) tempoAtual.textContent = '0:00';
      if (tempoTotal) tempoTotal.textContent = '0:00';

      atualizarDots();

      if (infoContainer) infoContainer.classList.remove('trocando');

      if (autoPlay) {
        // Espera o audio estar pronto antes de dar play
        audio.addEventListener('canplay', function onCanPlay() {
          audio.removeEventListener('canplay', onCanPlay);
          tentarPlay();
        });
      }
    }, 200);
  }

  // Atualiza as bolinhas indicadoras
  function atualizarDots() {
    if (!dotsContainer) return;
    var dots = dotsContainer.querySelectorAll('.player-faixa-dot');
    dots.forEach(function (dot, i) {
      if (i === faixaAtual) {
        dot.classList.add('ativa');
      } else {
        dot.classList.remove('ativa');
      }
    });
  }

  // Proxima faixa
  function proximaFaixa() {
    var proximoIndice = (faixaAtual + 1) % playlist.length;
    var estavaTocando = !audio.paused;
    audio.pause();
    carregarFaixa(proximoIndice, estavaTocando);
  }

  // Faixa anterior
  function faixaAnterior() {
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    var anteriorIndice = (faixaAtual - 1 + playlist.length) % playlist.length;
    var estavaTocando = !audio.paused;
    audio.pause();
    carregarFaixa(anteriorIndice, estavaTocando);
  }

  // Ir para faixa especifica (clique no dot)
  function irParaFaixa(indice) {
    if (indice === faixaAtual) return;
    var estavaTocando = !audio.paused;
    audio.pause();
    carregarFaixa(indice, estavaTocando);
  }

  // Formata mm:ss
  function formatarTempo(segundos) {
    if (isNaN(segundos)) return '0:00';
    var m = Math.floor(segundos / 60);
    var s = Math.floor(segundos % 60);
    return m + ':' + String(s).padStart(2, '0');
  }

  // Tenta dar play
  async function tentarPlay() {
    try {
      await audio.play();
    } catch (err) {
      console.warn('[Player] Falha ao iniciar play:', err.message);
    }
  }

  // Atualiza estado visual
  function atualizarEstadoVisual() {
    var tocando = !audio.paused;
    iconePlay.textContent = tocando ? '\u23F8' : '\u25B6';
    iconePlay.style.marginLeft = tocando ? '0' : '3px';

    if (disco) {
      if (tocando) {
        disco.classList.add('girando');
      } else {
        disco.classList.remove('girando');
      }
    }
  }

  // Toggle play/pause
  function togglePlay() {
    if (audio.paused) {
      tentarPlay();
    } else {
      audio.pause();
    }
  }

  // --- Event Listeners ---

  btnPlay.addEventListener('click', togglePlay);

  if (btnAnterior) {
    btnAnterior.addEventListener('click', faixaAnterior);
  }

  if (btnProxima) {
    btnProxima.addEventListener('click', proximaFaixa);
  }

  if (dotsContainer) {
    dotsContainer.addEventListener('click', function (e) {
      var dot = e.target.closest('.player-faixa-dot');
      if (!dot) return;
      var indice = parseInt(dot.dataset.index, 10);
      if (!isNaN(indice)) irParaFaixa(indice);
    });
  }

  audio.addEventListener('play', function () {
    if (typeof pausarMusicaDia2Global === 'function') {
      pausarMusicaDia2Global(false);
    }
    atualizarEstadoVisual();
  });
  audio.addEventListener('pause', atualizarEstadoVisual);

  // Quando a musica termina, avanca para a proxima
  audio.addEventListener('ended', function () {
    proximaFaixa();
  });

  // Barra de progresso
  audio.addEventListener('timeupdate', function () {
    if (!audio.duration) return;
    var pct = (audio.currentTime / audio.duration) * 100;
    if (barra) barra.style.width = pct + '%';
    if (tempoAtual) tempoAtual.textContent = formatarTempo(audio.currentTime);
  });

  audio.addEventListener('loadedmetadata', function () {
    if (tempoTotal) tempoTotal.textContent = formatarTempo(audio.duration);
  });

  // Clique na barra de progresso para seek
  if (progressoEl) {
    progressoEl.addEventListener('click', function (e) {
      if (!audio.duration) return;
      var rect = progressoEl.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var pct = x / rect.width;
      audio.currentTime = pct * audio.duration;
    });

    progressoEl.addEventListener('touchstart', function (e) {
      if (!audio.duration) return;
      var rect = progressoEl.getBoundingClientRect();
      var touch = e.touches[0];
      var x = touch.clientX - rect.left;
      var pct = x / rect.width;
      audio.currentTime = pct * audio.duration;
    }, { passive: true });
  }

  // Carrega a primeira faixa pronta para tocar quando o usuario der play
  carregarFaixa(0, false);
}

// -------------------------------------------------------------
// 7. CHUVA DE CORACOES (Easter Egg)
// -------------------------------------------------------------
let chuvainiciada = false;

function iniciarChuvaDeChuva(ativar) {
  if (!ativar || chuvainiciada) return;
  chuvainiciada = true;

  var container = document.getElementById('coracao-chuva');
  if (!container) return;

  var emojis = ['\uD83D\uDC9C', '\u2728', '\uD83C\uDF38', '\uD83D\uDCAB', '\uD83C\uDF19', '\u2B50'];
  var total = window.innerWidth < 400 ? 12 : 20;

  for (var i = 0; i < total; i++) {
    var el = document.createElement('span');
    el.classList.add('coracao-queda');
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];

    var left = Math.random() * 100;
    var duracao = 4 + Math.random() * 5;
    var delay = Math.random() * 5;
    var tamanho = 0.8 + Math.random() * 1.2;

    el.style.cssText =
      'left: ' + left + '%;' +
      'font-size: ' + tamanho + 'rem;' +
      'animation-duration: ' + duracao + 's;' +
      'animation-delay: ' + delay + 's;' +
      'animation-iteration-count: infinite;' +
      'opacity: 0;';

    container.appendChild(el);
  }
}

// -------------------------------------------------------------
// 8. BOTAO REINICIAR (volta ao topo)
// -------------------------------------------------------------
function iniciarBtnReiniciar() {
  var btn = document.getElementById('btn-reiniciar');
  if (!btn) return;

  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// -------------------------------------------------------------
// 8.5 ANIMAÇÃO DO UNIVERSO - BURACO NEGRO ORIGINKIT (BlackHole)
// -------------------------------------------------------------
function iniciarUniversoCanvas() {
  var canvas = document.getElementById('universo-canvas');
  var fgCanvas = document.getElementById('universo-fg-canvas');
  if (!canvas || !fgCanvas) return;

  var ctx = canvas.getContext('2d');
  var fgCtx = fgCanvas.getContext('2d');
  if (!ctx || !fgCtx) return;

  var container = canvas.parentElement;
  if (!container) return;

  // Defaults & Constants da Originkit
  var showCenter = true;
  var voidRadius = 45;
  var voidX = 50; // % em relação ao canvas
  var voidY = 50; // % em relação ao canvas
  var particleCount = window.innerWidth < 480 ? 700 : 1200;
  var particleSize = 1.8; // Partículas com brilho nítido
  var colors = ["#ffffff", "#e0b0ff", "#b388ff", "#ffd700", "#d4a5c9", "#9b72aa"];
  var outerRadiusPct = 85; // Disco amplo expandido
  var tilt = 22;
  var tiltSideway = 160;
  var trailRaw = 45;
  var trailAlpha = Math.max(0.02, 1 - (Math.max(0, trailRaw) / 50) * 0.98); // 0.11 (fading trails)
  var orbitSpeed = 4.5;
  var pullSpeedRaw = 0;
  var pullSpeed = Math.max(0, pullSpeedRaw) / 2;
  var perspective = 1300;
  var voidColor = "#000000";

  var width = container.clientWidth || 600;
  var height = container.clientHeight || 600;

  function getOuterRad(w) {
    var maxR = w / 2;
    var pct = Math.max(0, Math.min(100, outerRadiusPct)) / 100;
    return voidRadius + pct * (maxR - voidRadius);
  }

  var particles = [];

  function initParticles(w) {
    var outerRad = getOuterRad(w);
    var pts = [];
    for (var i = 0; i < particleCount; i++) {
      var radius = voidRadius + Math.pow(Math.random(), 2) * (outerRad - voidRadius);
      pts.push({
        angle: Math.random() * Math.PI * 2,
        radius: radius,
        height: (Math.random() - 0.5) * 16,
        speedOffset: 0.75 + Math.random() * 0.5,
        colorIdx: Math.floor(Math.random() * colors.length)
      });
    }
    particles = pts;
  }

  function resize() {
    var rect = container.getBoundingClientRect();
    width = rect.width || container.clientWidth || 600;
    height = rect.height || container.clientHeight || 600;

    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    fgCanvas.width = width * dpr;
    fgCanvas.height = height * dpr;
    fgCanvas.style.width = width + 'px';
    fgCanvas.style.height = height + 'px';

    initParticles(width);
  }

  resize();
  window.addEventListener('resize', resize);

  var lastTime = performance.now();

  function draw(now) {
    var dt = Math.min((now - lastTime) / 16.667, 3);
    lastTime = now;

    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.globalAlpha = 1.0;
    fgCtx.globalAlpha = 1.0;

    // Fade do rastro do canvas principal
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0, 0, 0, ' + trailAlpha + ')';
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'source-over';

    // Fade do rastro do canvas frontal
    fgCtx.globalCompositeOperation = 'destination-out';
    fgCtx.fillStyle = 'rgba(0, 0, 0, ' + trailAlpha + ')';
    fgCtx.fillRect(0, 0, width, height);
    fgCtx.globalCompositeOperation = 'source-over';

    var outerRad = getOuterRad(width);
    var voidCx = (voidX / 100) * width;
    var voidCy = (voidY / 100) * height;

    var tiltRad = (tilt * Math.PI) / 180;
    var tiltSidewayRad = (tiltSideway * Math.PI) / 180;

    var backgroundParticles = [];
    var foregroundParticles = [];

    for (var i = 0; i < particles.length; i++) {
      var pt = particles[i];

      var speedFactor = Math.sqrt(voidRadius / Math.max(pt.radius, 10));
      var localOrbitSpeed = orbitSpeed * speedFactor * pt.speedOffset;
      var localPullSpeed = pullSpeed * speedFactor * pt.speedOffset;

      pt.angle += localOrbitSpeed * 0.012 * dt;
      pt.radius -= localPullSpeed * dt;

      if (pt.radius < voidRadius) {
        pt.radius = voidRadius + 0.7 * (outerRad - voidRadius) + Math.random() * 0.3 * (outerRad - voidRadius);
        pt.angle = Math.random() * Math.PI * 2;
        pt.height = (Math.random() - 0.5) * 16;
        continue;
      }

      var cosA = Math.cos(pt.angle);
      var sinA = Math.sin(pt.angle);

      var x_base = pt.radius * cosA;
      var y_base = pt.height;
      var z_base = pt.radius * sinA;

      var x1 = x_base;
      var y1 = y_base * Math.cos(tiltRad) + z_base * Math.sin(tiltRad);
      var z1 = -y_base * Math.sin(tiltRad) + z_base * Math.cos(tiltRad);

      var x3d = x1 * Math.cos(tiltSidewayRad) - y1 * Math.sin(tiltSidewayRad);
      var y3d = x1 * Math.sin(tiltSidewayRad) + y1 * Math.cos(tiltSidewayRad);
      var z3d = z1;

      var scale = perspective / (perspective + z3d);
      var px = voidCx + x3d * scale;
      var py = voidCy + y3d * scale;

      if (px < -30 || px > width + 30 || py < -30 || py > height + 30) continue;

      var pSize = Math.max(0.3, particleSize * scale);
      var alpha = Math.max(0.35, 1 - ((z3d + outerRad) / (2 * outerRad)) * 0.45);
      var color = colors[pt.colorIdx % colors.length];

      var projectedPt = {
        x: px,
        y: py,
        size: pSize,
        alpha: alpha,
        z: z3d,
        color: color
      };

      if (z3d >= 0) {
        backgroundParticles.push(projectedPt);
      } else {
        foregroundParticles.push(projectedPt);
      }
    }

    backgroundParticles.sort(function (a, b) { return b.z - a.z; });
    foregroundParticles.sort(function (a, b) { return b.z - a.z; });

    // Step A: Partículas de Fundo
    for (var a = 0; a < backgroundParticles.length; a++) {
      var bp = backgroundParticles[a];
      ctx.globalAlpha = bp.alpha;
      ctx.fillStyle = bp.color;
      ctx.beginPath();
      ctx.arc(bp.x, bp.y, bp.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;

    // Step B: Esfera 3D do Buraco Negro (Event Horizon)
    if (showCenter) {
      var sphereGrad = ctx.createRadialGradient(
        voidCx - voidRadius * 0.25,
        voidCy - voidRadius * 0.3,
        voidRadius * 0.05,
        voidCx,
        voidCy,
        voidRadius
      );
      sphereGrad.addColorStop(0, 'rgba(8, 8, 8, 1)');
      sphereGrad.addColorStop(0.65, 'rgba(0, 0, 0, 1)');
      sphereGrad.addColorStop(0.92, 'rgba(18, 18, 18, 1)');
      sphereGrad.addColorStop(1, 'rgba(18, 18, 18, 0.9)');

      ctx.globalAlpha = 1.0;
      ctx.fillStyle = sphereGrad;
      ctx.beginPath();
      ctx.arc(voidCx, voidCy, voidRadius, 0, Math.PI * 2);
      ctx.fill();

      // Rim light (Borda luminosa)
      var rimGrad = ctx.createRadialGradient(
        voidCx,
        voidCy,
        voidRadius * 0.88,
        voidCx,
        voidCy,
        voidRadius * 1.02
      );
      rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      rimGrad.addColorStop(0.6, 'rgba(180, 180, 200, 0.06)');
      rimGrad.addColorStop(0.85, 'rgba(180, 180, 200, 0.12)');
      rimGrad.addColorStop(1, 'rgba(180, 180, 200, 0)');
      ctx.globalAlpha = 1.0;
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.arc(voidCx, voidCy, voidRadius * 1.02, 0, Math.PI * 2);
      ctx.fill();
    }

    // Step C: Partículas em Primeiro Plano
    for (var c = 0; c < foregroundParticles.length; c++) {
      var fp = foregroundParticles[c];
      fgCtx.globalAlpha = fp.alpha;
      fgCtx.fillStyle = fp.color;
      fgCtx.beginPath();
      fgCtx.arc(fp.x, fp.y, fp.size, 0, Math.PI * 2);
      fgCtx.fill();
    }
    fgCtx.globalAlpha = 1.0;

    requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
}

// -------------------------------------------------------------
// 9. INICIALIZACAO GERAL
// -------------------------------------------------------------
function init() {
  iniciarAbertura();
  iniciarContador();
  iniciarRevealObserver();
  iniciarChatInstagram();
  iniciarStories();
  iniciarPlayer();
  iniciarUniversoCanvas();
  iniciarBtnReiniciar();

  console.log(
    '%c\uD83D\uDC9C Feito com todo o amor do mundo para a Dona Encrenca \uD83D\uDC9C',
    'color: #9B72AA; font-family: serif; font-size: 14px; font-style: italic; padding: 4px;'
  );
}

// Aguarda o DOM estar pronto
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
