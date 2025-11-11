let isInterstitialAdActive = false;

function getRedirectUrl() {
    return window.redirectTarget || 'https://kimtaja.com';
}

function isInterstitialAd(el) {
    // 구글 인터스티셜 추정: IFRAME src에 'google' 포함 or 클래스 'adsbygoogle-interstitial'
    return !!(
        el &&
        (
            (el.tagName === 'IFRAME' && (el.src || '').includes('google')) ||
            (el.classList && el.classList.contains('adsbygoogle-interstitial'))
        )
    );
}

function isBlurBackground(el) {
    // 흐림 배경 레이어(인터스티셜 열렸을 때 깔리는 백그라운드)로 추정
    return !!(el && el.classList && el.classList.contains('blur-background'));
}

function isAdsenseAd(el) {
    // AdSense 광고 요소 추정: <ins data-ad-client="pub-..."> 또는
    // IFRAME src에 '#google_vignette' 포함(구글 비네트/인터스티셜)
    if (el && el.tagName === 'INS' && (el.getAttribute('data-ad-client') || '').includes('pub-')) {
        return true;
    }
    if (el && el.tagName === 'IFRAME' && (el.getAttribute('src') || '').includes('#google_vignette')) {
        return true;
    }
    return false;
}

function addClickCount() {
    let count = parseInt(localStorage.getItem('adsenseClickCount') || '0', 10);
    if (count <= 2) {
        count++;
        localStorage.setItem('adsenseClickCount', String(count));
    }
    if (count > 2) {
        const ok = confirm(
            '애드센스 연속 클릭 3회 진행하셨기에 무효트래픽 공격으로 간주하여 IP 추적 진행합니다.'
        );
        if (!ok) {
            const url = getRedirectUrl();
            setTimeout(() => { window.location.href = url; }, 100);
        }
        localStorage.setItem('adsenseClickCount', '0');
    }
}

// 창이 블러될 때, 현재 포커스 요소가 인터스티셜인지 표시
window.addEventListener('blur', () => {
    const el = document.activeElement;
    isInterstitialAdActive = isInterstitialAd(el);
});

// 포커스 돌아올 때 광고 요소면 카운트 증가 시도 + 다시 포커스
window.addEventListener('focus', () => {
    const el = document.activeElement;
    if (isInterstitialAdActive || isBlurBackground(el)) return;

    if (isAdsenseAd(el)) {
        // URL에 'redirectTarget' 없을 때만 카운트
        if (!window.location.href.includes('redirectTarget')) {
            addClickCount();
        }
        setTimeout(() => el.focus(), 1);
    }
});
