// Every move is a visible button. The example solution is used for coaching,
// never to restrict puzzles with several valid constructions.
const LEGEND_LESSONS = (() => {
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const sum = (xs) => xs.reduce((a, b) => a + b, 0);
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  const match = (a, b) => a.length === b.length && b.every((x) => a.includes(x));
  const xy = (i, w) => [i % w, Math.floor(i / w)];
  const coord = (i, w) => String.fromCharCode(65 + (i % w)) + (1 + Math.floor(i / w));
  function adjacent(i, j, w) {
    const [x, y] = xy(i, w),
      [u, v] = xy(j, w);
    return Math.abs(x - u) + Math.abs(y - v) === 1;
  }
  function mix(values, seed) {
    const a = values.slice();
    for (let i = a.length - 1; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const j = seed % (i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return same(a, values) ? a.reverse() : a;
  }
  function button(value, body, label = '', cls = '', pressed, disabled = false) {
    return `<button type="button" data-lmove="${value}" class="ls-piece ${cls}"
      ${label ? `aria-label="${label}"` : ''} ${pressed === undefined ? '' : `aria-pressed="${pressed}"`} ${disabled ? 'disabled' : ''}>${body}</button>`;
  }
  const row = (content, cls = '') => `<div class="ls-row ${cls}">${content}</div>`;
  const line = (content) => `<div class="ls-line">${content}</div>`;
  const board = (w, content, cls = '') =>
    `<div class="ls-board ${cls}" style="--cols:${w}">${content}</div>`;
  const tray = (content) => row(content, 'ls-tray');
  const svg = (content, view = '0 0 32 32') =>
    `<svg viewBox="${view}" aria-hidden="true">${content}</svg>`;
  const stone = svg(
    '<path fill="#658597" d="M1 8 8 2h22v22l-7 6H1z"/><path fill="#b9ced0" d="M1 8 8 2h22l-7 6z"/><path fill="#92abad" d="M1 8h22v22H1z"/><path stroke="#e8e9d8" stroke-width="2" fill="none" d="M3 19v-9h13"/><path fill="#566a78" d="m13 30 4-6-4-3 5-6-2 6 4 3-3 6z"/>',
  );
  const lantern = svg(
    '<path stroke="#ffce73" stroke-width="3" fill="none" d="M11 8a5 5 0 0 1 10 0"/><path fill="#995438" stroke="#ffe98b" stroke-width="2" d="M7 9h18l-3 14 4 5H6l4-5z"/><path fill="#fff49e" d="M11 12h10v10H11z"/>',
  );

  function golem(l, v) {
    const patterns = [
      ['11/01', '01/11', '11/10'],
      ['01/11/10', '10/11/01', '01/01/11'],
      ['011/110/010', '001/111/101', '011/111/001'],
      ['001/111/011/010', '011/101/111/100', '011/111/010/011'],
      ['011/101/111/001/011', '001/111/011/110/100', '011/110/101/011/010'],
    ][l - 1][v].split('/');
    const w = patterns[0].length,
      left = patterns.join(''),
      cells = range(left.length);
    const solution = cells.filter((i) => patterns[Math.floor(i / w)][w - 1 - (i % w)] === '1');
    return {
      title: 'Le corps du golem',
      story: 'Pose les pierres à droite, comme dans un miroir. Touche encore pour enlever.',
      hints: [
        'Compare une ligne à la fois, depuis le trait doré.',
        'Une pierre près du trait garde sa place près du trait, de l’autre côté.',
      ],
      explain:
        'Le reflet garde la même distance au trait. De haut en bas, pose les pierres en ' +
        solution.map((i) => coord(i, w)).join(', ') +
        '.',
      solution,
      toggle: true,
      render: (a) =>
        row(
          board(
            w,
            cells
              .map(
                (i) =>
                  `<span aria-label="Modèle, ${coord(i, w)}, ${left[i] === '1' ? 'pierre' : 'vide'}">${left[i] === '1' ? stone : ''}</span>`,
              )
              .join(''),
          ) +
            '<div class="ls-axis"></div>' +
            board(
              w,
              cells
                .map((i) =>
                  button(
                    i,
                    `<small>${coord(i, w)}</small>${a.includes(i) ? stone : ''}`,
                    coord(i, w) + ' ' + (a.includes(i) ? 'pierre' : 'vide'),
                    '',
                    a.includes(i),
                  ),
                )
                .join(''),
            ),
          'ls-mirror',
        ) + line('Modèle &nbsp; ◆ &nbsp; Ton reflet · ' + a.length + ' / ' + solution.length),
    };
  }

  function skeleton(l, v) {
    const w = l < 4 ? 3 : 4,
      n = [2, 1, 2, 2, 3][l - 1];
    const rows = range(n).map((i) => (v + i) % w),
      cols = l === 1 ? [] : range(n).map((i) => (2 * v + w - 1 - i) % w);
    const solution = rows.map((r, i) => r * w + (cols[i] ?? 1));
    const barred = l < 4 ? [] : rows.map((r, i) => r * w + cols[(i + 1) % n]);
    const beams = [
      ...rows.map((y) => range(w).map((x) => y * w + x)),
      ...cols.map((x) => range(w).map((y) => y * w + x)),
    ];
    const cell = (i, a) => {
      const wall = a.includes(i),
        live = beams.filter(
          (b) => b.includes(i) && !b.slice(0, b.indexOf(i)).some((j) => a.includes(j)),
        );
      const arrows = live.map((b) => (b[1] - b[0] === 1 ? '→' : '↓')).join('');
      return button(
        i,
        `<small>${coord(i, w)}</small>${wall ? stone : barred.includes(i) ? '×' : arrows || '·'}`,
        coord(i, w) + (wall ? ' mur' : (barred.includes(i) ? ' interdit' : '') + ' ' + arrows),
        live.length ? 'ls-beam' : '',
        wall,
        barred.includes(i),
      );
    };
    return {
      title: 'Les flèches du squelette',
      story: `Bloque toutes les flèches avec ${n} ${n === 1 ? 'mur' : 'murs'}. ${barred.length ? 'Les croix laissent passer les flèches.' : ''}`,
      hints: [
        'Une flèche file tout droit. Un mur arrête ce qui arrive sur sa case.',
        cols.length
          ? 'Un mur au croisement peut arrêter deux flèches.'
          : 'Cherche les deux lignes où passent les flèches.',
      ],
      explain:
        'Par exemple, place les murs en ' +
        solution.map((i) => coord(i, w)).join(' et ') +
        '. Chaque flèche rencontre un mur.',
      solution,
      toggle: true,
      check: (a) =>
        a.length === n &&
        a.every((i) => i >= 0 && i < w * w && !barred.includes(i)) &&
        beams.every((b) => b.some((i) => a.includes(i))),
      render: (a) =>
        board(
          w + 1,
          '<i></i>' +
            range(w)
              .map((x) => `<i>${cols.includes(x) ? '↓' : ''}</i>`)
              .join('') +
            range(w)
              .map(
                (y) =>
                  `<i>${rows.includes(y) ? '→' : ''}</i>` +
                  range(w)
                    .map((x) => cell(y * w + x, a))
                    .join(''),
              )
              .join(''),
          'ls-arrows',
        ) +
        line(
          `Murs · ${a.length} / ${n} &nbsp; Flèches arrêtées · ${beams.filter((b) => b.some((i) => a.includes(i))).length} / ${beams.length}`,
        ),
    };
  }

  function zombie(l, v) {
    const w = l < 3 ? 4 : 5;
    const path = [
      [4, 5, 6],
      [0, 1, 5, 9, 10],
      [0, 5, 10, 11, 12, 7],
      [0, 1, 2, 7, 12, 11, 16, 15],
      [0, 1, 6, 11, 10, 15, 20, 21, 22],
    ][l - 1].map((i) => [i, w * w - 1 - i, (i % w) * w + w - 1 - Math.floor(i / w)][v]);
    const solution = path.filter((_, i) => i % 3 === 1);
    const wet = l < 4 ? [] : [path[2], path[5]];
    const lit = (a, i) => a.some((j) => j === i || adjacent(i, j, w));
    return {
      title: 'Le sentier du zombie',
      story: `Éclaire toutes les dalles avec ${solution.length} ${l === 1 ? 'lanterne' : 'lanternes'}. ${wet.length ? 'Ne pose rien sur l’eau ≈.' : ''}`,
      hints: [
        'Chaque lampe éclaire sa dalle et ses voisines par un côté.',
        'Commence près du bout du chemin. Une lampe sur la deuxième dalle éclaire aussi la première.',
      ],
      explain:
        'Les coins ne se touchent pas par un côté. Essaie ' +
        solution.map((i) => coord(i, w)).join(' puis ') +
        '.',
      solution,
      toggle: true,
      check: (a) =>
        a.length === solution.length &&
        a.every((i) => path.includes(i) && !wet.includes(i)) &&
        path.every((i) => lit(a, i)),
      render: (a) =>
        board(
          w,
          range(w * w)
            .map((i) =>
              !path.includes(i)
                ? '<span class="ls-hedge"></span>'
                : button(
                    i,
                    `<small>${coord(i, w)}</small>${a.includes(i) ? lantern : wet.includes(i) ? '≈' : lit(a, i) ? '✧' : '·'}`,
                    coord(i, w) +
                      (wet.includes(i) ? ' eau' : '') +
                      (lit(a, i) ? ' éclairée' : ' sombre'),
                    lit(a, i) ? 'ls-lit' : '',
                    a.includes(i),
                    wet.includes(i),
                  ),
            )
            .join(''),
        ) +
        line(
          `Lampes · ${a.length} / ${solution.length} &nbsp; Dalles éclairées · ${path.filter((i) => lit(a, i)).length} / ${path.length}`,
        ),
    };
  }

  function spider(l, v) {
    const w = l < 4 ? 3 : 4;
    const solution = [
      [
        [0, 2, 6],
        [0, 2, 8],
        [1, 8, 6],
      ],
      [
        [0, 1, 4, 3],
        [1, 2, 5, 4],
        [0, 2, 8, 6],
      ],
      [
        [0, 2, 5, 3],
        [0, 1, 7, 6],
        [1, 5, 7, 3],
      ],
      [
        [0, 2, 7, 13, 8],
        [1, 7, 15, 12, 4],
        [2, 7, 11, 13, 4],
      ],
      [
        [1, 2, 7, 14, 13, 4],
        [0, 3, 7, 14, 12, 5],
        [1, 7, 11, 14, 8, 4],
      ],
    ][l - 1][v];
    const n = solution.length;
    const shape = [
      'triangle',
      'carré',
      v === 2 ? 'carré tourné' : 'rectangle',
      'pentagone',
      'hexagone',
    ][l - 1];
    const draw = (a, model = false) => {
      const points = a
        .map((i) =>
          xy(i, w)
            .map((t) => t * 50 + 25)
            .join(','),
        )
        .join(' ');
      const thread = svg(
        `<${a.length === n ? 'polygon' : 'polyline'} points="${points}" fill="${a.length === n ? '#5adfbe38' : 'none'}" stroke="#fdd283" stroke-width="4" stroke-linejoin="round"/>`,
        `0 0 ${w * 50} ${w * 50}`,
      );
      return board(
        w,
        thread +
          range(w * w)
            .map((i) =>
              model
                ? `<span class="${a.includes(i) ? 'marked' : ''}">●</span>`
                : button(i, coord(i, w), coord(i, w), '', a.includes(i), a.includes(i)),
            )
            .join(''),
        model ? 'ls-web ls-model' : 'ls-web',
      );
    };
    return {
      title: 'La toile de l’araignée',
      story: `Relie les ${n} coins du modèle dans l’ordre du contour. La toile se ferme toute seule.`,
      hints: [
        'Choisis un coin, puis suis le fil jusqu’au coin suivant.',
        'Commence en ' + coord(solution[0], w) + ' puis va en ' + coord(solution[1], w) + '.',
      ],
      explain: `Le ${shape} a ${n} côtés. Tu peux suivre ${solution.map((i) => coord(i, w)).join(', ')} ou le sens inverse.`,
      solution,
      check: (a) =>
        a.length === n &&
        [solution, solution.slice().reverse()].some((s) =>
          s.some((_, k) => a.every((x, i) => x === s[(i + k) % n])),
        ),
      render: (a) =>
        row(draw(solution, true) + draw(a), 'ls-weave') +
        line('Modèle &nbsp; ◆ &nbsp; Ta toile · ' + a.length + ' / ' + n),
    };
  }

  function witch(l, v) {
    const sizes = [2, 3, 5],
      names = ['menthe', 'rose', 'lune'];
    const recipes = [
      [
        [2, 2],
        [2, 3],
        [3, 3],
      ],
      [
        [2, 2, 3],
        [2, 3, 3],
        [3, 3, 3],
      ],
      [
        [2, 3, 5],
        [3, 3, 5],
        [2, 5, 5],
      ],
      [
        [2, 2, 3, 5],
        [2, 3, 3, 5],
        [2, 3, 5, 5],
      ],
      [
        [2, 2, 3, 3, 5],
        [2, 3, 3, 3, 5],
        [2, 3, 3, 5, 5],
      ],
    ];
    const solution = recipes[l - 1][v],
      target = sum(solution),
      choices = sizes.slice(0, l < 3 ? 2 : 3),
      n = solution.length;
    return {
      title: 'La potion de la sorcière',
      story: `Verse ${target} gouttes en ${n} fioles.${l > 3 ? ' Utilise les trois parfums.' : ''}`,
      hints: [
        'Touche une fiole pour verser toutes ses gouttes. Tu peux reprendre la même.',
        `Commence avec ${solution.at(-1)} gouttes. Il en restera ${target - solution.at(-1)} à verser.`,
      ],
      explain: `Une recette possible donne ${solution.join(' + ')} = ${target} gouttes en ${n} fioles.`,
      solution,
      check: (a) =>
        a.length === n &&
        a.every((k) => choices.includes(k)) &&
        sum(a) === target &&
        (l < 4 || choices.every((k) => a.includes(k))),
      render: (a) =>
        row(
          `<div class="ls-pot"><i style="height:${Math.min(100, (sum(a) / target) * 100)}%"></i><strong>${sum(a)}</strong></div>` +
            `<div>${line('Gouttes · ' + sum(a) + ' / ' + target)}${line('Fioles · ' + a.length + ' / ' + n)}</div>`,
        ) +
        tray(a.length ? a.join(' + ') + ' = ' + sum(a) : 'Choisis une fiole') +
        row(
          choices
            .map((k, i) =>
              button(
                k,
                svg(
                  `<path fill="#edfff8" d="M10 1h12v5h-2v7l9 13-2 4H5l-2-4 9-13V6h-2z"/><path fill="${['#249975', '#e56082', '#9071d6'][i]}" d="M12 17h8l6 10H6z"/><path fill="#be854a" d="M12 0h8v4h-8z"/>`,
                ) +
                  '+ ' +
                  k +
                  '<small>' +
                  names[i] +
                  '</small>',
                names[i] + ', ' + k + ' gouttes',
                'ls-vial',
              ),
            )
            .join(''),
        ),
    };
  }

  function brigand(l, v) {
    const paid = [0, 10, 20, 20, 50][l - 1],
      p = [3, 2, 6, 5, 11][l - 1] + v,
      q = l === 4 ? 4 : l === 5 ? [4, 6, 7][v] : 0;
    const target = paid ? paid - p - q : p,
      choices = [1, 2, 5, 10, 20].filter((x) => x <= [2, 5, 10, 10, 20][l - 1]);
    let remaining = target;
    const solution = [];
    for (const k of choices.slice().reverse())
      while (k <= remaining) {
        solution.push(k);
        remaining -= k;
      }
    const question =
      l === 1
        ? `Paie le panier à ${p} € en donnant le prix exact.`
        : `On te donne ${paid} € pour le panier à ${p} €${q ? ' et le miel à ' + q + ' €' : ''}. Rends la monnaie.`;
    const formula = (paid ? paid + ' − ' + p + (q ? ' − ' + q : '') + ' = ' : '') + target + ' €';
    return {
      title: 'Le marché du brigand',
      story: question + (l === 5 ? ' Utilise le moins de pièces et billets possible.' : ''),
      hints: [
        paid
          ? 'Retire le prix des achats de la somme donnée.'
          : 'Additionne les pièces jusqu’au prix du panier.',
        q
          ? `Les deux achats coûtent ${p + q} €. Pars de ce prix et compte jusqu’à ${paid}.`
          : paid
            ? `Pars de ${p} et compte jusqu’à ${paid}.`
            : 'Commence avec une pièce de 2 €.',
      ],
      explain: `${formula}. Par exemple, tu peux donner ${solution.join(' + ')} €.`,
      solution,
      limit: Math.max(target, solution.length + 1),
      check: (a) =>
        a.every((k) => choices.includes(k)) &&
        sum(a) === target &&
        (l !== 5 || a.length === solution.length),
      render: (a) =>
        row(
          `<div class="ls-receipt">Panier <b>${p} €</b>${q ? '<br>Miel <b>' + q + ' €</b>' : ''}</div>` +
            (paid ? '<b>Reçu · ' + paid + ' €</b>' : ''),
        ) +
        line((paid ? 'Monnaie' : 'Paiement') + ' · ' + sum(a) + ' €') +
        tray(
          a.length
            ? a
                .map((k) => '<b class="ls-cash ' + (k > 2 ? 'note' : '') + '">' + k + ' €</b>')
                .join('')
            : 'Ta bourse est vide',
        ) +
        row(
          choices.map((k) => button(k, k + ' €', '', 'ls-cash ' + (k > 2 ? 'note' : ''))).join(''),
        ),
    };
  }

  const glyphs = ['●', '▲', '◆', '✦'],
    words = ['rond', 'triangle', 'losange', 'étoile'];
  const gem = (i) => `<b class="ls-gem gem${i}" aria-label="${words[i]}">${glyphs[i]}</b>`;
  const beadSlots = (a, n) =>
    a.map(gem).join('') + '<b class="ls-empty">?</b>'.repeat(n - a.length);
  const beadButtons = (n) =>
    row(
      range(n)
        .map((i) => button(i, gem(i), words[i]))
        .join(''),
    );
  function slime(l, v) {
    const base = [
      [0, 1],
      [0, 0, 1],
      [0, 1, 2],
      [0, 1, 1, 2],
      [0, 1, 2, 0, 3],
    ][l - 1];
    const pattern = base.map((i) => (i + v) % (l === 5 ? 4 : 3));
    const offset = l > 3 ? 1 : 0;
    const solution = pattern.slice(offset).concat(pattern.slice(0, offset));
    return {
      title: 'Les bulles du lutin mousse',
      story: 'Continue la suite. Touche les formes dans le bon ordre.',
      hints: [
        'Repère le petit groupe qui recommence.',
        'Le groupe a ' +
          pattern.length +
          ' bulles. La prochaine forme est ' +
          (solution[0] === 3 ? 'une ' : 'un ') +
          words[solution[0]] +
          '.',
      ],
      explain:
        'Le groupe « ' +
        pattern.map((i) => words[i]).join(', ') +
        ' » se répète. Ajoute ' +
        solution.map((i) => words[i]).join(', ') +
        '.',
      solution,
      render: (a) =>
        row(pattern.concat(pattern, pattern.slice(0, offset)).map(gem).join(''), 'ls-strand') +
        tray(beadSlots(a, solution.length)) +
        beadButtons(l === 5 ? 4 : 3),
    };
  }

  function watcher(l, v) {
    const [sentence, decoy, rule] = [
      [
        ['La lune brille.', 'brillent.', 'Une seule lune brille.'],
        ['Le hibou chante.', 'chantent.', 'Un seul hibou chante.'],
        ['La tour tremble.', 'tremblent.', 'Une seule tour tremble.'],
      ],
      [
        ['Les étoiles brillent.', 'brille.', 'Il y a plusieurs étoiles.'],
        ['Mes amis arrivent.', 'arrive.', 'Il y a plusieurs amis.'],
        ['Des oiseaux passent.', 'passe.', 'Il y a plusieurs oiseaux.'],
      ],
      [
        ['Le petit renard dort.', 'petite', 'Le renard est masculin.'],
        ['Une grande porte grince.', 'grand', 'Une porte est féminine.'],
        ['Les petites fées dansent.', 'petite', 'Les fées sont plusieurs.'],
      ],
      [
        ['La cloche ne sonne pas.', 'sonnent', 'Il y a une seule cloche.'],
        ['Les loups ne dorment pas.', 'dort', 'Les loups sont plusieurs.'],
        ['Le pont ne bouge pas.', 'bougent', 'Il y a un seul pont.'],
      ],
      [
        ['Les petits chats cherchent leur chemin.', 'cherche', 'Les petits chats sont plusieurs.'],
        ['Les jeunes dragons ouvrent leurs ailes.', 'ouvre', 'Les jeunes dragons sont plusieurs.'],
        ['Les grandes vagues frappent le bateau.', 'frappe', 'Les grandes vagues sont plusieurs.'],
      ],
    ][l - 1][v];
    const tokens = sentence.split(' '),
      bank = mix([...tokens, decoy], 6 * l + v),
      solution = tokens.map((x) => bank.indexOf(x));
    return {
      title: 'Le message du veilleur',
      story: 'Écris le message avec les étiquettes. Un mot est en trop.',
      hints: [
        'Commence par la majuscule et termine par le point.' +
          (l === 4 ? ' « ne » et « pas » entourent le verbe.' : ''),
        rule + ' Commence par « ' + tokens.slice(0, 2).join(' ') + ' ».',
      ],
      explain:
        sentence + ' ' + rule + (l === 2 || l === 5 ? ' Le verbe se termine par « ent ».' : ''),
      solution,
      render: (a) =>
        tray(
          '<strong>' +
            a.map((i) => bank[i]).join(' ') +
            (a.length < tokens.length ? ' ▏' : '') +
            '</strong>',
        ) +
        row(bank.map((word, i) => button(i, word, '', '', undefined, a.includes(i))).join('')) +
        line(a.length + ' / ' + tokens.length + ' mots'),
    };
  }

  // Each number denotes one step north, east, south or west. Every path fits a 5 by 5 board.
  const routes = [
    ['01', '12', '30'],
    ['012', '230', '301'],
    ['0012', '1123', '3301'],
    ['00112', '23300', '11003'],
    ['001122', '223300', '112233'],
  ];
  const compass = ['nord', 'est', 'sud', 'ouest'],
    english = ['up', 'right', 'down', 'left'],
    arrows = ['↑', '→', '↓', '←'];
  const trace = (directions) =>
    directions.reduce((a, k) => [...a, a.at(-1) + [-5, 1, 5, -1][k]], [12]);
  function itinerary(dirs, en, l) {
    const parts = [];
    for (let i = 0; i < dirs.length; i++) {
      const k = dirs[i],
        pair = l > 3 && dirs[i + 1] === k;
      parts.push(
        en
          ? 'Go ' + english[k] + (pair ? ' twice' : '') + '.'
          : (pair ? '2 cases ' : '1 case ') + (k === 1 || k === 3 ? 'à l’' : 'au ') + compass[k],
      );
      if (pair) i++;
    }
    return en ? parts.join(' ') : parts.join(' · ');
  }
  function navigation(l, v, en) {
    const dirs = routes[l - 1][v].split('').map(Number),
      path = trace(dirs);
    const solution = en ? dirs : path.slice(1),
      orders = itinerary(dirs, en, l);
    const title = en ? 'Le vol du dragon' : 'La carte du rôdeur';
    function render(a) {
      const track = en ? trace(a) : [12, ...a],
        i = track.at(-1);
      const chart = board(
        5,
        range(25)
          .map((j) => {
            const body =
              i === j ? (en ? '🐉' : '✦') : j === 12 ? '◇' : track.includes(j) ? '•' : '';
            const cls = i === j ? 'ls-here' : track.includes(j) ? 'ls-visited' : '';
            return !en && adjacent(i, j, 5)
              ? button(j, body || '·', 'Aller en ' + coord(j, 5), cls)
              : `<span class="${cls}">${body}</span>`;
          })
          .join(''),
        'ls-map',
      );
      const controls = en
        ? board(
            3,
            [null, 0, null, 3, 2, 1]
              .map((k) =>
                k === null
                  ? '<i></i>'
                  : button(
                      k,
                      arrows[k],
                      ['Haut', 'Droite', 'Bas', 'Gauche'][k],
                      '',
                      undefined,
                      !adjacent(i, trace([...a, k]).at(-1), 5) ||
                        trace([...a, k]).at(-1) < 0 ||
                        trace([...a, k]).at(-1) > 24,
                    ),
              )
              .join(''),
            'ls-pad',
          )
        : '';
      return (
        row(chart + controls) +
        line(
          (en ? a.map((k) => arrows[k]).join(' ') : '↑ N · → E · ↓ S · ← O') +
            ' &nbsp; ' +
            a.length +
            ' / ' +
            solution.length,
        )
      );
    }
    return {
      title,
      story: en
        ? 'Écoute le dragon. Pilote avec les flèches.'
        : 'Touche les cases voisines depuis l’étoile. Le nord est en haut.',
      orders,
      english: en,
      hints: [
        en
          ? 'Up signifie en haut. Down signifie en bas. Left, à gauche. Right, à droite.'
          : 'Repère l’est à droite et l’ouest à gauche.',
        (l > 3 && en ? 'Twice veut dire deux fois. ' : '') +
          'Le premier pas va vers ' +
          ['le haut', 'la droite', 'le bas', 'la gauche'][dirs[0]] +
          '.',
      ],
      explain:
        'Depuis le centre, avance ainsi, un pas à la fois. ' +
        dirs.map((i) => ['En haut', 'À droite', 'En bas', 'À gauche'][i]).join(', ') +
        '.',
      solution,
      render,
    };
  }

  // Fictional fish in a tank, with only reflection and bioluminescence.
  // https://oceanexplorer.noaa.gov/ocean-fact/living-light/
  function ray(l, v) {
    const n = [3, 4, 5, 6, 8][l - 1],
      lamps = l < 4 ? [8] : [8, 9];
    const glow = [
      [[0], [1], [2]],
      [
        [0, 2],
        [1, 3],
        [2, 3],
      ],
      [
        [0, 4],
        [1, 2],
        [3, 4],
      ],
      [
        [0, 2, 4],
        [1, 3, 5],
        [2, 4, 5],
      ],
      [
        [0, 3, 5, 6],
        [1, 2, 4, 7],
        [2, 5, 6, 7],
      ],
    ][l - 1][v];
    const solution = [...lamps, ...glow],
      names = 'ABCDEFGH';
    const fish = svg(
      '<path fill="currentColor" d="M1 7 9 13Q18 2 31 16 19 30 9 19L1 25 3 16Z"/><circle cx="23" cy="14" r="2.3" fill="#163347"/><path fill="#18365780" d="M12 16l6-3v6z"/>',
    );
    return {
      title: 'Le laboratoire de la raie',
      story:
        (lamps.length === 1 ? 'Éteins le phare.' : 'Éteins les deux phares.') +
        ' Marque les poissons qui brillent encore.',
      hints: [
        'La lumière des phares peut se refléter sur les écailles.',
        'Dans le noir, cherche les poissons entourés d’étoiles.',
      ],
      explain:
        'Ici, ' +
        glow.map((i) => names[i]).join(', ') +
        (glow.length > 1 ? ' produisent leur propre lumière.' : ' produit sa propre lumière.') +
        ' Cette réaction s’appelle la bioluminescence.',
      solution,
      toggle: true,
      render: (a) => {
        const dark = lamps.every((i) => a.includes(i));
        const pool = range(n)
          .map((i) => {
            const on = glow.includes(i) || !a.includes(lamps[i % lamps.length]);
            return button(
              i,
              `<span>${a.includes(i) ? '✓ ' : ''}${names[i]}</span>${fish}<b>${on ? '✦' : '·'}</b>`,
              names[i] + (on ? ' brille' : ' sombre'),
              'ls-fish ' + (on ? 'shines' : ''),
              a.includes(i),
            );
          })
          .join('');
        return (
          line(['Baie des coraux', 'Lagon de nacre', 'Grotte de cristal'][v]) +
          row(
            lamps
              .map((i, j) =>
                button(
                  i,
                  (a.includes(i) ? 'Rallumer' : 'Éteindre') +
                    ' le phare' +
                    (lamps.length > 1 ? ' ' + (j + 1) : ''),
                ),
              )
              .join(''),
          ) +
          row(pool, 'ls-pool ' + (dark ? 'dark' : '')) +
          line(dark ? 'Dans le noir' : 'Bassin éclairé')
        );
      },
    };
  }

  function seahorse(l, v) {
    const solution = [
      [
        [0, 2],
        [2, 1],
        [1, 0],
      ],
      [
        [1, 0, 2],
        [0, 2, 1],
        [2, 0, 1],
      ],
      [
        [2, 0, 1, 2],
        [1, 2, 2, 0],
        [0, 2, 0, 1],
      ],
      [
        [3, 1, 2, 2, 0],
        [0, 1, 3, 2, 0],
        [1, 1, 2, 0, 3],
      ],
      [
        [2, 1, 2, 3, 0, 3],
        [3, 0, 1, 0, 3, 2],
        [1, 2, 0, 3, 3, 0],
      ],
    ][l - 1][v];
    return {
      title: 'Les perles de l’hippocampe',
      story: 'Observe les perles de gauche à droite. Cache-les, puis refais le collier.',
      hints: [
        'Essaie de dire les formes deux par deux.',
        'Le collier commence ainsi. ' +
          solution
            .slice(0, 2)
            .map((i) => words[i])
            .join(', ') +
          '.',
      ],
      explain: 'Voici les perles dans l’ordre. ' + solution.map((i) => words[i]).join(', ') + '.',
      solution,
      memory: true,
      render: (a, study) =>
        study
          ? tray(solution.map(gem).join('')) +
            row('<button class="ls-piece" id="lessonStart">Cacher et jouer</button>')
          : tray(beadSlots(a, solution.length)) +
            beadButtons(l >= 4 ? 4 : 3) +
            row('<button class="ls-piece" id="lessonReplay">Revoir le collier</button>'),
    };
  }

  // https://marinedebris.noaa.gov/why-marine-debris-problem/ingestion
  function turtle(l, v) {
    const waste = [
      ['Sac plastique', '🛍️'],
      ['Canette', '🥫'],
      ['Bouteille', '🍾'],
      ['Pneu', '🛞'],
      ['Gobelet', '🥤'],
      ['Filet perdu', '🕸️'],
      ['Pile', '🔋'],
      ['Jouet cassé', '🧸'],
    ];
    const sea = [
      ['Méduse', '🪼'],
      ['Crabe', '🦀'],
      ['Coquillage', '🐚'],
      ['Algue', '🌿'],
      ['Poisson', '🐠'],
      ['Corail', '🪸'],
      ['Pieuvre', '🐙'],
      ['Galet', '🪨'],
    ];
    const rubbish = range(l + 1).map((i) => (i + v) % 8);
    const pool = mix([...rubbish, ...range(l + 1).map((i) => 8 + ((i + v * 2) % 8))], 407 * l + v);
    const solution = pool.filter((i) => i < 8);
    return {
      title: 'La crique de la tortue',
      story: 'Pilote le robot. Ramasse les déchets et laisse la nature tranquille.',
      hints: [
        'Cherche ce que les humains ont laissé dans la crique.',
        'La méduse vit dans la mer. Commence par choisir « ' + waste[solution[0]][0] + ' ».',
      ],
      explain:
        'Une tortue peut confondre un sac et une méduse. Le robot retire ces déchets. ' +
        solution.map((i) => waste[i][0]).join(', ') +
        '.',
      solution,
      toggle: true,
      render: (a) =>
        row(
          pool
            .map((i) => {
              const [name, icon] = [...waste, ...sea][i];
              return button(
                i,
                `<span aria-hidden="true">${a.includes(i) ? '✓' : icon}</span>${name}`,
                name,
                'ls-flotsam',
                a.includes(i),
              );
            })
            .join(''),
          'ls-bay',
        ) + line('Dans le filet du robot · ' + a.length),
    };
  }

  // https://archeologie.culture.gouv.fr/mari/fr/glossary/stratigraphie-1
  function mole(l, v) {
    const finds = ['Vase', 'Clé', 'Perle', 'Écu', 'Bol', 'Bague', 'Broche', 'Lame', 'Poterie'];
    const n = l + 1;
    const layers = mix(
      range(n).map((i) => (v * 2 + i) % finds.length),
      107 * l + v,
    );
    const solution = l === 4 ? layers : [...layers].reverse();
    const bank = mix(solution, 337 * l + v);
    const first = l === 4 ? 'le plus récent' : 'le plus ancien';
    return {
      title: 'Les fouilles de la taupe',
      story: `La terre est restée en place. Range les objets en commençant par ${first}.`,
      hints: [
        'Quand la terre s’empile, elle recouvre les anciennes traces.',
        l === 4
          ? 'Pars de la surface. Descends couche par couche.'
          : 'Pars du fond. Remonte couche par couche.',
      ],
      explain:
        'Ici, les couches du fond sont les plus anciennes. L’ordre demandé est ' +
        solution.map((i) => finds[i].toLowerCase()).join(', ') +
        '.',
      solution,
      render: (a) =>
        row(
          '<div class="ls-dig"><small>Surface</small>' +
            layers.map((i, k) => `<div style="--layer:${k}">${finds[i]}</div>`).join('') +
            '<small>Fond</small></div>' +
            row(
              bank.map((i) => button(i, finds[i], '', '', undefined, a.includes(i))).join(''),
              'ls-artifacts',
            ),
        ) + tray(a.length ? a.map((i) => finds[i]).join(' → ') : 'D’abord, ' + first),
    };
  }

  function phoenix(l, v) {
    const [start, ...moves] = [
      [
        [1, 3, -2],
        [5, -3, 1],
        [2, 2, -3],
      ],
      [
        [2, 3, -4, 2],
        [4, -3, 4, -2],
        [1, 4, -3, 1],
      ],
      [
        [4, -3, 2, -2, 3],
        [2, 3, -2, 1, -3],
        [3, -2, 4, -3, 1],
      ],
      [
        [1, 3, -2, 3, -4, 2],
        [5, -4, 2, -2, 3, -2],
        [2, 3, -4, 1, 2, -3],
      ],
      [
        [3, -2, 3, -1, 2, -4, 1],
        [2, 2, -3, 1, 3, -2, 1],
        [4, -2, 3, -4, 2, -1, 3],
      ],
    ][l - 1][v];
    const deck = mix([...new Set(moves)], 13 * l + v),
      solution = moves;
    const temp = (a) => start + sum(a);
    const valid = (t) => t >= 1 && t <= 5;
    const sign = (k) => (k > 0 ? '+' : '') + k;
    const count = (a, k) => a.filter((x) => x === k).length;
    return {
      title: 'Le nid du phénix',
      story:
        'Joue toutes les cartes. À chaque coup, garde au moins 1 point de chaleur et au plus 5.',
      hints: [
        'Une carte chaude ajoute de la chaleur. Une carte froide en retire.',
        `Pars de ${start} et commence par ${sign(moves[0])} pour arriver à ${start + moves[0]}.`,
      ],
      explain:
        'Par exemple, dans cet ordre la chaleur reste entre 1 et 5. ' +
        solution.map(sign).join(', ') +
        '.',
      solution,
      check: (a) =>
        a.length === moves.length &&
        deck.every((k) => count(a, k) === count(moves, k)) &&
        a.every((_, i) => valid(temp(a.slice(0, i + 1)))),
      render: (a) =>
        row(
          range(5)
            .map((i) => `<span class="ls-heat ${i < temp(a) ? 'warm' : ''}">${i + 1}</span>`)
            .join(''),
        ) +
        line('Chaleur · ' + temp(a)) +
        tray(
          [start, ...a.map((_, i) => temp(a.slice(0, i + 1)))]
            .map((t) => (valid(t) ? t : '<b class="ls-alert">' + t + ' !</b>'))
            .join(' → '),
        ) +
        row(
          deck
            .map((k) => {
              const left = count(moves, k) - count(a, k);
              return button(
                k,
                sign(k) + (count(moves, k) > 1 ? '<small>× ' + left + '</small>' : ''),
                '',
                k > 0 ? 'ls-hot' : 'ls-cold',
                undefined,
                !left,
              );
            })
            .join(''),
        ),
    };
  }

  const registry = {
    golem: ['Symétrie · Golem', golem],
    skeleton: ['Trajectoires · Squelette', skeleton],
    zombie: ['Stratégie · Zombie', zombie],
    spider: ['Géométrie · Araignée', spider],
    witch: ['Calcul · Sorcière', witch],
    brigand: ['Monnaie · Brigand', brigand],
    slime: ['Suites · Lutin mousse', slime],
    watcher: ['Grammaire · Veilleur', watcher],
    wisp: ['Orientation · Rôdeur', (l, v) => navigation(l, v, false)],
    ray: ['Bioluminescence · Raie', ray],
    seahorse: ['Mémoire · Hippocampe', seahorse],
    turtle: ['Océan · Tortue', turtle],
    mole: ['Chronologie · Taupe', mole],
    phoenix: ['Logique · Phénix', phoenix],
    dragon: ['Anglais · Dragon', (l, v) => navigation(l, v, true)],
  };
  function create(id, l, v) {
    if (
      !Object.hasOwn(registry, id) ||
      !Number.isInteger(l) ||
      l < 1 ||
      l > 5 ||
      !Number.isInteger(v) ||
      v < 0 ||
      v > 2
    )
      throw RangeError('Mission inconnue');
    const p = registry[id][1](l, v);
    p.check ??= (a) => (p.toggle ? match : same)(a, p.solution);
    p.limit ??= p.toggle ? Infinity : p.solution.length;
    return p;
  }
  return {
    create,
    ids: Object.keys(registry),
    title: (id) => registry[id]?.[0] || 'Les légendes',
  };
})();

function lessonTitle(id) {
  return LEGEND_LESSONS.title(id);
}

// A child can retry without paying or losing a reward. Only completed attempts
// rotate the variants. Keep the three counters usable by old and new profiles.
function recordLegendLesson(id, correct, now = Date.now()) {
  const state = S.legends.lessons[id];
  const assisted = state.helped || state.mistakes > 0;
  if (correct && state.round < 1e8) {
    state.round++;
    if (assisted) {
      state.help = Math.min(1e8, state.help + 1);
      if (state.mistakes >= 2) state.level = Math.max(1, state.level - 1);
    } else {
      state.solo = Math.min(1e8, state.solo + 1);
      if (state.solo % 3 === 0) state.level = Math.min(5, state.level + 1);
    }
  }
  // The practice log counts every error. Only the first two affect difficulty.
  state.mistakes = correct ? 0 : Math.min(2, state.mistakes + 1);
  state.helped = !correct;
  recordPractice('legend:' + id, correct, now, (p) => {
    p.level = state.level;
    p.next = now + (!correct || assisted ? 600000 : [1, 2, 4, 7, 14][state.level - 1] * 86400000);
  });
}

function legendLesson(id, onComplete = closeModal, back = closeModal, onEarn = () => {}) {
  if (!LEGEND_LESSONS.ids.includes(id)) throw RangeError('Mission inconnue');
  const state = (S.legends.lessons[id] ??= { round: 0, solo: 0, help: 0, level: 1 });
  const v = state.round % 3,
    level = state.level,
    puzzle = LEGEND_LESSONS.create(id, level, v);
  const recent = S.practice['legend:' + id];
  state.mistakes ??= recent && recent.errorAt === recent.last ? 1 : 0;
  state.helped ??= state.mistakes > 0;
  let hints = state.mistakes || (state.helped && !puzzle.memory ? 1 : 0),
    solved = false,
    left = false,
    study = !!puzzle.memory;
  let moves = [],
    history = [];
  const orders = puzzle.orders
    ? `<strong class="ls-orders" lang="${puzzle.english ? 'en' : 'fr'}">${puzzle.orders}</strong>`
    : '';
  const token = modal(
    puzzle.title,
    `MISSION · PALIER ${level} / 5 · ${v + 1} / 3`,
    `<section id="legendLesson" data-creature="${id}">
      <div class="ls-instructions"><div>${puzzle.story}${orders}</div>
        <div class="ls-speech"><button class="secondary" id="lessonRead">♪ Écouter</button>${puzzle.english ? '<button class="secondary" id="lessonEnglish">♪ Anglais</button>' : ''}</div>
      </div>
      <div id="lessonPuzzle"></div>
      <div class="ls-actions">
        <button id="lessonUndo" class="secondary">↶ Annuler</button>
        <button id="lessonReset" class="secondary">Effacer</button>
        <button id="lessonHint" class="secondary">Indice 1</button>
        <button id="lessonCheck" class="primary">Vérifier</button>
      </div>
      <div id="lessonFeedback" role="status" aria-live="polite"></div>
      <div class="ls-actions">
        <button id="lessonBack" class="secondary">← Journal</button>
        <button id="lessonNext" class="primary hidden">Continuer →</button>
      </div>
    </section>`,
  );
  const root = $('legendLesson'),
    stage = $('lessonPuzzle'),
    feedback = $('lessonFeedback');
  if (typeof legendPortrait === 'function' && typeof renderer !== 'undefined' && renderer) {
    const portrait = document.createElement('img');
    portrait.className = 'ls-portrait';
    portrait.alt = '';
    portrait.src = legendPortrait(id);
    $('modalBody').querySelector('.modal-head').prepend(portrait);
  }
  const current = () => !left && token === modalToken;
  function leave() {
    if (!current()) return;
    left = true;
    window.speechSynthesis?.cancel();
    if (solved) onComplete();
    else back();
  }
  $('modalClose').onclick = $('lessonBack').onclick = $('lessonNext').onclick = leave;
  const keys = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      leave();
    }
    // Preserve native button activation when the world uses Space to jump.
    if (e.key === ' ') e.stopPropagation();
  };
  root.onkeydown = $('modalClose').onkeydown = keys;
  $('lessonRead').onclick = () =>
    speak(
      solved
        ? feedback.textContent
        : [puzzle.story, puzzle.english ? '' : puzzle.orders, feedback.textContent]
            .filter(Boolean)
            .join(' '),
      'fr-FR',
    );
  if (puzzle.english) $('lessonEnglish').onclick = () => speak(puzzle.orders, 'en-GB');

  function rememberHelp() {
    if (state.helped) return;
    state.helped = true;
    saveGame(false);
  }

  function render(focus) {
    stage.innerHTML = puzzle.render(moves, study);
    $('lessonCheck').disabled =
      study ||
      !moves.length ||
      (!puzzle.toggle && id !== 'brigand' && moves.length < puzzle.limit);
    $('lessonUndo').disabled = $('lessonReset').disabled = !history.length;
    $('lessonHint').disabled = study || hints >= 3;
    if ($('lessonStart'))
      $('lessonStart').onclick = () => {
        study = false;
        render('[data-lmove]');
      };
    if ($('lessonReplay'))
      $('lessonReplay').onclick = () => {
        study = true;
        rememberHelp();
        moves = [];
        history = [];
        render('#lessonStart');
      };
    const full = moves.length >= puzzle.limit;
    for (const b of stage.querySelectorAll('[data-lmove]')) {
      const k = Number(b.dataset.lmove);
      if (full) b.disabled = true;
      b.onclick = () => {
        if (!current() || solved || b.disabled) return;
        history.push(moves);
        moves = puzzle.toggle && moves.includes(k) ? moves.filter((x) => x !== k) : [...moves, k];
        sfx('place');
        render(`[data-lmove="${k}"]:not(:disabled)`);
      };
    }
    if (focus)
      (
        stage.querySelector(focus) ||
        stage.querySelector('[data-lmove]:not(:disabled)') ||
        $('lessonCheck')
      ).focus({ preventScroll: true });
  }
  $('lessonUndo').onclick = () => {
    if (history.length) {
      moves = history.pop();
      render();
    }
  };
  $('lessonReset').onclick = () => {
    history = [];
    moves = [];
    render();
  };
  function showHint(miss) {
    feedback.textContent =
      (miss ? 'Essaie encore. ' : '') + (puzzle.hints[hints - 1] ?? puzzle.explain);
    $('lessonHint').textContent = hints === 1 ? 'Indice 2' : 'Explication';
    $('lessonHint').disabled = hints === 3;
  }
  function help(miss) {
    if (!current() || solved) return;
    rememberHelp();
    hints = Math.min(3, hints + 1);
    showHint(miss);
    if (miss) $('lessonCheck').disabled = true;
    feedback.scrollIntoView?.({ block: 'nearest' });
  }
  $('lessonHint').onclick = () => help(false);
  $('lessonCheck').onclick = () => {
    if (!current() || solved || $('lessonCheck').disabled) return;
    if (!puzzle.check(moves)) {
      recordLegendLesson(id, false);
      sfx('wrong');
      help(true);
      return;
    }
    solved = true;
    // Include the reward in the same save as the victory, before leaving feedback.
    onEarn();
    recordLegendLesson(id, true);
    sfx('success');
    for (const b of stage.querySelectorAll('button')) b.disabled = true;
    root.classList.add('ls-solved');
    $('lessonCheck').parentElement.classList.add('hidden');
    $('lessonBack').classList.add('hidden');
    $('lessonNext').classList.remove('hidden');
    feedback.textContent = 'Bravo ! ' + puzzle.explain;
    $('lessonRead').textContent = '♪ Explication';
    $('lessonNext').focus();
  };
  if (hints) showHint(false);
  render();
}
