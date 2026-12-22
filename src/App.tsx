import { ACADEMY_LEGAL_NOTICE } from './academyContent';
import { useState } from 'react';
import { SiNaver, SiInstagram } from 'react-icons/si';
import { FiHome, FiMapPin, FiMonitor } from 'react-icons/fi';
import { SiteCard, type SiteInfo } from './components/SiteCard';
import { AdmissionForm } from './components/AdmissionForm';
import { AcademyInfo } from './components/AcademyInfo';
import { ADMISSION_BOOKING_URL, ACADEMY_PLACE_URL, ACADEMY_PHONE_URL } from './academyLinks';

const PROGRAMS: SiteInfo[] = [
  {
    id: '1',
    title: '성적표 만들기',
    description: '학생들의 성적과 평가를 간편하게 작성하고 관리할 수 있는 성적표 생성 도구입니다.',
    url: 'https://evaluationsheet.pages.dev/',
    imageUrl: '/report_card_thumb.png',
    tag: 'Management'
  },
  {
    id: '2',
    title: '파닉스 플립북',
    description: '아이들이 즐겁게 파닉스 규칙을 익힐 수 있는 반응형 디지털 플립북입니다.',
    url: '/flipbook/index.html',
    imageUrl: '/phonics_flipbook_thumb.png',
    tag: 'Phonics'
  },
  {
    id: '3',
    title: '내신 트래커',
    description: '학생들의 내신 성적 변화 추이와 학습 진행 상황을 체계적으로 추적하고 관리합니다.',
    url: 'https://examflow-5do.pages.dev',
    imageUrl: '/exam_flow_thumb.png',
    tag: 'Tracker'
  },
  {
    id: '4',
    title: '통번역 교재 인쇄',
    description: '학원 전용 통번역 학습 교재를 원하는 세션에 맞춰 깔끔하게 인쇄 포맷으로 생성합니다.',
    url: 'https://ivotextbook0313.jiwanism.workers.dev',
    imageUrl: '/ivotextbook_thumb.png',
    tag: 'Material'
  },
  {
    id: '5',
    title: '통번역 수업 프로그램',
    description: '체계적인 영어 해석 및 번역, 롤플레이 학습을 지원하는 쌍방향 수업 툴입니다.',
    url: 'https://willgrow-translation2-0.jiwanism.workers.dev',
    imageUrl: '/willgrow_translation_thumb.png',
    tag: 'Learning'
  },
  {
    id: '6',
    title: '통번역 받아쓰기',
    description: '오디오를 듣고 딕테이션 훈련을 할 수 있는 주니어 레벨 전용 받아쓰기 앱입니다.',
    url: 'https://junior-dictation.jiwanism.workers.dev',
    imageUrl: '/junior_dictation_thumb.png',
    tag: 'Listening'
  },
  {
    id: '7',
    title: '입학 상담서',
    description: '신규 원생 학부모님 대상 맞춤형 입학 상담 및 안내를 지원하는 스마트 폼입니다.',
    url: '/admission/index.html',
    imageUrl: '/willgrow_admission_thumb.png',
    tag: 'Admission'
  },
  {
    id: '8',
    title: '학교별 하교 시간 안내',
    description: '초등학교 및 중학교의 학교별, 학년별, 요일별 하교 시간과 교시를 한 눈에 확인할 수 있습니다.',
    url: '/학교스케줄.html',
    imageUrl: '/school_schedule_thumb.png',
    tag: 'Schedule'
  },
  {
    id: '11',
    title: '디지털 타임타이머',
    description: '어학원 수업 및 자습 환경에서 높은 집중력을 유지할 수 있도록 돕는 직관적인 타이머입니다.',
    url: '/time-timer/index.html',
    imageUrl: '/time_timer_thumb.png',
    tag: 'Utility'
  },
  {
    id: '12',
    title: '스탬프 티어 시스템',
    description: '나노바나나 테마의 게이미피케이션 스탬프 및 티어 관리 시스템입니다. 팀별로 요원들의 포인트를 관리하세요.',
    url: '/stamp-tier/index.html',
    imageUrl: '/stamp-tier/challenger.png',
    tag: 'Management'
  },
  {
    id: '13',
    title: '윌그로우 이벤트',
    description: '학원 내 다양한 이벤트 및 행사를 관리하고 학생들의 참여를 유도하는 호스트 전용 대시보드입니다.',
    url: 'https://willgrowgame.onrender.com/host',
    imageUrl: '/logo.png',
    tag: 'Event'
  },
  {
    id: '14',
    title: '모두의 뽑기 (랜덤게임)',
    description: '수업 시간에 활용할 수 있는 다채로운 랜덤 뽑기 및 게임 도구 모음입니다.',
    url: '/pickall/index.html',
    imageUrl: '/random_game_thumb.png', // TODO: 실제 썸네일 이미지로 변경 필요
    tag: 'Game'
  },
  {
    id: '15',
    title: '파닉스 액티비티 게임',
    description: '교실 화면에 띄워 전체 학급이 함께하는 파닉스 복습 게임 5종(플래시리드·미싱레터·오드원아웃·메모리매치·워드밤).',
    url: '/phonics-activity/games.html',
    imageUrl: '/phonics.png',
    tag: 'Phonics'
  },
  {
    id: '16',
    title: '파닉스 빙고 (인쇄용)',
    description: '학생용 파닉스 빙고 카드를 선택하고 바로 인쇄할 수 있는 시트입니다.',
    url: '/phonics-activity/bingo.html',
    imageUrl: '/phonics_flipbook_thumb.png',
    tag: 'Phonics'
  },
  {
    id: '17',
    title: '액티비티 데이 운영계획',
    description: '리서치 기반 파닉스 액티비티 데이 운영 가이드(진행안·반별 적용·근거 자료).',
    url: '/phonics-activity/plan.html',
    imageUrl: '/report_card_thumb.png',
    tag: 'Guide'
  }
];

function App({ copyrightYear = new Date().getFullYear() }: { copyrightYear?: number }) {
  const [currentView, setCurrentView] = useState<'landing' | 'admission'>('landing');
  const [showPrograms, setShowPrograms] = useState(false);
  const [playHeroVideo, setPlayHeroVideo] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');



  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLoginPassword(e.target.value);
    setLoginError('');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginPassword === 'jctj8877') {
      setIsAuthenticated(true);
      setShowLoginModal(false);
      setShowPrograms(true);
      setLoginPassword('');
      setTimeout(() => {
        document.getElementById('programs')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      setLoginError('비밀번호가 올바르지 않습니다.');
    }
  };

  const handleTeacherLinkClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }

    setShowPrograms(!showPrograms);
    // Smooth scroll specifically to programs section if opening
    if (!showPrograms) {
      setTimeout(() => {
        document.getElementById('programs')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  if (currentView === 'admission') {
    return (
      <div className="min-h-screen bg-[#f1f3f6]">
        <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-100 flex items-center px-4 md:px-8 py-3 no-print">
          <button 
            onClick={() => { setCurrentView('landing'); window.scrollTo(0, 0); }} 
            className="flex items-center gap-2 text-gray-600 hover:text-[#4d76bf] transition-colors font-medium text-sm sm:text-base py-2 px-4 rounded-lg hover:bg-gray-50 border-none bg-transparent cursor-pointer font-inherit"
          >
            <FiHome size={18} /> 홈페이지로 돌아가기
          </button>
        </div>
        <p className="consultation-form-note">예약 후 학원에서 안내받으신 경우 작성하는 사전 상담서입니다. 첫 방문 예약은 <a href={ADMISSION_BOOKING_URL} target="_blank" rel="noopener noreferrer">네이버 입학 상담 예약</a>을 이용해 주세요.</p>
        <AdmissionForm />
      </div>
    );
  }

  return (
    <div className="landing-container">

      {/* Navigation Bar */}
      <nav className="navbar">
        <div className="navbar-container">
          <div className="navbar-brand-group">
            <div className="navbar-logo">
              <img src="/logo.png" alt="윌그로우어학원 로고" className="logo-img" />
              <span className="logo-text">윌그로우어학원 <span className="logo-campus">태전2국제캠퍼스</span></span>
            </div>
            
            <div className="navbar-divider"></div>
            
            <div className="navbar-partner">
              <span className="partner-title">국제통번역자원봉사단</span>
              <div className="partner-sub">
                <span className="partner-reg">문화체육관광부 등록(2005-20호)</span>
              </div>
            </div>
          </div>
          <div className="navbar-links">
            <a href="#hero">
              <FiHome size={16} />
              홈
            </a>
            <a href="#contact-locations">
              <FiMapPin size={16} />
              오시는 길
            </a>
            <a href="https://blog.naver.com/willgrowtj" target="_blank" rel="noopener noreferrer">
              <SiNaver aria-hidden="true" focusable="false" size={14} color="#03C75A" />
              블로그
            </a>
            <a href="https://www.instagram.com/willgrow.official.tj" target="_blank" rel="noopener noreferrer">
              <SiInstagram aria-hidden="true" focusable="false" size={16} color="#E4405F" />
              인스타그램
            </a>
            <a href="#" onClick={handleTeacherLinkClick}>
              <FiMonitor size={16} />
              선생님용
            </a>
            <a href={ADMISSION_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="nav-cta">상담 예약 ↗</a>
          </div>
        </div>
      </nav>

      <main id="main-content">
      {/* Hero Section */}
      <section id="hero" className="hero-section">
        <div className="hero-video-bg" id="hero-background-video">
          {playHeroVideo && <iframe
            title="윌그로우어학원 활동 영상"
            src="https://www.youtube.com/embed/p1-U7eoCEic?autoplay=1&mute=1&controls=0&showinfo=0&rel=0&playsinline=1&loop=1&playlist=p1-U7eoCEic"
            allow="autoplay; encrypted-media"
            allowFullScreen
          ></iframe>}
        </div>
        <div className="hero-overlay"></div>

        <div className="hero-content">
          <div className="hero-badge">경기 광주 태전동 · 초등·중등 영어</div>
          <h1 className="hero-title">초1 파닉스부터 중등까지,<br className="hero-line-break" /> 말하고 설명하는 영어를<br className="hero-line-break" /> 배웁니다</h1>
          <p className="hero-subtitle">
            윌그로우 자체교재 · 이중언어 스피킹 · 설명하는 문법<br />태전2국제캠퍼스에서 아이의 다음 학습을 함께 준비합니다.
          </p>
          <div className="hero-actions">
            <a href={ADMISSION_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">입학 상담·레벨테스트 예약 ↗</a>
            <a href="#admission" className="hero-info-link">수업·상담 안내 보기 ↓</a>
          </div>
          <div className="hero-contact-links">
            <a href={ACADEMY_PHONE_URL}>전화 0507-1356-0671</a>
            <a href={ACADEMY_PLACE_URL} target="_blank" rel="noopener noreferrer" aria-label="윌그로우 태전2 네이버 지도 새 창에서 열기">네이버 지도 ↗</a>
          </div>
          <button type="button" className="hero-video-toggle" aria-controls="hero-background-video" aria-pressed={playHeroVideo} onClick={() => setPlayHeroVideo(playing => !playing)}>
            {playHeroVideo ? '배경 영상 정지' : '학원 활동 배경 영상 재생'}
          </button>
        </div>
      </section>

      <AcademyInfo onOpenForm={() => { setCurrentView('admission'); window.scrollTo(0, 0); }} />

      {/* Contact / Location Section */}
      <section id="contact-locations" className="contact-locations-section">
        <div className="section-header">
          <h2 className="section-title">오시는 길</h2>
          <p className="section-desc">가까운 윌그로우어학원 캠퍼스를 찾아보세요.</p>
        </div>
        <div className="campus-cards-grid">
          {/* Taegun Campus Card */}
          <a href="https://map.naver.com/p/entry/place/1694768560?c=15.00,0,0,0,dh&placePath=/home?from=map&fromPanelNum=1&additionalHeight=76&timestamp=202603171634&locale=ko&svcName=map_pcv5" target="_blank" rel="noopener noreferrer" className="campus-card">
            <div className="campus-card-content">
              <h3>📍 태전2국제캠퍼스</h3>
              <p>경기도 광주시 태성로 130-1, 304호</p>
              <span className="campus-arrow">길찾기 ➔</span>
            </div>
          </a>

          {/* Gosan Campus Card */}
          <a href="https://map.naver.com/p/entry/place/1251843727?c=15.00,0,0,0,dh&placePath=/home?from=map&fromPanelNum=1&additionalHeight=76&timestamp=202603171635&locale=ko&svcName=map_pcv5" target="_blank" rel="noopener noreferrer" className="campus-card">
            <div className="campus-card-content">
              <h3>📍 고산캠퍼스</h3>
              <p>경기 광주시 오포안로 409 2층</p>
              <span className="campus-arrow">길찾기 ➔</span>
            </div>
          </a>
        </div>
      </section>



      {/* Programs Section */}
      {showPrograms && <section id="programs" className="programs-section">
        <div className="section-header">
          <h2 className="section-title">선생님용</h2>
          <p className="section-desc">영어 실력을 확실하게 키워줄 다양한 교육 도구와 리소스를 만나보세요.</p>
        </div>
        
          <div className="programs-grid">
            {PROGRAMS.map((site) => (
              <SiteCard key={site.id} site={site} />
            ))}
          </div>
      </section>}

      </main>

      {/* Footer */}
      <footer id="contact" className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <div className="navbar-brand-group" style={{ marginBottom: '20px' }}>
              <div className="navbar-logo">
                <img src="/logo.png" alt="윌그로우어학원 로고" className="logo-img" />
                <span className="logo-text">윌그로우어학원 <span className="logo-campus">태전2국제캠퍼스</span></span>
              </div>
              <div className="navbar-divider footer-divider"></div>
              <div className="navbar-partner">
                <span className="partner-title footer-partner-title">국제통번역자원봉사단</span>
                <div className="partner-sub">
                  <span className="partner-reg">문화체육관광부 등록(2005-20호)</span>
                </div>
              </div>
            </div>
            <p className="footer-desc" style={{ marginTop: '0' }}>영어로 지식기부의 기회와 경험을 만들어주는 학원</p>
          </div>
          <div className="footer-links">
            <h3>빠른 링크</h3>
            <a href="#hero" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <FiHome size={14} />
              홈
            </a>
            <a href="#contact-locations" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <FiMapPin size={14} />
              오시는 길
            </a>
            <a href="#admission">입학 안내</a>
            <a href={ADMISSION_BOOKING_URL} target="_blank" rel="noopener noreferrer">입학 상담 예약 ↗</a>
            <a href="/site-statistics.html">사이트 이용 통계 안내</a>
            <button type="button" className="footer-teacher-link" onClick={handleTeacherLinkClick}>선생님용</button>
          </div>
          <div className="footer-social">
            <h3>소셜 미디어</h3>
            <a href="https://blog.naver.com/willgrowtj" target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <SiNaver aria-hidden="true" focusable="false" size={14} color="#03C75A" />
              네이버 블로그 ↗
            </a>
            <a href="https://www.instagram.com/willgrow.official.tj" target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <SiInstagram aria-hidden="true" focusable="false" size={16} color="#E4405F" />
              인스타그램 ↗
            </a>
          </div>
          <div className="footer-contact">
            <h3>오시는 길</h3>
            <div className="campus-links">
              <p>
                📍 <a href="https://map.naver.com/p/entry/place/1694768560?c=15.00,0,0,0,dh&placePath=/home?from=map&fromPanelNum=1&additionalHeight=76&timestamp=202603171634&locale=ko&svcName=map_pcv5" target="_blank" rel="noopener noreferrer" className="map-link">태전2국제캠퍼스: 경기도 광주시 태성로 130-1, 304호</a>
              </p>
              <p>
                📍 <a href="https://map.naver.com/p/entry/place/1251843727?c=15.00,0,0,0,dh&placePath=/home?from=map&fromPanelNum=1&additionalHeight=76&timestamp=202603171635&locale=ko&svcName=map_pcv5" target="_blank" rel="noopener noreferrer" className="map-link">고산캠퍼스: 경기 광주시 오포안로 409 2층</a>
              </p>
            </div>
            <p className="footer-phone">
              📞 <a href="tel:0507-1356-0671" className="phone-link">0507-1356-0671</a>
            </p>
          </div>
        </div>
        <div className="footer-bottom">
          <p className="footer-legal">{ACADEMY_LEGAL_NOTICE}</p>
          <p>&copy; {copyrightYear} Willgrow Language Institute. All rights reserved.</p>
        </div>
      </footer>

      {/* Teacher Login Modal */}
      {showLoginModal && (
        <div className="modal-overlay" onClick={() => setShowLoginModal(false)}>
          <div className="modal-content" role="dialog" aria-modal="true" aria-labelledby="teacher-login-title" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 id="teacher-login-title">선생님 로그인</h3>
              <button className="modal-close" aria-label="로그인 창 닫기" onClick={() => setShowLoginModal(false)}>×</button>
            </div>
            <form onSubmit={handleLoginSubmit} className="login-form">
              <div className="form-group">
                <label htmlFor="teacher-password">비밀번호</label>
                <input 
                  id="teacher-password"
                  type="password" 
                  name="password" 
                  value={loginPassword} 
                  onChange={handleLoginChange} 
                  placeholder="비밀번호 입력"
                  required 
                />
              </div>
              {loginError && <p className="error-msg">{loginError}</p>}
              <button type="submit" className="btn btn-primary login-btn">로그인</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
