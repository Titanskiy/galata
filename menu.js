/* Galata — карусель блюд в стиле Selva:
   центральное блюдо крупно, соседние маленькие и приглушённые по бокам,
   при переключении тарелки едут по дуге и поворачиваются. */
(() => {
  const DISHES = [
    { img: 'img/dishes/v2/01-mojito.webp',  cat: 'Лимонад', name: 'Мохито классический', v: '300 мл', p: '200',
      desc: 'Свежий лайм, мята и колотый лёд. Освежающий, безалкогольный.' },
    { img: 'img/dishes/v2/02-soup.webp',    cat: 'Суп', name: 'Чечевичный крем-суп', p: '380',
      desc: 'Чечевица, лук, морковь и перец чили. Подаётся с кинзой и долькой лимона.' },
    { img: 'img/dishes/v2/03-steak.webp',   cat: 'Горячее', name: 'Стейк из говядины',
      desc: 'Говядина в глазури с кунжутом, печёный картофель, томаты черри и микрозелень.' },
    { img: 'img/dishes/v2/04-burgers.webp', cat: 'Лёгкий перекус', name: 'Мини чизбургер', p: '450',
      desc: 'Два бургера с говядиной на подрумяненной булочке, картофель фри и фирменный соус.' },
    { img: 'img/dishes/v2/05-fondant.webp', cat: 'Десерт', name: 'Шоколадный фондан', p: '380',
      desc: 'Тёплый фондан с жидким центром, ванильное мороженое и свежие ягоды.' },
  ];

  const N = DISHES.length;
  const track = document.getElementById('track');
  const info = document.querySelector('.info');
  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, '0');
  let active = 0, busy = false;

  const els = DISHES.map((d, i) => {
    const el = document.createElement('div');
    el.className = 'dish';
    el.innerHTML = `<img src="${d.img}" alt="${d.name}" ${i ? 'loading="lazy"' : ''} draggable="false">`;
    el.addEventListener('click', () => { const off = rel(i); if (off) go(active + off); });
    track.appendChild(el);
    return el;
  });
  $('total').textContent = pad(N);

  // относительная позиция блюда к активному: -2..2
  const rel = i => { let o = i - active; if (o > N / 2) o -= N; if (o < -N / 2) o += N; return o; };

  function layout() {
    const side = getComputedStyle(document.getElementById('stage')).getPropertyValue('--side').trim();
    els.forEach((el, i) => {
      const o = rel(i), a = Math.abs(o);
      const s = el.style;
      s.setProperty('--x', `calc(${side} * ${o === 0 ? 0 : Math.sign(o) * (a === 1 ? 1 : 1.55)})`);
      s.setProperty('--s', a === 0 ? 1 : a === 1 ? .36 : .2);
      s.setProperty('--r', `${o * 55}deg`);
      s.setProperty('--o', a === 0 ? 1 : a === 1 ? .32 : 0);
      s.setProperty('--b', a === 0 ? 1 : .55);
      s.setProperty('--bl', a === 0 ? '0px' : '1px');
      s.zIndex = 10 - a;
      el.classList.toggle('side', a === 1);
      el.setAttribute('aria-hidden', a !== 0);
    });
  }

  function text() {
    const d = DISHES[active];
    $('dishNum').textContent = pad(active + 1);
    $('dishCat').textContent = d.cat;
    $('dishName').textContent = d.name;
    $('dishDesc').textContent = d.desc;
    $('dishPrice').innerHTML = d.p ? `${d.v ? `<span class="w">${d.v.toUpperCase().replace(' ', '')} /</span> ` : ''}<b>${d.p}Р</b>` : '';
    $('cur').textContent = pad(active + 1);
    $('bar').style.width = `${(active + 1) / N * 100}%`;
  }

  function go(n) {
    if (busy) return;
    busy = true; setTimeout(() => busy = false, 650);
    active = (n + N) % N;
    layout();
    info.classList.add('out');
    setTimeout(() => { text(); info.classList.remove('out'); }, 380);
  }

  $('prev').addEventListener('click', () => go(active - 1));
  $('next').addEventListener('click', () => go(active + 1));
  addEventListener('keydown', e => {
    const r = document.getElementById('menu').getBoundingClientRect();
    if (r.top > innerHeight * .5 || r.bottom < innerHeight * .5) return;
    if (e.key === 'ArrowRight') go(active + 1);
    if (e.key === 'ArrowLeft') go(active - 1);
  });

  // свайп / перетаскивание
  const stage = document.getElementById('stage');
  let x0 = null;
  stage.addEventListener('pointerdown', e => { x0 = e.clientX; });
  addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) go(active + (dx < 0 ? 1 : -1));
  });

  addEventListener('resize', layout);
  layout(); text();

  // шапка становится плотной после первого экрана
  const top = document.getElementById('top');
  const onScroll = () => top.classList.toggle('solid', scrollY > innerHeight * .7);
  onScroll(); addEventListener('scroll', onScroll, { passive: true });
})();
