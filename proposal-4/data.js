const DATA = {
 "rooms": {
  "gate": {
   "ar": "البوابة والحوش",
   "floor": 0,
   "at": [
    10.0,
    2.6
   ],
   "yaw": 130,
   "to": [
    {
     "id": "street",
     "dir": -90.0,
     "elev": -24.7,
     "face": 62
    },
    {
     "id": "entry",
     "dir": 120.7,
     "elev": -15.0,
     "face": 90
    },
    {
     "id": "annex",
     "dir": -52.9,
     "elev": -26.4,
     "face": 0
    }
   ],
   "soon": true,
   "label": [
    6.5,
    2.3
   ],
   "short": "الحوش"
  },
  "street": {
   "ar": "من الشارع",
   "floor": 0,
   "at": [
    2.5,
    -7.5
   ],
   "yaw": 62,
   "to": [
    {
     "id": "gate",
     "dir": 45.4,
     "elev": -6.7,
     "face": 130
    }
   ],
   "soon": true
  },
  "entry": {
   "ar": "المدخل",
   "floor": 0,
   "at": [
    7.75,
    8.3
   ],
   "yaw": 90,
   "to": [
    {
     "id": "gate",
     "dir": -88.6,
     "elev": -29.9,
     "face": 130
    },
    {
     "id": "majlis",
     "dir": 127.5,
     "elev": -36.4,
     "face": 245
    },
    {
     "id": "maqlat",
     "dir": -32.2,
     "elev": -38,
     "face": 340
    },
    {
     "id": "guestwash",
     "dir": 107.9,
     "elev": -20.4,
     "face": 285
    },
    {
     "id": "bed4",
     "dir": 67.0,
     "elev": -23.2,
     "face": 25
    },
    {
     "id": "living",
     "dir": 92.1,
     "elev": -12.0,
     "face": 165
    }
   ],
   "label": [
    7.8,
    10.6
   ]
  },
  "majlis": {
   "ar": "مجلس الرجال",
   "floor": 0,
   "at": [
    5.35,
    9.35
   ],
   "yaw": 245,
   "to": [
    {
     "id": "entry",
     "dir": 7.5,
     "elev": -38,
     "face": 90
    }
   ],
   "size": "6.00 × 4.50 م",
   "label": [
    4.45,
    7.2
   ]
  },
  "guestwash": {
   "ar": "مغاسل الضيوف",
   "floor": 0,
   "at": [
    5.3,
    11.5
   ],
   "yaw": 285,
   "to": [
    {
     "id": "entry",
     "dir": -9.8,
     "elev": -37.1,
     "face": 90
    },
    {
     "id": "guestwc",
     "dir": -170.9,
     "elev": -38,
     "face": 165
    }
   ],
   "soon": true,
   "size": "2.30 × 1.50 م",
   "label": [
    5.6,
    11.15
   ],
   "short": "مغاسل"
  },
  "guestwc": {
   "ar": "حمام الضيوف",
   "floor": 0,
   "at": [
    3.75,
    10.85
   ],
   "yaw": 165,
   "to": [
    {
     "id": "guestwash",
     "dir": 41.7,
     "elev": -38,
     "face": 285
    }
   ],
   "soon": true,
   "size": "2.00 × 1.50 م",
   "label": [
    3.1,
    11.15
   ],
   "short": "حمام"
  },
  "maqlat": {
   "ar": "المقلط",
   "floor": 0,
   "at": [
    9.55,
    6.95
   ],
   "yaw": 340,
   "to": [
    {
     "id": "entry",
     "dir": 137.4,
     "elev": -38,
     "face": 90
    }
   ],
   "size": "5.90 × 4.00 م",
   "label": [
    11.9,
    6.2
   ]
  },
  "bed4": {
   "ar": "غرفة نوم",
   "floor": 0,
   "at": [
    10.1,
    9.75
   ],
   "yaw": 25,
   "to": [
    {
     "id": "entry",
     "dir": 141.9,
     "elev": -34.8,
     "face": 90
    },
    {
     "id": "bath4",
     "dir": 22.7,
     "elev": -14.2,
     "face": 108
    }
   ],
   "soon": true,
   "size": "5.90 × 3.00 م",
   "label": [
    12,
    9.7
   ]
  },
  "bath4": {
   "ar": "حمام الغرفة",
   "floor": 0,
   "at": [
    13.85,
    12.0
   ],
   "yaw": 108,
   "to": [
    {
     "id": "bed4",
     "dir": -49.3,
     "elev": -38,
     "face": 25
    }
   ],
   "soon": true,
   "size": "1.70 × 2.00 م",
   "label": [
    13.95,
    12.6
   ],
   "short": "حمام"
  },
  "living": {
   "ar": "صالة المعيشة",
   "floor": 0,
   "at": [
    7.2,
    18.6
   ],
   "yaw": 165,
   "to": [
    {
     "id": "entry",
     "dir": -85.9,
     "elev": -13.2,
     "face": 90
    },
    {
     "id": "kitchen",
     "dir": -41.8,
     "elev": -28.2,
     "face": 340
    },
    {
     "id": "room",
     "dir": 47.9,
     "elev": -25.7,
     "face": 350
    },
    {
     "id": "lobby",
     "dir": 84.7,
     "elev": -24.6,
     "face": 90
    },
    {
     "id": "stair",
     "dir": -98.7,
     "elev": -23.6,
     "face": 215
    }
   ],
   "size": "6.50 × 4.20 م",
   "label": [
    4.6,
    18.9
   ]
  },
  "kitchen": {
   "ar": "المطبخ",
   "floor": 0,
   "at": [
    10.35,
    16.6
   ],
   "yaw": 340,
   "to": [
    {
     "id": "living",
     "dir": 159.8,
     "elev": -34.9,
     "face": 165
    },
    {
     "id": "store",
     "dir": -106.0,
     "elev": -20.9,
     "face": 0
    }
   ],
   "size": "5.90 × 4.00 م",
   "label": [
    12.05,
    15.8
   ]
  },
  "store": {
   "ar": "المستودع",
   "floor": 0,
   "at": [
    9.6,
    12.5
   ],
   "yaw": 0,
   "to": [
    {
     "id": "kitchen",
     "dir": 93.8,
     "elev": -38,
     "face": 340
    }
   ],
   "soon": true,
   "size": "4.00 × 2.00 م",
   "label": [
    10.9,
    12.6
   ]
  },
  "room": {
   "ar": "غرفة",
   "floor": 0,
   "at": [
    10.0,
    19.6
   ],
   "yaw": 350,
   "to": [
    {
     "id": "living",
     "dir": 147.3,
     "elev": -38,
     "face": 165
    }
   ],
   "soon": true,
   "size": "5.90 × 3.00 م",
   "label": [
    11.6,
    19.5
   ]
  },
  "stair": {
   "ar": "الدرج والمصعد",
   "floor": 0,
   "at": [
    5.6,
    16.0
   ],
   "yaw": 215,
   "to": [
    {
     "id": "living",
     "dir": 0.0,
     "elev": -38,
     "face": 165
    },
    {
     "id": "hall2",
     "dir": -66.4,
     "elev": 0.0,
     "face": 250
    }
   ],
   "soon": true,
   "label": [
    4.45,
    15.95
   ]
  },
  "lobby": {
   "ar": "موزع النوم",
   "floor": 0,
   "at": [
    7.5,
    21.9
   ],
   "yaw": 90,
   "to": [
    {
     "id": "living",
     "dir": -95.0,
     "elev": -38,
     "face": 165
    },
    {
     "id": "bath1",
     "dir": 170.4,
     "elev": -19.5,
     "face": 190
    },
    {
     "id": "bed1",
     "dir": 148.4,
     "elev": -26.7,
     "face": 150
    },
    {
     "id": "bed2",
     "dir": 110.6,
     "elev": -38,
     "face": 30
    },
    {
     "id": "master",
     "dir": 21.0,
     "elev": -38,
     "face": 40
    }
   ],
   "soon": true,
   "size": "2.30 × 1.80 م",
   "label": [
    7.55,
    22.1
   ],
   "short": "موزع"
  },
  "bath1": {
   "ar": "حمام غرفة النوم ١",
   "floor": 0,
   "at": [
    3.45,
    22.25
   ],
   "yaw": 190,
   "to": [
    {
     "id": "lobby",
     "dir": 12.6,
     "elev": -38,
     "face": 90
    },
    {
     "id": "bed1",
     "dir": 22.0,
     "elev": -26.9,
     "face": 150
    }
   ],
   "soon": true,
   "size": "2.00 × 1.80 م",
   "label": [
    3.2,
    22.1
   ],
   "short": "حمام"
  },
  "bed1": {
   "ar": "غرفة نوم ١",
   "floor": 0,
   "at": [
    4.95,
    24.3
   ],
   "yaw": 150,
   "to": [
    {
     "id": "lobby",
     "dir": -63.4,
     "elev": -38,
     "face": 90
    },
    {
     "id": "bath1",
     "dir": -63.4,
     "elev": -38,
     "face": 190
    }
   ],
   "size": "4.60 × 4.00 م",
   "label": [
    4.2,
    25.4
   ]
  },
  "bed2": {
   "ar": "غرفة نوم ٢",
   "floor": 0,
   "at": [
    7.45,
    24.3
   ],
   "yaw": 30,
   "to": [
    {
     "id": "lobby",
     "dir": -108.4,
     "elev": -38,
     "face": 90
    },
    {
     "id": "bath2",
     "dir": 98.4,
     "elev": -17.5,
     "face": 40
    }
   ],
   "soon": true,
   "size": "4.60 × 4.00 م",
   "label": [
    8.4,
    25.4
   ]
  },
  "bath2": {
   "ar": "حمام غرفة النوم ٢",
   "floor": 0,
   "at": [
    8.95,
    28.55
   ],
   "yaw": 40,
   "to": [
    {
     "id": "bed2",
     "dir": -162.2,
     "elev": -28.3,
     "face": 30
    }
   ],
   "soon": true,
   "size": "2.00 × 1.60 م",
   "label": [
    9.4,
    28.75
   ],
   "short": "حمام"
  },
  "master": {
   "ar": "غرفة النوم الرئيسية",
   "floor": 0,
   "at": [
    11.5,
    24.1
   ],
   "yaw": 40,
   "to": [
    {
     "id": "lobby",
     "dir": -147.8,
     "elev": -19.8,
     "face": 90
    },
    {
     "id": "mbath",
     "dir": -75.7,
     "elev": -29.6,
     "face": 330
    }
   ],
   "size": "4.90 × 4.20 م",
   "label": [
    12.6,
    25.3
   ],
   "short": "النوم الرئيسية"
  },
  "mbath": {
   "ar": "حمام الرئيسية",
   "floor": 0,
   "at": [
    13.2,
    22.2
   ],
   "yaw": 330,
   "to": [
    {
     "id": "master",
     "dir": -177.1,
     "elev": -38,
     "face": 40
    }
   ],
   "soon": true,
   "size": "2.70 × 1.50 م",
   "label": [
    13.5,
    21.95
   ],
   "short": "حمام"
  },
  "annex": {
   "ar": "الملحق",
   "floor": 0,
   "at": [
    12.4,
    1.75
   ],
   "yaw": 0,
   "to": [
    {
     "id": "gate",
     "dir": -135.0,
     "elev": -38,
     "face": 130
    }
   ],
   "soon": true,
   "size": "3.80 × 2.60 م",
   "label": [
    13.5,
    1.6
   ]
  },
  "hall2": {
   "ar": "صالة الدور الأول",
   "floor": 1,
   "at": [
    7.75,
    15.0
   ],
   "yaw": 250,
   "to": [
    {
     "id": "stair",
     "dir": 173.7,
     "elev": -38,
     "face": 215
    },
    {
     "id": "majlis2",
     "dir": -69.2,
     "elev": -21.3,
     "face": 330
    },
    {
     "id": "wash2",
     "dir": -69.2,
     "elev": -21.3,
     "face": 60
    },
    {
     "id": "maid",
     "dir": 161.0,
     "elev": -12.4,
     "face": 40
    },
    {
     "id": "roof",
     "dir": 79.0,
     "elev": -33.6,
     "face": 60
    },
    {
     "id": "terrace",
     "dir": -84.6,
     "elev": -18.1,
     "face": 245
    }
   ],
   "soon": true,
   "label": [
    7.8,
    13.6
   ]
  },
  "majlis2": {
   "ar": "المجلس العلوي",
   "floor": 1,
   "at": [
    10.05,
    10.35
   ],
   "yaw": 330,
   "to": [
    {
     "id": "hall2",
     "dir": 123.5,
     "elev": -26.9,
     "face": 250
    },
    {
     "id": "wash2",
     "dir": 114.7,
     "elev": -38,
     "face": 60
    }
   ],
   "soon": true,
   "size": "5.90 × 4.60 م",
   "label": [
    11.85,
    9.1
   ]
  },
  "wash2": {
   "ar": "المغاسل",
   "floor": 1,
   "at": [
    10.0,
    12.45
   ],
   "yaw": 60,
   "to": [
    {
     "id": "hall2",
     "dir": -170.1,
     "elev": -38,
     "face": 250
    },
    {
     "id": "majlis2",
     "dir": -116.8,
     "elev": -38,
     "face": 330
    },
    {
     "id": "bath5",
     "dir": -8.8,
     "elev": -29.6,
     "face": 40
    }
   ],
   "soon": true,
   "size": "3.00 × 2.00 م",
   "label": [
    10.4,
    12.6
   ]
  },
  "bath5": {
   "ar": "حمام الدور الأول",
   "floor": 1,
   "at": [
    13.1,
    12.3
   ],
   "yaw": 40,
   "to": [
    {
     "id": "wash2",
     "dir": -171.7,
     "elev": -38,
     "face": 60
    }
   ],
   "soon": true,
   "size": "2.70 × 2.00 م",
   "label": [
    13.5,
    12.6
   ],
   "short": "حمام"
  },
  "maid": {
   "ar": "غرفة العاملة",
   "floor": 1,
   "at": [
    3.7,
    18.0
   ],
   "yaw": 40,
   "to": [
    {
     "id": "hall2",
     "dir": -124.1,
     "elev": -36.2,
     "face": 250
    },
    {
     "id": "laundry",
     "dir": 44.1,
     "elev": -18.4,
     "face": 0
    }
   ],
   "soon": true,
   "size": "4.50 × 4.50 م",
   "label": [
    4.4,
    18.6
   ]
  },
  "laundry": {
   "ar": "الغسيل",
   "floor": 1,
   "at": [
    5.35,
    21.6
   ],
   "yaw": 0,
   "to": [
    {
     "id": "maid",
     "dir": -55.3,
     "elev": -38,
     "face": 40
    },
    {
     "id": "maidbath",
     "dir": 134.3,
     "elev": -38,
     "face": 215
    }
   ],
   "soon": true,
   "size": "2.10 × 2.50 م",
   "label": [
    5.65,
    21.7
   ]
  },
  "maidbath": {
   "ar": "حمام العاملة",
   "floor": 1,
   "at": [
    3.7,
    22.3
   ],
   "yaw": 215,
   "to": [
    {
     "id": "laundry",
     "dir": 12.0,
     "elev": -38,
     "face": 0
    }
   ],
   "soon": true,
   "size": "2.20 × 1.50 م",
   "label": [
    3.3,
    22.25
   ],
   "short": "حمام"
  },
  "roof": {
   "ar": "السطح",
   "floor": 1,
   "at": [
    9.9,
    21.6
   ],
   "yaw": 60,
   "to": [
    {
     "id": "hall2",
     "dir": -110.4,
     "elev": -12.4,
     "face": 250
    }
   ],
   "soon": true,
   "label": [
    10.9,
    22.0
   ]
  },
  "terrace": {
   "ar": "التراس الأمامي",
   "floor": 1,
   "at": [
    5.6,
    9.4
   ],
   "yaw": 245,
   "to": [
    {
     "id": "hall2",
     "dir": 40.3,
     "elev": -19.5,
     "face": 250
    }
   ],
   "soon": true,
   "label": [
    4.45,
    8.0
   ]
  }
 },
 "stills": [
  {
   "id": "front",
   "ar": "الواجهة من الزاوية",
   "focus": 58
  },
  {
   "id": "dusk",
   "ar": "الواجهة وقت المغرب",
   "focus": 52
  },
  {
   "id": "aerial",
   "ar": "من الأعلى",
   "focus": 50
  }
 ]
};
