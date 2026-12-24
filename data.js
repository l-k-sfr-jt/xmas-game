"use strict";
const DATA = {
 "canvas": [
  1672,
  941
 ],
 "spriteScale": 0.3,
 "scenes": {
  "interier": {
   "path": "assets/Prostredi/interier.png",
   "layout": "pokoj"
  },
  "zaprazi": {
   "path": "assets/Prostredi/zaprazi.png",
   "layout": "venek"
  },
  "paralelni": {
   "path": "assets/Prostredi/paralelni.png",
   "layout": "pokoj"
  }
 },
 "layouts": {
  "pokoj": {
   "spawn": [
    1120,
    630
   ],
   "dogSpawn": [
    1180,
    655
   ],
   "walk": [
    [
     300,
     590
    ],
    [
     350,
     565
    ],
    [
     540,
     458
    ],
    [
     538,
     402
    ],
    [
     762,
     280
    ],
    [
     823,
     323
    ],
    [
     930,
     355
    ],
    [
     1024,
     328
    ],
    [
     1040,
     380
    ],
    [
     1268,
     499
    ],
    [
     1310,
     488
    ],
    [
     1480,
     594
    ],
    [
     1050,
     890
    ],
    [
     625,
     890
    ],
    [
     246,
     663
    ],
    [
     303,
     646
    ]
   ],
   "obstacles": [
    {
     "id": "stul",
     "polygon": [
      [
       637,
       590
      ],
      [
       696,
       491
      ],
      [
       808,
       452
      ],
      [
       928,
       456
      ],
      [
       1013,
       517
      ],
      [
       1000,
       720
      ],
      [
       880,
       798
      ],
      [
       675,
       793
      ],
      [
       641,
       742
      ]
     ]
    }
   ],
   "targets": [
    {
     "id": "hodiny",
     "label": "Hodiny",
     "hit": [
      141,
      290,
      242,
      570
     ],
     "approach": [
      335,
      607
     ]
    },
    {
     "id": "pelisek",
     "label": "Pelíšek",
     "hit": [
      166,
      560,
      275,
      640
     ],
     "approach": [
      330,
      640
     ]
    },
    {
     "id": "krb",
     "label": "Krb",
     "hit": [
      263,
      289,
      494,
      497
     ],
     "approach": [
      459,
      552
     ]
    },
    {
     "id": "okno",
     "label": "Okno",
     "hit": [
      501,
      80,
      745,
      299
     ],
     "approach": [
      626,
      407
     ]
    },
    {
     "id": "strom",
     "label": "Stromek",
     "hit": [
      819,
      43,
      1006,
      309
     ],
     "approach": [
      905,
      400
     ]
    },
    {
     "id": "pribornik",
     "label": "Příborník",
     "hit": [
      1062,
      260,
      1298,
      454
     ],
     "approach": [
      1165,
      503
     ]
    },
    {
     "id": "dvere",
     "label": "Dveře",
     "hit": [
      1353,
      276,
      1504,
      532
     ],
     "approach": [
      1360,
      596
     ]
    },
    {
     "id": "stul",
     "label": "Stůl",
     "hit": [
      685,
      507,
      965,
      701
     ],
     "approach": [
      1060,
      620
     ]
    }
   ]
  },
  "venek": {
   "spawn": [
    475,
    574
   ],
   "dogSpawn": [
    546,
    595
   ],
   "walk": [
    [
     216,
     662
    ],
    [
     312,
     609
    ],
    [
     392,
     590
    ],
    [
     521,
     515
    ],
    [
     544,
     473
    ],
    [
     660,
     401
    ],
    [
     955,
     310
    ],
    [
     1132,
     285
    ],
    [
     1345,
     291
    ],
    [
     1395,
     386
    ],
    [
     1410,
     520
    ],
    [
     1460,
     579
    ],
    [
     1500,
     591
    ],
    [
     1363,
     734
    ],
    [
     1187,
     873
    ],
    [
     500,
     873
    ],
    [
     305,
     770
    ]
   ],
   "obstacles": [
    {
     "id": "studna",
     "polygon": [
      [
       1310,
       386
      ],
      [
       1420,
       345
      ],
      [
       1534,
       413
      ],
      [
       1536,
       526
      ],
      [
       1445,
       555
      ],
      [
       1320,
       539
      ]
     ]
    }
   ],
   "targets": [
    {
     "id": "vchod",
     "label": "Vchod",
     "hit": [
      269,
      222,
      426,
      477
     ],
     "approach": [
      463,
      562
     ]
    },
    {
     "id": "lavice",
     "label": "Lavice",
     "hit": [
      473,
      306,
      618,
      438
     ],
     "approach": [
      605,
      499
     ]
    },
    {
     "id": "studna",
     "label": "Studna",
     "hit": [
      1342,
      380,
      1508,
      521
     ],
     "approach": [
      1240,
      475
     ]
    },
    {
     "id": "cesta",
     "label": "Cesta k lesu",
     "hit": [
      1190,
      205,
      1410,
      323
     ],
     "approach": [
      1210,
      351
     ]
    }
   ]
  }
 },
 "chars": {
  "Dobby": {
   "predek-vpravo": {
    "path": "assets/Sprites/Dobby/Dobby-predek-vpravo.png",
    "anchor": [
     319,
     568
    ],
    "bounds": [
     212,
     14,
     430,
     608
    ]
   },
   "predek-vlevo": {
    "path": "assets/Sprites/Dobby/Dobby-predek-vlevo.png",
    "anchor": [
     294,
     570
    ],
    "bounds": [
     189,
     15,
     412,
     606
    ]
   },
   "zada-vpravo": {
    "path": "assets/Sprites/Dobby/Dobby-zada-vpravo.png",
    "anchor": [
     308,
     566
    ],
    "bounds": [
     217,
     15,
     410,
     606
    ]
   },
   "zada-vlevo": {
    "path": "assets/Sprites/Dobby/Dobby-zada-vlevo.png",
    "anchor": [
     303,
     566
    ],
    "bounds": [
     206,
     17,
     415,
     606
    ]
   }
  },
  "Mařeček": {
   "predek-vpravo": {
    "path": "assets/Sprites/Mařeček/Mařeček-predek-vpravo.png",
    "anchor": [
     304,
     569
    ],
    "bounds": [
     182,
     13,
     417,
     613
    ]
   },
   "predek-vlevo": {
    "path": "assets/Sprites/Mařeček/Mařeček-predek-vlevo.png",
    "anchor": [
     319,
     572
    ],
    "bounds": [
     207,
     14,
     444,
     613
    ]
   },
   "zada-vpravo": {
    "path": "assets/Sprites/Mařeček/Mařeček-zada-vpravo.png",
    "anchor": [
     299,
     576
    ],
    "bounds": [
     192,
     14,
     411,
     615
    ]
   },
   "zada-vlevo": {
    "path": "assets/Sprites/Mařeček/Mařeček-zada-vlevo.png",
    "anchor": [
     320,
     574
    ],
    "bounds": [
     208,
     14,
     432,
     615
    ]
   }
  },
  "Lednička": {
   "predek-vpravo": {
    "path": "assets/Sprites/Lednička/Lednička-predek-vpravo.png",
    "anchor": [
     315,
     572
    ],
    "bounds": [
     209,
     15,
     421,
     611
    ]
   },
   "predek-vlevo": {
    "path": "assets/Sprites/Lednička/Lednička-predek-vlevo.png",
    "anchor": [
     305,
     570
    ],
    "bounds": [
     202,
     15,
     410,
     610
    ]
   },
   "zada-vpravo": {
    "path": "assets/Sprites/Lednička/Lednička-zada-vpravo.png",
    "anchor": [
     305,
     570
    ],
    "bounds": [
     214,
     22,
     412,
     609
    ]
   },
   "zada-vlevo": {
    "path": "assets/Sprites/Lednička/Lednička-zada-vlevo.png",
    "anchor": [
     306,
     570
    ],
    "bounds": [
     208,
     21,
     410,
     612
    ]
   }
  },
  "Kuky": {
   "predek-vpravo": {
    "path": "assets/Sprites/Kuky/Kuky-predek-vpravo.png",
    "anchor": [
     312,
     570
    ],
    "bounds": [
     193,
     7,
     421,
     613
    ]
   },
   "predek-vlevo": {
    "path": "assets/Sprites/Kuky/Kuky-predek-vlevo.png",
    "anchor": [
     304,
     572
    ],
    "bounds": [
     193,
     7,
     432,
     613
    ]
   },
   "zada-vpravo": {
    "path": "assets/Sprites/Kuky/Kuky-zada-vpravo.png",
    "anchor": [
     305,
     587
    ],
    "bounds": [
     201,
     6,
     423,
     620
    ]
   },
   "zada-vlevo": {
    "path": "assets/Sprites/Kuky/Kuky-zada-vlevo.png",
    "anchor": [
     309,
     586
    ],
    "bounds": [
     193,
     6,
     419,
     620
    ]
   }
  },
  "Bábinka": {
   "predek-vpravo": {
    "path": "assets/Sprites/Bábinka/Bábinka-predek-vpravo.png",
    "anchor": [
     306,
     564
    ],
    "bounds": [
     193,
     13,
     422,
     606
    ]
   },
   "predek-vlevo": {
    "path": "assets/Sprites/Bábinka/Bábinka-predek-vlevo.png",
    "anchor": [
     312,
     564
    ],
    "bounds": [
     194,
     14,
     430,
     606
    ]
   },
   "zada-vpravo": {
    "path": "assets/Sprites/Bábinka/Bábinka-zada-vpravo.png",
    "anchor": [
     294,
     578
    ],
    "bounds": [
     199,
     15,
     413,
     612
    ]
   },
   "zada-vlevo": {
    "path": "assets/Sprites/Bábinka/Bábinka-zada-vlevo.png",
    "anchor": [
     313,
     578
    ],
    "bounds": [
     193,
     17,
     418,
     611
    ]
   }
  },
  "Teddy": {
   "predek-vpravo": {
    "path": "assets/Sprites/Teddy/Teddy-predek-vpravo.png",
    "anchor": [
     310,
     561
    ],
    "bounds": [
     221,
     367,
     395,
     595
    ]
   },
   "predek-vlevo": {
    "path": "assets/Sprites/Teddy/Teddy-predek-vlevo.png",
    "anchor": [
     314,
     561
    ],
    "bounds": [
     230,
     368,
     403,
     595
    ]
   },
   "zada-vpravo": {
    "path": "assets/Sprites/Teddy/Teddy-zada-vpravo.png",
    "anchor": [
     314,
     543
    ],
    "bounds": [
     239,
     303,
     383,
     580
    ]
   },
   "zada-vlevo": {
    "path": "assets/Sprites/Teddy/Teddy-zada-vlevo.png",
    "anchor": [
     310,
     543
    ],
    "bounds": [
     242,
     304,
     386,
     579
    ]
   }
  }
 }
};
