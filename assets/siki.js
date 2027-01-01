(() => {
  'use strict';
  const media = new URL('siki/', document.currentScript.src);
  const entries = [
    ['자', '쥐', 'rat', '잔머리 굴릴 시간에 딱 하나만 파.'],
    ['축', '소', 'ox', '버틴 값은 나온다. 딴짓만 마.'],
    ['인', '호랑이', 'tiger', '힘 빼. 올해는 머리로 이겨.'],
    ['묘', '토끼', 'rabbit', '착한 척 금지. 네 몫부터 챙겨.'],
    ['진', '용', 'dragon', '판 커졌다. 겁먹지 말고 올라타.'],
    ['사', '뱀', 'snake', '눈치만 보지 말고 그냥 질러.'],
    ['오', '말', 'horse', '달리긴 잘해. 브레이크만 챙겨.'],
    ['미', '양', 'sheep', '네 해잖아. 큰소리 좀 내고 다녀.'],
    ['신', '원숭이', 'monkey', '다 잘할 필요 없어. 돈 되는 것만 해.'],
    ['유', '닭', 'rooster', '잔소리 말고 지갑부터 지켜.'],
    ['술', '개', 'dog', '퍼주지 마. 올해는 받는 해다.'],
    ['해', '돼지', 'pig', '복 굴러온다. 문이나 잘 열어 둬.']
  ];
  const make = (tag, cls, copy) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (copy) node.textContent = copy;
    return node;
  };
  const url = name => new URL(name, media).href;

  function scene(variant, lines) {
    const group = make('div', 'siki-scene siki-' + variant);
    const bubble = make('p', 'siki-bubble');
    for (const line of lines) bubble.append(make('span', '', line));
    const portrait = make('img', 'siki-portrait');
    portrait.alt = '';
    portrait.width = 864;
    portrait.height = 1152;
    portrait.src = url(variant === 'home' ? 'siki-3d-2d-running.jpg' : variant === 'plan' ? 'siki-price.gif' : 'siki-3d-ending-clean.png');
    group.append(bubble, portrait);
    return group;
  }

  function ending(host, branch) {
    const index = entries.findIndex(entry => entry[0] === branch);
    if (!host || index === -1) return;
    const [, animal, slug, copy] = entries[index];
    const card = make('section', 'siki-ending-card');
    card.setAttribute('aria-labelledby', 'siki-ending-title');
    const heading = make('h2', '', '[ 2027 ' + animal + '띠 ]');
    heading.id = 'siki-ending-title';
    const art = scene('ending', [copy]);
    // The original rat clip contains its own speech balloon. Preserve the media file,
    // but keep the new single-balloon ending consistent across all twelve signs.

    const audio = make('audio');
    audio.preload = 'none';
    audio.src = url('siki-' + String(index + 1).padStart(2, '0') + '-' + slug + '.mp3');
    const button = make('button', 'siki-sound', '🔇 소리 꺼짐 · 누르면 켜져요');
    button.type = 'button';
    button.setAttribute('aria-pressed', 'false');
    const status = make('p', 'siki-audio-status');
    status.setAttribute('role', 'status');
    status.hidden = true;
    const update = playing => {
      button.textContent = playing ? '🔊 소리 켜짐 · 누르면 꺼져요' : '🔇 소리 꺼짐 · 누르면 켜져요';
      button.setAttribute('aria-pressed', String(playing));
    };
    audio.addEventListener('play', () => update(true));
    for (const event of ['pause', 'ended', 'error']) audio.addEventListener(event, () => update(false));
    button.addEventListener('click', async () => {
      if (!audio.paused) {
        audio.pause();
        return;
      }
      status.hidden = true;
      try { await audio.play(); }
      catch (error) {
        if (error.name === 'AbortError') return;
        update(false);
        status.textContent = '소리를 재생할 수 없습니다. 다시 눌러 주세요.';
        status.hidden = false;
      }
    });
    card.append(make('p', 'siki-kicker', '도사님의 마지막 한마디'), heading, art, button, status, audio);
    host.replaceChildren(card);
    host.hidden = false;
  }

  window.SajuSiki = { scene, ending };
})();