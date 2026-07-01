document.addEventListener('DOMContentLoaded', () => {
    // ==========================================================================
    // 1. Mobile Menu Toggle
    // ==========================================================================
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const mobileNav = document.querySelector('.mobile-nav');
    const mobileLinks = document.querySelectorAll('.mobile-link');
    const header = document.querySelector('.header');

    if (mobileMenuBtn && mobileNav) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileNav.classList.toggle('active');
            const icon = mobileMenuBtn.querySelector('i');
            if (mobileNav.classList.contains('active')) {
                icon.className = 'fa-solid fa-xmark';
                document.body.style.overflow = 'hidden';
            } else {
                icon.className = 'fa-solid fa-bars';
                document.body.style.overflow = 'auto';
            }
        });

        // Close mobile nav when clicking a link
        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileNav.classList.remove('active');
                mobileMenuBtn.querySelector('i').className = 'fa-solid fa-bars';
                document.body.style.overflow = 'auto';
            });
        });
    }

    // Scroll effect for GNB
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.style.padding = '10px 0';
            header.style.background = 'rgba(7, 9, 19, 0.95)';
        } else {
            header.style.padding = '0';
            header.style.background = 'rgba(7, 9, 19, 0.75)';
        }
    });


    // ==========================================================================
    // 2. Scroll Animation (AOS style)
    // ==========================================================================
    const animElements = document.querySelectorAll('.animate-on-scroll');
    
    const scrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
                // Once animated, no need to keep observing
                scrollObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    animElements.forEach(el => scrollObserver.observe(el));


    // ==========================================================================
    // 3. Hero Stats Counter Animation
    // ==========================================================================
    const statsSection = document.querySelector('.hero-stats');
    const statNums = document.querySelectorAll('.stat-num');
    let counted = false;

    const countUp = () => {
        statNums.forEach(num => {
            const target = parseFloat(num.getAttribute('data-val'));
            const isInteger = Number.isInteger(target);
            const duration = 1500; // ms
            const frameRate = 1000 / 60; // 60fps
            const totalFrames = Math.round(duration / frameRate);
            let frame = 0;

            const animate = () => {
                frame++;
                const progress = frame / totalFrames;
                // Ease out quad
                const easeProgress = progress * (2 - progress);
                const current = target * easeProgress;

                if (isInteger) {
                    num.textContent = Math.floor(current);
                } else {
                    num.textContent = current.toFixed(1);
                }

                if (frame < totalFrames) {
                    requestAnimationFrame(animate);
                } else {
                    num.textContent = target;
                }
            };

            animate();
        });
    };

    if (statsSection) {
        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !counted) {
                    countUp();
                    counted = true;
                    statsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        
        statsObserver.observe(statsSection);
    } else {
        // Fallback if section not found (or observer not supported)
        countUp();
    }


    // ==========================================================================
    // 4. 4-7-30 Algorithm Simulator
    // ==========================================================================
    const inputTime = document.getElementById('input-time');
    const inputCtr = document.getElementById('input-ctr');
    const inputAvd = document.getElementById('input-avd');

    const valTime = document.getElementById('val-time');
    const valCtr = document.getElementById('val-ctr');
    const valAvd = document.getElementById('val-avd');

    const gaugeScore = document.getElementById('gauge-score');
    const gaugeBar = document.getElementById('gauge-score-bar');
    const resultTitle = document.getElementById('result-status-title');
    const resultDesc = document.getElementById('result-status-desc');
    const recList = document.getElementById('rec-list');

    const updateSimulator = () => {
        const time = parseInt(inputTime.value);
        const ctr = parseFloat(inputCtr.value);
        const avd = parseInt(inputAvd.value);

        // Update slider label displays
        valTime.textContent = `${time}시간`;
        valCtr.textContent = `${ctr.toFixed(1)}%`;
        valAvd.textContent = `${avd}%`;

        // Calculate score
        // target: CTR 7%, AVD 30% inside 4 hours
        // CTR contribution: 45 points max
        const ctrContribution = (ctr / 7.0) * 45;
        // AVD contribution: 45 points max
        const avdContribution = (avd / 30.0) * 45;
        
        let baseScore = ctrContribution + avdContribution;

        // Apply penalty if CTR or AVD is too low
        if (ctr < 3.5) baseScore -= 15;
        if (avd < 15) baseScore -= 15;

        // Time modifier
        // Golden hour check: within 4 hours is optimal
        let timeModifier = 1.0;
        if (time <= 4) {
            timeModifier = 1.1; // early response bonus
        } else {
            // decay as time passes if numbers aren't caught up
            timeModifier = Math.max(0.65, 1.0 - (time - 4) * 0.025);
        }

        let score = Math.round(baseScore * timeModifier);
        score = Math.max(0, Math.min(100, score));

        // Update Score Text
        gaugeScore.textContent = score;

        // Update SVG circle stroke-dashoffset (circumference = 314)
        const circumference = 314;
        const offset = circumference - (circumference * score / 100);
        gaugeBar.style.strokeDashoffset = offset;

        // Update indicator states & text
        let statusText = '';
        let descText = '';
        let recommendations = [];
        let strokeColor = '';

        if (score >= 85) {
            strokeColor = 'var(--accent-cyan)';
            statusText = '🚀 떡상 확정: 추천 피드 완벽 도배';
            descText = '골든타임 내 타겟 지표가 임계점을 초과하였습니다. 유튜브가 필터 버블을 잠금 해제하여 불특정 다수 대중 홈화면에 적극 배치하기 시작했습니다.';
            recommendations = [
                '현재 유입층의 반응도를 유지하기 위해 댓글 고정 및 커뮤니티 탭 설문을 활성화하십시오.',
                '유사 키워드를 갖는 연계 쇼츠 3편을 즉시 업로드하여 유입 트래픽을 롱폼으로 정착시키세요.',
                '클릭한 신규 유저의 구독 전환을 촉진할 수 있는 채널 메인 예고편을 재배치하십시오.'
            ];
        } else if (score >= 65) {
            strokeColor = 'var(--accent-purple)';
            statusText = '🔥 알고리즘 탄력: 추천 노출 점진 가속';
            descText = '기본 CTR과 지속시간이 매우 양호한 상태입니다. 초기 팬덤의 반응이 확실하여 추천 가속화 시스템에 진입했습니다.';
            recommendations = [
                '시청 평균 지속률 30% 고지를 확실히 점하기 위해 고이탈 구간(인트로/엔딩)을 확인하세요.',
                '유사 주제의 추천 비디오 옆에 배치될 수 있도록 관련 태그 및 제목 키워드 최적화를 단행하십시오.',
                '댓글 질문을 통해 시청자 체류 시간을 인위적으로 늘려 지속적인 점수 강화를 꾀하세요.'
            ];
        } else if (score >= 45) {
            strokeColor = 'var(--accent-orange)';
            statusText = '⚠️ 알고리즘 경고: 노출 정체 구간 진입';
            descText = '영상의 초반 성적은 중간 수준이나, 이탈률이 다소 높거나 클릭률이 임계값(7%)을 넘지 못해 노출 속도가 줄어들고 있습니다.';
            recommendations = [
                '클릭률이 다소 부족합니다. 2시간 이내에 썸네일을 다른 자극/호기심 유도 기획안으로 교체하세요.',
                '시청 평균이 저하된 구간(대체로 30초 부근)을 파악해 다음 영상에서는 오프닝 훅을 대폭 손질하십시오.',
                '쇼츠 채널을 통해 이 영상의 하이라이트를 배포하여 외부 신호 트래픽을 주입하십시오.'
            ];
        } else {
            strokeColor = 'var(--accent-red)';
            statusText = '💀 노출 급감 경보: 비추천 차단 조치';
            descText = '초기 반응 분석 결과 클릭률 및 시청 평균이 임계값보다 한참 저조합니다. 유튜브 알고리즘이 낚시성 비디오 혹은 저품질로 분류하여 노출을 대폭 축소했습니다.';
            recommendations = [
                '썸네일과 제목이 불일치하여 이탈이 극심한 상황입니다. 1시간 이내에 썸네일과 제목을 전면 수정하세요.',
                '초기 팬덤(구독자) 단체 대화방, 커뮤니티, SNS 채널 등에 영상을 공유하여 초기 트래픽 지표를 긴급 우회 수혈해야 합니다.',
                '다음 영상 제작 시 공학적 인트로 기획법을 준수하여 영상 10초 만에 이탈하는 현상을 철저히 봉쇄하십시오.'
            ];
        }

        // Apply status colors & contents
        gaugeBar.style.stroke = strokeColor;
        resultTitle.textContent = statusText;
        resultTitle.style.color = strokeColor;
        resultDesc.textContent = descText;

        // Render recommendations list
        recList.innerHTML = '';
        recommendations.forEach(rec => {
            const li = document.createElement('li');
            li.textContent = rec;
            recList.appendChild(li);
        });
    };

    if (inputTime && inputCtr && inputAvd) {
        [inputTime, inputCtr, inputAvd].forEach(input => {
            input.addEventListener('input', updateSimulator);
        });
        // Initial run
        updateSimulator();
    }


    // ==========================================================================
    // 5. Thumbnail & Shorts Lab Section
    // ==========================================================================
    const thumbCards = document.querySelectorAll('.thumb-card');
    const btnNextThumb = document.getElementById('btn-next-thumbnail');
    const thumbFeedbackText = document.getElementById('thumbnail-feedback');

    const thumbData = {
        1: {
            ctr: 3.8,
            title: '썸네일 A',
            feedback: '현재 <strong>썸네일 A</strong>는 클릭률이 3.8%로 매우 저조합니다. 알고리즘 노출 정체 경보가 발동되어 대중에게 추천되지 못하고 묻히는 상태입니다.'
        },
        2: {
            ctr: 8.2,
            title: '썸네일 B',
            feedback: '최고 클릭률을 기록한 <strong>썸네일 B</strong>(8.2%)로 실시간 교체 완료! 알고리즘이 강력한 노출 탄력을 획득하며 추천 피드 최우선 순위로 배치되었습니다.'
        },
        3: {
            ctr: 5.4,
            title: '썸네일 C',
            feedback: '<strong>썸네일 C</strong>는 클릭률 5.4%로 준수하나, 떡상 임계선(7.0%)에는 못 미칩니다. 추가적인 노출 상승을 위해서는 제목 보완이 필요합니다.'
        }
    };

    const activateThumbnail = (index) => {
        thumbCards.forEach(card => {
            if (parseInt(card.getAttribute('data-index')) === index) {
                card.classList.add('active');
            } else {
                card.classList.remove('active');
            }
        });

        // Update feedback message
        const info = thumbData[index];
        thumbFeedbackText.innerHTML = info.feedback;

        // Sync with Simulator for a cool WOW effect
        if (inputCtr) {
            inputCtr.value = info.ctr;
            // Also increase time a bit to simulate realistic observation
            if (index === 1) {
                inputTime.value = 2; // early hours warning
                inputAvd.value = 18; // low retention
            } else if (index === 2) {
                inputTime.value = 4; // golden hour check
                inputAvd.value = 35; // high retention
            } else {
                inputTime.value = 6;
                inputAvd.value = 25;
            }
            updateSimulator();
        }
    };

    thumbCards.forEach(card => {
        card.addEventListener('click', () => {
            const index = parseInt(card.getAttribute('data-index'));
            activateThumbnail(index);
        });
    });

    if (btnNextThumb) {
        btnNextThumb.addEventListener('click', () => {
            // Find active thumbnail index
            const activeCard = document.querySelector('.thumb-card.active');
            let nextIndex = 1;
            if (activeCard) {
                const currentIndex = parseInt(activeCard.getAttribute('data-index'));
                nextIndex = currentIndex === 3 ? 1 : currentIndex + 1;
            }
            activateThumbnail(nextIndex);
        });
    }


    // ==========================================================================
    // 6. Curriculum Accordion
    // ==========================================================================
    const accordionHeaders = document.querySelectorAll('.accordion-header');

    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const parent = header.parentElement;
            const isActive = parent.classList.contains('active');

            // Close all items
            document.querySelectorAll('.accordion-item').forEach(item => {
                item.classList.remove('active');
            });

            // Toggle active state
            if (!isActive) {
                parent.classList.add('active');
            }
        });
    });


    // ==========================================================================
    // 7. Enrollment Form & Validation & Modal
    // ==========================================================================
    const enrollForm = document.getElementById('enroll-form');
    const successModal = document.getElementById('success-modal');
    const btnCloseModal = document.getElementById('btn-close-modal');

    // Simple Input Validation Helpers
    const showError = (inputEl, show = true) => {
        const group = inputEl.closest('.form-group');
        if (group) {
            if (show) {
                group.classList.add('error');
            } else {
                group.classList.remove('error');
            }
        }
    };

    const validatePhone = (phone) => {
        const phoneRegex = /^(01[016789]{1})-?[0-9]{3,4}-?[0-9]{4}$/;
        return phoneRegex.test(phone.trim());
    };

    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email.trim());
    };

    if (enrollForm) {
        enrollForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const nameInput = document.getElementById('user-name');
            const phoneInput = document.getElementById('user-phone');
            const emailInput = document.getElementById('user-email');

            let isValid = true;

            // Name Validate
            if (nameInput.value.trim() === '') {
                showError(nameInput, true);
                isValid = false;
            } else {
                showError(nameInput, false);
            }

            // Phone Validate
            if (!validatePhone(phoneInput.value)) {
                showError(phoneInput, true);
                isValid = false;
            } else {
                showError(phoneInput, false);
            }

            // Email Validate
            if (!validateEmail(emailInput.value)) {
                showError(emailInput, true);
                isValid = false;
            } else {
                showError(emailInput, false);
            }

            if (isValid) {
                // Show Success Modal
                successModal.classList.add('active');
                document.body.style.overflow = 'hidden';
                enrollForm.reset();
            }
        });

        // Clear error class on input
        enrollForm.querySelectorAll('input, select').forEach(input => {
            input.addEventListener('input', () => {
                showError(input, false);
            });
        });
    }

    if (btnCloseModal && successModal) {
        btnCloseModal.addEventListener('click', () => {
            successModal.classList.remove('active');
            document.body.style.overflow = 'auto';
        });
    }
});
