document.addEventListener('DOMContentLoaded', () => {
    const navbar = document.querySelector('.navbar');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, activeObserver) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                activeObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-in-up').forEach(el => observer.observe(el));

    // Dynamic mouse tracking for card cyber-glow effects
    const handleOnMouseMove = e => {
        const { currentTarget: target } = e;
        const rect = target.getBoundingClientRect(),
            x = e.clientX - rect.left,
            y = e.clientY - rect.top;

        target.style.setProperty("--mouse-x", `${x}px`);
        target.style.setProperty("--mouse-y", `${y}px`);
    };

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                return;
            }

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    const smartInput = document.getElementById('smartInput');
    const demoResult = document.getElementById('demoResult');

    const escapeHtml = (value) => value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');

    const addTag = (className, label, value) => {
        if (!value) return '';
        return `<div class="tag ${className}">${label}: <strong>${escapeHtml(value)}</strong></div>`;
    };

    const parseSmartInput = (rawValue) => {
        const original = rawValue.trim();
        const text = original.toLowerCase();
        const parsed = [];
        let task = original;

        const arriveMatch = text.match(/(?:when|while)\s+(?:i\s+)?(?:am\s+|'m\s+)?(?:arrive|arriving|get|getting|reach|reaching)\s+(?:(?:at|to)\s+)?(.+?)(?:\s+remind|\s*$)/i);
        const leaveMatch = text.match(/(?:when|while)\s+(?:i\s+)?(?:am\s+|'m\s+)?(?:leave|leaving|depart|departing|exit|exiting)\s+(?:(?:from)\s+)?(.+?)(?:\s+remind|\s*$)/i);
        const batteryMatch = text.match(/battery\s+(?:is|at|hits|reaches|drops to|below)?\s*(\d{1,3})\s*%?/i);
        const chargerMatch = text.match(/charger\s+(connected|disconnected)|(?:plugged|unplugged)\s+(?:in|out)?/i);
        const durationActivityMatch = text.match(/(?:after|for)\s+(\d+)\s*(minutes?|mins?|hours?|hrs?)\s+(walking|walk|running|run|cycling|driving|drive|still|stationary)/i);
        const countdownMatch = text.match(/(?:in|after)\s+(\d+)\s*(minutes?|mins?|hours?|hrs?)\b/i);
        const dayMatch = text.match(/\b(today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|next\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday))\b/i);
        const irctcMatch = text.match(/\b(?:pnr|irctc|train|coach|berth|seat|depart|departure)\b/i);

        if (arriveMatch) {
            parsed.push({ className: 'tag-location', label: 'Location', value: arriveMatch[1] });
            parsed.push({ className: 'tag-transition', label: 'Action', value: 'Arrive' });
            task = task.substring(0, arriveMatch.index).trim();
        } else if (leaveMatch) {
            parsed.push({ className: 'tag-location', label: 'Location', value: leaveMatch[1] });
            parsed.push({ className: 'tag-transition', label: 'Action', value: 'Leave' });
            task = task.substring(0, leaveMatch.index).trim();
        }

        if (batteryMatch) {
            const percent = Math.max(0, Math.min(100, Number(batteryMatch[1])));
            parsed.push({ className: 'tag-device', label: 'Device', value: `Battery ${percent}%` });
        } else if (chargerMatch) {
            parsed.push({ className: 'tag-device', label: 'Device', value: text.includes('disconnect') || text.includes('unplug') ? 'Charger disconnected' : 'Charger connected' });
        }

        if (durationActivityMatch) {
            parsed.push({ className: 'tag-activity', label: 'Activity', value: `${durationActivityMatch[3]} for ${durationActivityMatch[1]} ${durationActivityMatch[2]}` });
        } else if (countdownMatch) {
            parsed.push({ className: 'tag-time', label: 'Countdown', value: `${countdownMatch[1]} ${countdownMatch[2]}` });
        }

        if (dayMatch) {
            parsed.push({ className: 'tag-time', label: 'Date', value: dayMatch[1] });
        }

        if (irctcMatch) {
            parsed.push({ className: 'tag-travel', label: 'Travel', value: 'Train/IRCTC details detected' });
        }

        task = task
            .replace(/remind me to/i, '')
            .replace(/remind me when/i, '')
            .replace(/remind me/i, '')
            .replace(/wake me up/i, 'wake up')
            .trim();

        if (task && !/^when\b|^after\b|^in\b/i.test(task)) {
            parsed.unshift({ className: 'tag-task', label: 'Task', value: task });
        }

        return parsed;
    };

    const renderSmartInput = () => {
        if (!smartInput || !demoResult) return;

        const value = smartInput.value;
        if (!value.trim()) {
            demoResult.innerHTML = '<span class="placeholder">Type a reminder sentence to see what ULTRA can extract.</span>';
            return;
        }

        const parsed = parseSmartInput(value);
        if (!parsed.length) {
            demoResult.innerHTML = '<span class="placeholder">Listening for time, place, activity, device, or travel details...</span>';
            return;
        }

        demoResult.innerHTML = parsed.map(item => addTag(item.className, item.label, item.value)).join('');
    };

    if (smartInput && demoResult) {
        smartInput.addEventListener('input', renderSmartInput);

        document.querySelectorAll('.example-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                smartInput.value = chip.dataset.example || '';
                smartInput.focus();
                renderSmartInput();
            });
        });
    }

    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');

            faqItems.forEach(faq => {
                faq.classList.remove('active');
                faq.querySelector('.faq-answer').style.maxHeight = null;
            });

            if (!isActive) {
                item.classList.add('active');
                const answer = item.querySelector('.faq-answer');
                answer.style.maxHeight = `${answer.scrollHeight}px`;
            }
        });
    });

    const scrollLeft = document.getElementById('scrollLeft');
    const scrollRight = document.getElementById('scrollRight');
    const showcaseGallery = document.getElementById('showcaseGallery');

    if (scrollLeft && scrollRight && showcaseGallery) {
        scrollLeft.addEventListener('click', () => {
            showcaseGallery.scrollBy({ left: -420, behavior: 'smooth' });
        });
        scrollRight.addEventListener('click', () => {
            showcaseGallery.scrollBy({ left: 420, behavior: 'smooth' });
        });
    }

    // Reviews logic
    const reviewsContainer = document.getElementById('reviewsContainer');
    if (reviewsContainer) {
        const allReviews = [
            { name: "Hemant Suthar", stars: 5, text: "Getring time to time reminder and lot of thing available. Everything perfect" },
            { name: "Alen Stanley", stars: 5, text: "This app simplifies a lot of daily task good app recommended for everyday use" },
            { name: "Wayne Miller", stars: 5, text: "Edit, this thing just keeps getting better and better. Definitely an app worth paying a couple dollars for. The AI input is just spectacular. Just awesome. Easy way to remind me of things based on time, location, etc" },
            { name: "乃ㄥ丨几ᗪ乃卂ㄒ", stars: 5, text: "awesome app. I've been searching for one like this for a long time." },
            { name: "Wahid Hussain", stars: 4, text: "Currently, when the checkmark is clicked, the task is marked as completed immediately. Could you add a confirmation dialog before completing the task or an Undo option after completion would also be helpful. Thanks." },
            { name: "Ankit Sharma", stars: 5, text: "The only thing I don't like is the occasional Toast notification for Geofence other than that it works like a charm. I downloaded this for location reminders, I added some and then forgot about them and then months later I was pleasantly surprised to see it pop up right before I arrived at the specified location." },
            { name: "Yashaswini M S", stars: 5, text: "Simple, innovative and incredibly useful for everyday life." },
            { name: "Preethi Sachin", stars: 5, text: "simple and uswful for daily reminders and tasks" },
            { name: "vikas raj", stars: 5, text: "I really love this app, really so good, which keeps me remind everything" },
            { name: "Adith GM", stars: 5, text: "Hi Sreejith, Great Work. Love your App." },
            { name: "Sashi V", stars: 5, text: "Multi functional app for various activity based tasks and device based alarms especially on battery related." },
            { name: "sudheer singampalli", stars: 5, text: "wonderfully useful!!" },
            { name: "Syam Vijaya Krishnan", stars: 5, text: "Awesome!" },
            { name: "XBEAST", stars: 5, text: "Amazing App" },
            { name: "Prasanna Hegde", stars: 5, text: "very good" },
            { name: "Rohit Pokala", stars: 5, text: "Nice app" },
            { name: "Manoj Kumar Nayak", stars: 5, text: "super app" },
            { name: "Kwabena Amankwah", stars: 3, text: "I find this reminder app very useful. It would be great to have an early reminder feature added in future updates." }
        ];

        // Shuffle array using Fisher-Yates
        const shuffledReviews = [...allReviews];
        for (let i = shuffledReviews.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffledReviews[i], shuffledReviews[j]] = [shuffledReviews[j], shuffledReviews[i]];
        }

        // Select top 6
        const selectedReviews = shuffledReviews.slice(0, 6);

        // Render reviews
        selectedReviews.forEach((review, index) => {
            const delay = index * 0.1;
            const article = document.createElement('article');
            article.className = 'review-card fade-in-up';
            if (delay > 0) article.style.transitionDelay = `${delay}s`;

            const starCount = review.stars || 5;
            const starsText = '★'.repeat(starCount) + '☆'.repeat(5 - starCount);

            article.innerHTML = `
                <div class="stars" aria-label="${starCount} out of 5 stars">${starsText}</div>
                <p>"${review.text}"</p>
                <span class="reviewer-name">- ${review.name}</span>
            `;
            article.addEventListener('mousemove', handleOnMouseMove);
            reviewsContainer.appendChild(article);
            
            // Add to IntersectionObserver to animate on scroll
            if (typeof observer !== 'undefined') {
                observer.observe(article);
            }
        });
    }

    // Copy email to clipboard with visual confirmation
    const copyEmailBtn = document.getElementById('copyEmailBtn');
    if (copyEmailBtn) {
        copyEmailBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            const email = 'ultraappsupport@gmail.com';
            let copied = false;

            if (navigator.clipboard && navigator.clipboard.writeText) {
                try {
                    await navigator.clipboard.writeText(email);
                    copied = true;
                } catch (_) {
                    copied = false;
                }
            }

            if (!copied) {
                try {
                    const textArea = document.createElement('textarea');
                    textArea.value = email;
                    textArea.style.position = 'fixed';
                    textArea.style.left = '-9999px';
                    textArea.style.top = '-9999px';
                    document.body.appendChild(textArea);
                    textArea.focus();
                    textArea.select();
                    document.execCommand('copy');
                    document.body.removeChild(textArea);
                } catch (err) {
                    console.warn('Clipboard fallback notice:', err);
                }
            }

            const label = copyEmailBtn.querySelector('.copy-label');
            const originalText = label ? label.textContent : 'Copy';
            copyEmailBtn.classList.add('copied');
            if (label) label.textContent = 'Copied!';
            setTimeout(() => {
                copyEmailBtn.classList.remove('copied');
                if (label) label.textContent = originalText;
            }, 2200);
        });
    }

    // Multi-Language Interactive Showcase
    const langData = {
        en: {
            title: "English (Global / Default)",
            desc: "Full interface, alarm popups, background foreground services, notifications, and home screen widgets adapt automatically to your locale.",
            reminderTitle: "Take vitamin supplements",
            triggerTag: "📍 Location: Home",
            time: "08:30 AM",
            snooze: "Snooze 10m",
            dismiss: "Dismiss",
            snoozedNotice: "Snoozed for 10 min",
            dismissedNotice: "Alarm dismissed"
        },
        es: {
            title: "Español (Spanish)",
            desc: "Interfaz completa, pantallas de alarma, servicios en segundo plano, notificaciones y widgets de pantalla de inicio adaptados nativamente.",
            reminderTitle: "Tomar suplementos vitamínicos",
            triggerTag: "📍 Ubicación: Casa",
            time: "08:30",
            snooze: "Posponer 10 min",
            dismiss: "Descartar",
            snoozedNotice: "Pospuesto 10 min",
            dismissedNotice: "Alarma descartada"
        },
        de: {
            title: "Deutsch (German)",
            desc: "Vollständige Benutzeroberfläche, Alarm-Overlays, Hintergrunddienste, Benachrichtigungen und Startbildschirm-Widgets auf Deutsch.",
            reminderTitle: "Vitamine einnehmen",
            triggerTag: "📍 Standort: Zuhause",
            time: "08:30",
            snooze: "Schlummern 10 Min.",
            dismiss: "Schließen",
            snoozedNotice: "10 Min. zurückgestellt",
            dismissedNotice: "Alarm beendet"
        },
        fr: {
            title: "Français (French)",
            desc: "Interface complète, popups d'alarme, services d'arrière-plan, notifications et widgets d'écran d'accueil entièrement en français.",
            reminderTitle: "Prendre les vitamines",
            triggerTag: "📍 Lieu: Domicile",
            time: "08:30",
            snooze: "Répéter 10 min",
            dismiss: "Ignorer",
            snoozedNotice: "Répété dans 10 min",
            dismissedNotice: "Alarme ignorée"
        },
        pt: {
            title: "Português (Portuguese)",
            desc: "Interface completa, telas de alarme, serviços em segundo plano, notificações e widgets de tela inicial nativamente em português.",
            reminderTitle: "Tomar vitaminas",
            triggerTag: "📍 Local: Casa",
            time: "08:30",
            snooze: "Soneca 10 min",
            dismiss: "Dispensar",
            snoozedNotice: "Soneca de 10 min",
            dismissedNotice: "Alarme dispensado"
        },
        ja: {
            title: "日本語 (Japanese)",
            desc: "完全なUI、アラーム画面、バックグラウンド監視サービス、通知、ホーム画面ウィジェットが日本語にネイティブ対応。",
            reminderTitle: "ビタミン剤を飲む",
            triggerTag: "📍 場所: 自宅",
            time: "08:30",
            snooze: "スヌーズ 10分",
            dismiss: "解除",
            snoozedNotice: "10分間スヌーズ",
            dismissedNotice: "アラームを解除しました"
        },
        hi: {
            title: "हिन्दी (Hindi)",
            desc: "संपूर्ण ऐप इंटरफ़ेस, अलार्म स्क्रीन, बैकग्राउंड सेवाएँ, सूचनाएं और होम स्क्रीन विजेट्स पूरी तरह से हिन्दी में उपलब्ध हैं।",
            reminderTitle: "विटामिन की दवा लें",
            triggerTag: "📍 स्थान: घर",
            time: "08:30",
            snooze: "10 मिनट स्नूज़ करें",
            dismiss: "खारिज करें",
            snoozedNotice: "10 मिनट के लिए स्नूज़ किया गया",
            dismissedNotice: "अलार्म बंद किया गया"
        },
        it: {
            title: "Italiano (Italian)",
            desc: "Interfaccia completa, popup di allarme, servizi in background, notifiche e widget della schermata iniziale completamente in italiano.",
            reminderTitle: "Prendere gli integratori vitaminici",
            triggerTag: "📍 Posizione: Casa",
            time: "08:30",
            snooze: "Posticipa 10 min",
            dismiss: "Ignora",
            snoozedNotice: "Posticipato di 10 min",
            dismissedNotice: "Allarme disattivato"
        }
    };

    const langCards = document.querySelectorAll('.lang-card');
    const activeLangTitle = document.getElementById('activeLangTitle');
    const activeLangDesc = document.getElementById('activeLangDesc');
    const simTime = document.getElementById('simTime');
    const simReminderTitle = document.getElementById('simReminderTitle');
    const simTriggerTag = document.getElementById('simTriggerTag');
    const simSnoozeBtn = document.getElementById('simSnoozeBtn');
    const simDismissBtn = document.getElementById('simDismissBtn');
    const simulatedAlarm = document.getElementById('simulatedAlarm');
    let currentActiveLang = 'es';

    const switchLanguagePreview = (langCode) => {
        const data = langData[langCode];
        if (!data) return;
        currentActiveLang = langCode;

        // Update active card class
        langCards.forEach(card => {
            if (card.dataset.lang === langCode) {
                card.classList.add('active');
            } else {
                card.classList.remove('active');
            }
        });

        // Update preview content with subtle animation
        if (activeLangTitle) activeLangTitle.textContent = data.title;
        if (activeLangDesc) activeLangDesc.textContent = data.desc;
        if (simTime) simTime.textContent = data.time;
        if (simReminderTitle) simReminderTitle.textContent = data.reminderTitle;
        if (simTriggerTag) simTriggerTag.textContent = data.triggerTag;
        if (simSnoozeBtn) simSnoozeBtn.textContent = data.snooze;
        if (simDismissBtn) simDismissBtn.textContent = data.dismiss;

        if (simulatedAlarm) {
            simulatedAlarm.style.transform = 'scale(0.98)';
            setTimeout(() => {
                simulatedAlarm.style.transform = '';
            }, 180);
        }
    };

    langCards.forEach(card => {
        card.addEventListener('click', () => {
            const lang = card.dataset.lang;
            if (lang) switchLanguagePreview(lang);
        });

        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const lang = card.dataset.lang;
                if (lang) switchLanguagePreview(lang);
            }
        });
    });

    // Simulated Alarm Interactive Feedback
    if (simSnoozeBtn) {
        simSnoozeBtn.addEventListener('click', () => {
            const data = langData[currentActiveLang];
            const original = simSnoozeBtn.textContent;
            simSnoozeBtn.textContent = data ? data.snoozedNotice : 'Snoozed!';
            simSnoozeBtn.style.background = 'rgba(52, 211, 153, 0.25)';
            simSnoozeBtn.style.borderColor = 'rgba(52, 211, 153, 0.6)';
            setTimeout(() => {
                simSnoozeBtn.textContent = original;
                simSnoozeBtn.style.background = '';
                simSnoozeBtn.style.borderColor = '';
            }, 1600);
        });
    }

    if (simDismissBtn) {
        simDismissBtn.addEventListener('click', () => {
            const data = langData[currentActiveLang];
            const original = simDismissBtn.textContent;
            simDismissBtn.textContent = data ? data.dismissedNotice : 'Dismissed!';
            setTimeout(() => {
                simDismissBtn.textContent = original;
            }, 1600);
        });
    }

    // ==========================================================================
    // 1-Tap Voice Quick Capture Interactive Simulator
    // ==========================================================================
    const voiceScenarios = {
        location: {
            text: "Remind me to buy groceries when I arrive home",
            tags: [
                { label: "Location", value: "Home", className: "tag-location" },
                { label: "Action", value: "Arrive Geofence", className: "tag-transition" },
                { label: "Task", value: "Buy groceries", className: "tag-task" }
            ]
        },
        bluetooth: {
            text: "Remind me to check tire pressure when connected to Car Bluetooth",
            tags: [
                { label: "Device", value: "Car Bluetooth (Audio)", className: "tag-device" },
                { label: "Trigger", value: "Pairing Connect", className: "tag-transition" },
                { label: "Task", value: "Check tire pressure", className: "tag-task" }
            ]
        },
        time: {
            text: "Tomorrow at 8:30 AM wake me up for standup",
            tags: [
                { label: "Date", value: "Tomorrow", className: "tag-time" },
                { label: "Time", value: "08:30 AM", className: "tag-time" },
                { label: "Task", value: "Standup", className: "tag-task" }
            ]
        },
        activity: {
            text: "Remind me to hydrate after 30 minutes of walking",
            tags: [
                { label: "Activity", value: "Walking (30 mins)", className: "tag-activity" },
                { label: "Task", value: "Hydrate", className: "tag-task" }
            ]
        },
        habit: {
            text: "Take vitamins daily at 9 PM",
            tags: [
                { label: "Schedule", value: "Daily at 21:00", className: "tag-time" },
                { label: "Routine", value: "Repeating Habit", className: "tag-transition" },
                { label: "Task", value: "Take vitamins", className: "tag-task" }
            ]
        }
    };

    const voiceMicBtn = document.getElementById('voiceMicBtn');
    const voiceStatusPill = document.getElementById('voiceStatusPill');
    const voiceStatusLabel = document.getElementById('voiceStatusLabel');
    const voiceTranscriptText = document.getElementById('voiceTranscriptText');
    const voiceTagsContainer = document.getElementById('voiceTagsContainer');
    const voiceCountdownLabel = document.getElementById('voiceCountdownLabel');
    const voiceProgressBar = document.getElementById('voiceProgressBar');
    const btnVoiceCancel = document.getElementById('btnVoiceCancel');
    const btnVoiceSaveNow = document.getElementById('btnVoiceSaveNow');
    const btnVoiceReplay = document.getElementById('btnVoiceReplay');
    const voiceChips = document.querySelectorAll('.voice-chip');
    const voiceExampleCards = document.querySelectorAll('.voice-example-card');
    const audioWaveBars = document.getElementById('audioWaveBars');

    let currentVoiceScenario = 'location';
    let voiceCountdownInterval = null;
    let voiceProgressTimeout = null;

    const stopVoiceTimers = () => {
        if (voiceCountdownInterval) {
            clearInterval(voiceCountdownInterval);
            voiceCountdownInterval = null;
        }
        if (voiceProgressTimeout) {
            clearTimeout(voiceProgressTimeout);
            voiceProgressTimeout = null;
        }
    };

    const completeVoiceSave = () => {
        stopVoiceTimers();
        if (voiceProgressBar) {
            voiceProgressBar.style.width = '100%';
            voiceProgressBar.style.background = 'linear-gradient(90deg, #10b981, #059669)';
        }
        if (voiceCountdownLabel) {
            voiceCountdownLabel.textContent = '✓ Saved to Reminders!';
            voiceCountdownLabel.style.color = '#34d399';
        }
        if (voiceStatusPill && voiceStatusLabel) {
            voiceStatusPill.className = 'voice-status-pill status-saved';
            voiceStatusLabel.textContent = 'Saved!';
        }
        if (btnVoiceSaveNow) btnVoiceSaveNow.style.display = 'none';
        if (btnVoiceCancel) btnVoiceCancel.style.display = 'none';
        if (btnVoiceReplay) btnVoiceReplay.style.display = 'inline-block';
    };

    const cancelVoiceSave = () => {
        stopVoiceTimers();
        if (voiceProgressBar) {
            voiceProgressBar.style.background = 'rgba(239, 68, 68, 0.6)';
        }
        if (voiceCountdownLabel) {
            voiceCountdownLabel.textContent = 'Auto-save paused';
            voiceCountdownLabel.style.color = '#f87171';
        }
        if (voiceStatusPill && voiceStatusLabel) {
            voiceStatusPill.className = 'voice-status-pill';
            voiceStatusLabel.textContent = 'Paused';
        }
        if (btnVoiceSaveNow) btnVoiceSaveNow.style.display = 'inline-block';
        if (btnVoiceCancel) btnVoiceCancel.style.display = 'none';
        if (btnVoiceReplay) btnVoiceReplay.style.display = 'inline-block';
    };

    const runVoiceSimulation = (scenarioKey, scrollIntoView = false) => {
        const scenario = voiceScenarios[scenarioKey];
        if (!scenario) return;
        currentVoiceScenario = scenarioKey;
        stopVoiceTimers();

        // Update active chip
        voiceChips.forEach(chip => {
            if (chip.dataset.scenario === scenarioKey) {
                chip.classList.add('active');
            } else {
                chip.classList.remove('active');
            }
        });

        // Reset action buttons visibility
        if (btnVoiceSaveNow) btnVoiceSaveNow.style.display = 'inline-block';
        if (btnVoiceCancel) btnVoiceCancel.style.display = 'inline-block';
        if (btnVoiceReplay) btnVoiceReplay.style.display = 'none';

        // Phase 1: Listening & Recording Simulation (600ms)
        if (voiceMicBtn) voiceMicBtn.classList.add('recording');
        if (voiceStatusPill && voiceStatusLabel) {
            voiceStatusPill.className = 'voice-status-pill status-listening';
            voiceStatusLabel.textContent = 'Listening...';
        }
        if (voiceProgressBar) {
            voiceProgressBar.style.width = '0%';
            voiceProgressBar.style.background = 'linear-gradient(90deg, #7c3aed, #34d399)';
        }
        if (voiceCountdownLabel) {
            voiceCountdownLabel.textContent = 'Listening to speech...';
            voiceCountdownLabel.style.color = '#c4b5fd';
        }
        if (voiceTranscriptText) {
            voiceTranscriptText.style.opacity = '0.5';
            voiceTranscriptText.innerHTML = '&ldquo;Listening...&rdquo;';
        }
        if (voiceTagsContainer) {
            voiceTagsContainer.innerHTML = '<span class="placeholder" style="font-size:0.85rem; color:#a1a1aa;">Parsing speech triggers on-device...</span>';
        }

        if (scrollIntoView) {
            const showcaseEl = document.querySelector('.voice-showcase-container');
            if (showcaseEl) {
                const rect = showcaseEl.getBoundingClientRect();
                if (rect.top < 0 || rect.bottom > window.innerHeight) {
                    showcaseEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }
        }

        // Phase 2: Extracted & Begin 3-Second Auto-Save Countdown
        voiceProgressTimeout = setTimeout(() => {
            if (voiceMicBtn) voiceMicBtn.classList.remove('recording');
            if (voiceStatusPill && voiceStatusLabel) {
                voiceStatusPill.className = 'voice-status-pill status-extracted';
                voiceStatusLabel.textContent = 'Extracted';
            }
            if (voiceTranscriptText) {
                voiceTranscriptText.style.opacity = '1';
                voiceTranscriptText.innerHTML = `&ldquo;${escapeHtml(scenario.text)}&rdquo;`;
            }
            if (voiceTagsContainer) {
                voiceTagsContainer.innerHTML = scenario.tags
                    .map(t => `<span class="tag ${t.className}">${escapeHtml(t.label)}: <strong>${escapeHtml(t.value)}</strong></span>`)
                    .join('');
            }

            const startTime = Date.now();
            const duration = 3000;

            voiceCountdownInterval = setInterval(() => {
                const elapsed = Date.now() - startTime;
                const remaining = Math.max(0, (duration - elapsed) / 1000).toFixed(1);
                const progressPct = Math.min(100, (elapsed / duration) * 100);

                if (voiceProgressBar) {
                    voiceProgressBar.style.width = `${progressPct}%`;
                }
                if (voiceCountdownLabel) {
                    voiceCountdownLabel.textContent = `Auto-saving in ${remaining}s`;
                    voiceCountdownLabel.style.color = '#34d399';
                }

                if (elapsed >= duration) {
                    completeVoiceSave();
                }
            }, 50);
        }, 550);
    };

    if (voiceMicBtn) {
        voiceMicBtn.addEventListener('click', () => {
            const scenarioKeys = Object.keys(voiceScenarios);
            const currentIndex = scenarioKeys.indexOf(currentVoiceScenario);
            const nextKey = scenarioKeys[(currentIndex + 1) % scenarioKeys.length];
            runVoiceSimulation(nextKey);
        });
    }

    voiceChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const scenario = chip.dataset.scenario;
            if (scenario) runVoiceSimulation(scenario);
        });
    });

    voiceExampleCards.forEach(card => {
        card.addEventListener('click', () => {
            const scenario = card.dataset.scenario;
            if (scenario) runVoiceSimulation(scenario, true);
        });
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const scenario = card.dataset.scenario;
                if (scenario) runVoiceSimulation(scenario, true);
            }
        });
    });

    if (btnVoiceCancel) btnVoiceCancel.addEventListener('click', cancelVoiceSave);
    if (btnVoiceSaveNow) btnVoiceSaveNow.addEventListener('click', completeVoiceSave);
    if (btnVoiceReplay) btnVoiceReplay.addEventListener('click', () => runVoiceSimulation(currentVoiceScenario));

    // Initial subtle countdown setup on page load
    if (voiceTagsContainer && voiceScenarios[currentVoiceScenario]) {
        // Prepare initial state with tags populated
        const initScenario = voiceScenarios[currentVoiceScenario];
        voiceTagsContainer.innerHTML = initScenario.tags
            .map(t => `<span class="tag ${t.className}">${escapeHtml(t.label)}: <strong>${escapeHtml(t.value)}</strong></span>`)
            .join('');
        if (voiceProgressBar) voiceProgressBar.style.width = '100%';
        if (voiceCountdownLabel) voiceCountdownLabel.textContent = '✓ Ready to Capture';
        if (voiceStatusPill && voiceStatusLabel) {
            voiceStatusPill.className = 'voice-status-pill status-saved';
            voiceStatusLabel.textContent = 'Ready';
        }
        if (btnVoiceReplay) btnVoiceReplay.style.display = 'inline-block';
        if (btnVoiceSaveNow) btnVoiceSaveNow.style.display = 'none';
        if (btnVoiceCancel) btnVoiceCancel.style.display = 'none';
    }

    // Attach cyber-glow mouse tracking across all cards
    const interactiveCardsSelector = ".trigger-card, .contact-card, .lang-card, .voice-example-card, .use-case, .bento-card, .review-card, .upcoming-preview-card, .voice-step-card, .example-panel";
    for (const card of document.querySelectorAll(interactiveCardsSelector)) {
        card.addEventListener("mousemove", handleOnMouseMove);
    }
});
