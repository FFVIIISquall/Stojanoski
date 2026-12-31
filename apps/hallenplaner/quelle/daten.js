// Gerätekatalog. b = Länge (m), t = Tiefe (m), h = Höhe (m)
export const KATEGORIEN = ['Matten', 'Turngeräte', 'Sprung', 'Klettern & Schwingen', 'Spiel & Markierung'];
const g = (id, name, kat, b, t, h, bestand, extra = {}) => ({ id, name, kat, b, t, h, bestand, ...extra });
export const GERAETE = [
  g('matte', 'Turnmatte', 'Matten', 2, 1, 0.08, 24, { matte: true }),
  g('weich', 'Weichbodenmatte', 'Matten', 3, 2, 0.35, 3, { matte: true }),
  g('nsm', 'Niedersprungmatte', 'Matten', 2, 1.5, 0.18, 4, { matte: true }),
  g('bahn', 'Läuferbahn', 'Matten', 6, 1.5, 0.05, 2, { matte: true }),
  g('bank', 'Langbank', 'Turngeräte', 4, 0.3, 0.33, 6),
  g('balken', 'Schwebebalken', 'Turngeräte', 5, 0.16, 0.9, 2, { braucht: 1 }),
  g('barren', 'Barren', 'Turngeräte', 3.5, 0.65, 1.45, 2, { braucht: 1 }),
  g('reck', 'Reck', 'Turngeräte', 2.4, 0.5, 1.5, 2, { braucht: 1 }),
  g('kasten', 'Sprungkasten', 'Sprung', 1.5, 0.6, 1.1, 4, { braucht: 1 }),
  g('klkasten', 'Kasten niedrig', 'Sprung', 1.5, 0.6, 0.45, 4),
  g('bock', 'Bock', 'Sprung', 0.65, 0.45, 1.1, 2, { braucht: 1 }),
  g('brett', 'Sprungbrett', 'Sprung', 1.2, 0.6, 0.22, 3),
  g('trampolin', 'Minitrampolin', 'Sprung', 1.15, 1.15, 0.35, 2, { braucht: 1, weich: true }),
  g('sprossen', 'Sprossenwand', 'Klettern & Schwingen', 1, 0.2, 2.6, 8, { braucht: 1, wand: true }),
  g('ringe', 'Ringe', 'Klettern & Schwingen', 0.8, 0.4, 2.2, 3, { braucht: 1 }),
  g('tau', 'Klettertau', 'Klettern & Schwingen', 0.4, 0.4, 5, 4, { braucht: 1 }),
  g('huetchen', 'Pylone', 'Spiel & Markierung', 0.3, 0.3, 0.4, 30),
  g('reifen', 'Gymnastikreifen', 'Spiel & Markierung', 0.8, 0.8, 0.03, 20),
  g('ball', 'Ball', 'Spiel & Markierung', 0.25, 0.25, 0.25, 25),
  g('medball', 'Medizinball', 'Spiel & Markierung', 0.35, 0.35, 0.35, 10),
  g('tor', 'Handballtor', 'Spiel & Markierung', 3, 1, 2, 2),
  g('netz', 'Netzanlage', 'Spiel & Markierung', 9, 0.3, 2.3, 2),
  g('korb', 'Mobiler Korb', 'Spiel & Markierung', 1.2, 1.2, 3.05, 2),
];
export const G = Object.fromEntries(GERAETE.map(x => [x.id, x]));

export const UEBUNGEN = {
  keine: 'keine Figur', stehen: 'Stehen', laufen: 'Laufen', balancieren: 'Balancieren', rolle: 'Rolle vorwärts',
  rad: 'Rad', handstand: 'Handstand', sprung: 'Springen', klettern: 'Klettern', kriechen: 'Kriechen', haengen: 'Hängen und Schwingen',
};

export const TEAMS = [
  { name: 'Füchse', zeichen: '🦊', farbe: '#e8890c' },
  { name: 'Haie', zeichen: '🦈', farbe: '#2176c7' },
  { name: 'Luchse', zeichen: '🐯', farbe: '#3a8f4b' },
  { name: 'Eulen', zeichen: '🦉', farbe: '#7b4fc4' },
  { name: 'Bären', zeichen: '🐻', farbe: '#c8452f' },
  { name: 'Wölfe', zeichen: '🐺', farbe: '#5b6775' },
  { name: 'Delfine', zeichen: '🐬', farbe: '#0f9fa8' },
  { name: 'Adler', zeichen: '🦅', farbe: '#8a6420' },
];
export const STATIONSFARBEN = ['#b23a2b', '#24578f', '#1f6b4a', '#8a5a0a', '#5b3b92', '#0c7580', '#a02f6b', '#4b5563'];

export const PHASEN = [
  ['Ankommen und Einstimmen', 5], ['Aufwärmen', 10], ['Aufbau', 15], ['Stationen', 40], ['Abbau', 12], ['Abschluss', 8],
];

// Beispielstunde: Geräteturnen-Parcours. [Typ, x, y, Drehung, Sprosse]
const st = (name, uebung, aufgabe, leicht, schwer, sicher, teile) => ({ name, uebung, aufgabe, leicht, schwer, sicher, teile });
export const BEISPIEL = {
  name: 'Geräteturnen-Parcours', klasse: '6',
  stationen: [
    st('Bankschräge', 'balancieren',
      'Gehe die schräge Bank hinauf zur Sprossenwand. Halte dich oben fest. Steige an den Sprossen ab. 4 Durchgänge.',
      'Auf allen vieren hochkrabbeln.', 'Ohne Hände hochgehen und oben drehen.',
      'Bank sicher einhängen und prüfen. Immer nur eine Person auf der Bank.',
      [['sprossen', 0.12, 4, 90], ['bank', 2.2, 4, 0, 5], ['matte', 1.5, 2.9, 0], ['matte', 3.5, 2.9, 0], ['matte', 1.5, 5.1, 0], ['matte', 3.5, 5.1, 0], ['matte', 5.3, 4, 90]]),
    st('Rollbahn', 'rolle',
      'Rolle vorwärts über die Mattenbahn. Kinn auf die Brust. Komme ohne Hände zum Stand. 5 Rollen.',
      'Rolle vom Kastendeckel abwärts auf der Matte.', 'Flugrolle oder Rolle rückwärts.',
      'Erst losrollen, wenn die Bahn frei ist.',
      [['bahn', 10, 2.6, 0], ['matte', 14.2, 2.6, 90]]),
    st('Schmaler Steg', 'balancieren',
      'Balanciere über die Bank. Schaue nach vorne. Drehe dich in der Mitte einmal um. 4 Durchgänge.',
      'Eine Person geht nebenher und gibt die Hand.', 'Rückwärts gehen und dabei einen Ball hochwerfen.',
      'Matten auf beiden Seiten. Abgang nach unten, nicht zur Seite springen.',
      [['bank', 22, 3, 0], ['matte', 21, 2.1, 0], ['matte', 23, 2.1, 0], ['matte', 21, 3.9, 0], ['matte', 23, 3.9, 0]]),
    st('Kastentreppe', 'sprung',
      'Steige die Kastentreppe hoch. Springe oben ab. Lande leise mit gebeugten Knien. 5 Sprünge.',
      'Nur vom niedrigen Kasten springen.', 'Strecksprung mit halber Drehung.',
      'Niemand steht auf der Landematte, wenn gesprungen wird.',
      [['klkasten', 18.6, 11.5, 90], ['kasten', 19.6, 11.5, 90], ['nsm', 21.3, 11.5, 0], ['matte', 23.2, 11.5, 90]]),
    st('Höhle', 'kriechen',
      'Krieche unter den Matten durch die Höhle. Berühre das Dach möglichst nicht. 4 Durchgänge.',
      'Kürzere Höhle mit nur einer Matte als Dach.', 'Rücklings im Krebsgang hindurch.',
      'Bänke stehen fest. Nicht auf das Dach setzen.',
      [['bank', 9, 10.8, 0], ['bank', 9, 12.2, 0], ['matte', 8, 11.5, 0, -1], ['matte', 10, 11.5, 0, -1], ['huetchen', 6.3, 11.5, 0]]),
  ],
};
