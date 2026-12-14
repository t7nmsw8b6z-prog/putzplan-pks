// Putzplan PKS – Inhalte. Hier können Aufgaben geändert werden.
// prio: 1 = zuerst/wichtigste, 2 = danach, 3 = muss auch, aber zuletzt
window.PLAN = {
  start: {
    title: "Start",
    hint: "An bestimmten Türen immer auf Ölflecken von den Händen der Arbeiter achten.",
    tasks: [
      { id: "s1", text: "Großraumbüro: Fenster aufmachen" },
      { id: "s2", text: "Küche OG: Stühle auf den Glastisch stellen" },
      { id: "s3", text: "Eimer mit Reinigungswasser fertig machen" }
    ]
  },
  floors: [
    {
      name: "Obergeschoss",
      rooms: [
        { id: "gross", name: "Großraumbüro", tasks: [
          { id: "g1", text: "Boden grob saugen", prio: 1 },
          { id: "g2", text: "Boden wischen", prio: 1 },
          { id: "g3", text: "Schreibtische wischen", prio: 2 }
        ]},
        { id: "kueog", name: "Küche OG", tasks: [
          { id: "k1", text: "Boden saugen", prio: 1 },
          { id: "k2", text: "Boden wischen", prio: 1 },
          { id: "k3", text: "Ablage abwischen", prio: 2 },
          { id: "k4", text: "Küchentisch (Glas) mit Glasreiniger wischen und trocken nachwischen", prio: 2 },
          { id: "k5", text: "Mülleimer unter der Spüle rausholen" },
          { id: "k6", text: "Papiermüll einsammeln" }
        ]},
        { id: "chef", name: "Chefbüro", tasks: [
          { id: "c1", text: "Boden saugen", prio: 1 },
          { id: "c2", text: "Boden wischen", prio: 1 },
          { id: "c3", text: "Schreibtisch und Oberflächen nur mit Wasser wischen", prio: 3 }
        ]},
        { id: "server", name: "Serverraum", note: "Nur den Boden, zusammen mit den anderen wichtigen Böden. Sonst nichts.", tasks: [
          { id: "sv1", text: "Boden saugen", prio: 1 },
          { id: "sv2", text: "Boden wischen", prio: 1 }
        ]},
        { id: "treppe", name: "Treppe", tasks: [
          { id: "t1", text: "Warnschild unten und oben aufstellen" },
          { id: "t2", text: "Treppe wischen (nur wischen)" }
        ]}
      ]
    },
    {
      name: "Erdgeschoss",
      rooms: [
        { id: "foyer", name: "Foyer / Eingang", tasks: [
          { id: "f1", text: "Boden saugen" },
          { id: "f2", text: "Boden wischen" },
          { id: "f3", text: "Vitrine mit Mikrofasertuch abstauben" }
        ]},
        { id: "kueeg", name: "Küche EG", tasks: [
          { id: "ke1", text: "Arbeitsflächen und Spüle" },
          { id: "ke2", text: "Tisch abwischen" },
          { id: "ke3", text: "Müll leeren" },
          { id: "ke4", text: "Boden saugen" },
          { id: "ke5", text: "Boden wischen" }
        ]},
        { id: "umkleide", name: "Umkleide", note: "Nur den Boden.", tasks: [
          { id: "u1", text: "Boden saugen" },
          { id: "u2", text: "Boden wischen" }
        ]},
        { id: "dusche", name: "Duschraum", tasks: [
          { id: "d1", text: "Spiegel prüfen (nur wenn nötig putzen)" },
          { id: "d2", text: "Duschen mit dem Dampfreiniger" },
          { id: "d3", text: "Waschbecken" },
          { id: "d4", text: "Boden saugen" },
          { id: "d5", text: "Boden wischen" }
        ]},
        { id: "wc", name: "WC (Pissoirs)", tasks: [
          { id: "w1", text: "Waschbecken" },
          { id: "w2", text: "Spiegel prüfen" },
          { id: "w3", text: "Ablagen bei den Toiletten prüfen" },
          { id: "w4", text: "Toiletten wischen" },
          { id: "w5", text: "Pissoirs und daneben wischen" },
          { id: "w6", text: "Boden saugen" },
          { id: "w7", text: "Boden wischen" }
        ]},
        { id: "wc1", name: "WC 1", tasks: [
          { id: "a1", text: "Waschbecken" },
          { id: "a2", text: "Spiegel prüfen" },
          { id: "a3", text: "Toilette prüfen" },
          { id: "a4", text: "Ablage prüfen" }
        ]},
        { id: "wc2", name: "WC 2", tasks: [
          { id: "b1", text: "Waschbecken" },
          { id: "b2", text: "Spiegel prüfen" },
          { id: "b3", text: "Toilette prüfen" },
          { id: "b4", text: "Ablage prüfen" }
        ]},
        { id: "waesche", name: "Wäscheraum", tasks: [
          { id: "wa1", text: "Boden saugen" },
          { id: "wa2", text: "Boden wischen" }
        ]},
        { id: "flur", name: "Flur", tasks: [
          { id: "fl1", text: "Boden saugen" },
          { id: "fl2", text: "Boden wischen" }
        ]},
        { id: "abstell", name: "Abstellraum (Inhaber)", skip: true, note: "Wird nicht gereinigt.", tasks: [] }
      ]
    }
  ],
  ende: {
    title: "Abschluss",
    tasks: [
      { id: "e1", text: "Papiermüll in jedem Raum eingesammelt" },
      { id: "e2", text: "Seife und Papier überall aufgefüllt" },
      { id: "e3", text: "Jede Toilette hat mindestens 2 Rollen Klopapier" },
      { id: "e4", text: "Warnschilder an der Treppe wieder eingesammelt" },
      { id: "e5", text: "Küche OG: Stühle wieder runter" },
      { id: "e6", text: "Alle Fenster zu" },
      { id: "e7", text: "Licht überall aus" }
    ]
  }
};
