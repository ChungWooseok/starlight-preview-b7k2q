window.SAJUBOSAL_TEACHERS = {
  wolha: {
    name: '월하도사',
    hanja: '月下道士',
    role: '달빛 사주 · 타로 · 궁합',
    description: '달빛 아래의 도사. 은은하고 다정한 결로 사주와 타로, 두 사람의 궁합을 차분히 살펴봅니다.',
    portrait: 'assets/teacher-01-wolha.webp',
    voice: {
      hello: 'assets/voice/wolha-hello.mp3',
      closing: 'assets/voice/wolha-closing.mp3'
    }
  },
  cheongun: {
    name: '청운도사',
    hanja: '靑雲道士',
    role: '사주 · 명리 · 진로운',
    description: '푸른 구름처럼 맑고 트인 도사. 명리의 흐름을 시원하고 담백하게 짚어, 일과 진로의 방향을 함께 생각합니다.',
    portrait: 'assets/teacher-02-cheongun.webp',
    voice: {
      hello: 'assets/voice/cheongun-hello.mp3',
      closing: 'assets/voice/cheongun-closing.mp3'
    }
  },
  wolhyang: {
    name: '월향도사',
    hanja: '月香道士',
    role: '살림 · 가족 · 돈 흐름',
    description: '달빛 향기처럼 스며드는 도사. 집안의 살림과 가족의 마음, 돈의 흐름을 따뜻하고 현실적인 눈으로 살핍니다.',
    portrait: 'assets/teacher-03-wolhyang.webp',
    voice: {
      hello: 'assets/voice/wolhyang-hello.mp3',
      closing: 'assets/voice/wolhyang-closing.mp3'
    }
  },
  taesan: {
    name: '태산도사',
    hanja: '泰山道士',
    role: '금전운 · 투자 성향 풀이 도사',
    description: '큰 산처럼 묵직한 태산도사. 사주를 바탕으로 타고난 금전운과 주식 투자 성향, 재물을 모으고 지키는 습관을 차근히 살펴봅니다.',
    portrait: 'assets/teacher-04-taesan.webp',
    voice: {
      hello: 'assets/voice/taesan-hello.mp3',
      closing: 'assets/voice/taesan-closing.mp3'
    }
  },
  cheonsu: {
    name: '천수도사',
    hanja: '千手道士',
    role: '인생 큰 흐름 · 신비감',
    description: '천 개의 손으로 살피는 도사. 삶의 큰 굴곡과 전환점을 넓게 품고 다독이는 시선으로 살펴봅니다.',
    portrait: 'assets/teacher-05-cheonsu.webp',
    voice: {
      hello: 'assets/voice/cheonsu-hello.mp3',
      closing: 'assets/voice/cheonsu-closing.mp3'
    }
  },
  cheongi: {
    name: '천기도사',
    hanja: '天機道士',
    role: '하늘 기운 · 지혜',
    description: '하늘의 때와 이치를 읽는 도사. 깊고 여유로운 목소리로 오행의 흐름과 지혜로운 선택을 풀어봅니다.',
    portrait: 'assets/teacher-06-cheongi.webp',
    voice: {
      hello: 'assets/voice/cheongi-hello.mp3',
      closing: 'assets/voice/cheongi-closing.mp3'
    }
  }
};

window.SAJUBOSAL_TEACHER_ORDER = ['wolha', 'cheongun', 'wolhyang', 'taesan', 'cheonsu', 'cheongi'];

window.SAJUBOSAL_TEACHER_LABEL = function (teacher) {
  if (!teacher) return '';
  return teacher.hanja ? `${teacher.name}(${teacher.hanja})` : teacher.name;
};
