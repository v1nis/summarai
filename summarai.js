// SUMMARAI PLATFORM - MAIN LOGIC
// Version: 2026-04-16-FINAL-STABLE
window.addEventListener('error', function(e) {
    console.error("GLOBAL JS ERROR:", e.message, "at", e.lineno);
});

// ============================================================
// 1. CONSTANTS & CONFIG
// ============================================================
const SUMMARAI_CONFIG = {
    apiKey: 'AIzaSyCyfdBHmtfzqwHfhNfWgOB3cfIgZPLUlIA',
    supabaseUrl: 'https://vhstpuzcozmxjcpobngg.supabase.co',
    supabaseKey: 'sb_publishable_dxEUBdX6YPzZaBjbMVVskA_Gp56uoTa'
};
window.sb = null;
window.SUPABASE_OFFLINE = false;

// Diagnostická funkce pro kontrolu Supabase (tichá)
window.checkSupabaseConnection = async function() {
    if (typeof supabase === 'undefined') {
        window.SUPABASE_OFFLINE = true;
        return { ok: false, reason: 'LIBRARY_BLOCKED', msg: 'Knihovna Supabase nebyla načtena. Pravděpodobně ji blokuje AdBlock!' };
    }
    try {
        const res = await fetch(`${SUMMARAI_CONFIG.supabaseUrl}/auth/v1/health`, { method: 'GET' }).catch(() => null);
        if (res && res.status === 200) {
            window.SUPABASE_OFFLINE = false;
            return { ok: true };
        }
        window.SUPABASE_OFFLINE = true;
        if (res && (res.status === 503 || res.status === 404)) {
             return { ok: false, reason: 'PROJECT_PAUSED', msg: 'Váš Supabase projekt je pravděpodobně pozastaven (paused).' };
        }
        return { ok: false, reason: 'NETWORK_ERROR', msg: 'K Supabase se nelze připojit.' };
    } catch (e) {
        window.SUPABASE_OFFLINE = true;
        return { ok: false, reason: 'NETWORK_ERROR', msg: 'Síťové připojení selhalo.' };
    }
};

if (typeof supabase !== 'undefined') {
    try {
        window.supabase = supabase.createClient(SUMMARAI_CONFIG.supabaseUrl, SUMMARAI_CONFIG.supabaseKey);
        window.sb = window.supabase;
    } catch (e) {
        console.error("Supabase inicializace selhala:", e);
    }
} else {
    window.SUPABASE_OFFLINE = true;
}

const DEFAULT_STATS = {
    xp: 0, streak: 0, unlockedLevels: 1, credits: 1000, freeSpins: 3,
    claimedMilestones: [], savedNotes: [], tasks: [],
    quests: {
        summaryCount: 0, xpEarnedToday: 0, analysesToday: 0,
        completedTasks: 0, totalVideosAnalyzed: 0, tutorUsedToday: 0, list: []
    },
    lastAnalysisDate: null, lastVideo: null, userName: 'Scholar',
    lastDate: new Date().toLocaleDateString('en-US'),
    actionToday: false, activeDays: [], personalization: ""
};

window.WHEEL_POOL = [
    { type: 'xp',      val: 5,  label: 'wheel_val_xp',      color: '#ffb74b' },
    { type: 'none',    val: 0,  label: 'wheel_val_nothing',  color: '#f44336' },
    { type: 'credits', val: 5,  label: 'wheel_val_kr',       color: '#2196f3' },
    { type: 'xp',      val: 10, label: 'wheel_val_xp',       color: '#ff9800' },
    { type: 'none',    val: 0,  label: 'wheel_val_nothing',  color: '#e91e63' },
    { type: 'credits', val: 10, label: 'wheel_val_kr',       color: '#2196f3' },
    { type: 'none',    val: 0,  label: 'wheel_val_nothing',  color: '#f44336' },
    { type: 'xp',      val: 25, label: 'wheel_val_xp',       color: '#ff9800' },
    { type: 'credits', val: 5,  label: 'wheel_val_kr',       color: '#2196f3' },
    { type: 'none',    val: 0,  label: 'wheel_val_nothing',  color: '#e91e63' },
    { type: 'credits', val: 50, label: 'wheel_val_kr',       color: '#2196f3' },
    { type: 'spin',    val: 1,  label: 'wheel_val_spin',     color: '#4caf50' }
];

window.TRANSLATIONS = {
    "cs": {
        "nav_home": "HOME", "nav_tasks": "TASKS", "nav_tutor": "SAMURAI", "nav_rewards": "XPROAD",
        "nav_shop": "SHOP", "nav_video": "ANALYZER", "nav_settings": "SETTINGS", "nav_notes": "NOTES",
        "streak_label": "Streak", "credits_label": "Credits", "total_xp_label": "XP",
        "analyze": "Analyze", "analyze_loading": "Analyzing...", "analyze_text": "Analyze Text",
        "wheel_title": "Wheel of Fortune", "wheel_spin_btn": "Spin (10 XP)",
        "wheel_val_xp": "{n} XP", "wheel_val_kr": "{n} Credits",
        "wheel_val_nothing": "Nothing :(", "wheel_val_spin": "SPIN 🎰",
        "wheel_spins_text": "You have {n} free spins!",
        "wheel_win_title": "CONGRATULATIONS!", "wheel_win_desc": "Your Wheel of Fortune prize.",
        "btn_collect_reward": "COLLECT REWARD",
        "roadmap_locked_msg": "Need {n} XP", "roadmap_already_claimed": "Claimed!",
        "dash_welcome_greet": "Hi", "dash_welcome_msg": "Welcome back! Ready for a new challenge?",
        "dash_welcome_sub": "Today is a great day to learn something new.",
        "dash_subtitle": "Welcome back! Here's your progress.",
        "dash_all_tasks": "All Tasks →", "dash_last_video_desc": "AI generated key points and a mind map.",
        "dash_view_analysis": "View Analysis", "dash_active_roadmap": "My XPROAD Path",
        "dash_active": "Active", "dash_xp_body": "XP Points",
        "reward_claimed_msg": "Reward claimed!", "view_analysis": "View Analysis",
        "next_reward_label": "Next Reward", "next_milestone_label": "Aiming for next milestone",
        "current_xp_label": "Current XP", "daily_goals": "Daily Goals",
        "near_label": "Near", "open_full_path": "Open full path",
        "logout_btn": "Logout", "settings_title": "Settings 🛠️",
        "settings_subtitle": "Manage your account and preferences.",
        "settings_interface_lang": "INTERFACE LANGUAGE", "settings_name": "YOUR NAME (FOR AI)",
        "settings_name_placeholder": "How should AI address you?",
        "personalization_label": "CHAT PERSONALIZATION",
        "settings_save_all": "SAVE SETTINGS",
        "tutor_placeholder": "Type a message...",
        "notes_title": "MY NOTES", "notes_subtitle": "Archive of key insights from studied videos.",
        "notes_search_placeholder": "Search notes...",
        "notes_empty_title": "No notes yet",
        "notes_open_btn": "Open", "notes_quiz_btn": "Quiz ✍️",
        "analysis": "Analysis", "quest_tasks": "Quests completed",
        "quest_tutor": "Ask Samurai AI", "quest_streak": "Keep your streak",
        "quest_custom_tasks": "My Tasks", "quest_expert_xp": "Earn 200 XP", "quest_expert_vid": "Analyst (5 videos)",
        "today_completed": "Today ✅",
        "tasks_welcome": "WELCOME TO TASKS!", "tasks_desc": "Complete daily quests and earn rewards.",
        "tasks_daily_quests": "Daily Quests", "tasks_gain_xp": "Earn 30 XP",
        "tasks_analyze_videos": "Analyze 2 videos", "tasks_custom_tasks": "My Tasks",
        "tutor_subtitle": "Ask your mentor anything about studying.",
        "tutor_greeting": "Hi! 👋 I'm your <strong>Samurai AI mentor</strong>. I'm ready to help you with any subject or video analysis. 📖<br><br>What do you want to ask first?",
        "send_btn": "Send",
        "video_analyzer_desc": "Analyze YouTube videos, files or text with AI.",
        "xproad_title": "XP ROAD", "xproad_desc": "Track your progress and unlock exclusive rewards!",
        "dashboard": "Dashboard", "last_video": "Last Video",
        "drop_video_title": "Upload video or audio", "drop_video_desc": "Drag file here or click to select",
        "buy_btn": "Buy", "purchase_btn": "Purchase",
        "xp_orb_name": "XP Orb", "xp_orb_desc": "Instantly gain 100 XP.",
        "credits_basic_name": "Starter Pack", "credits_basic_desc": "1,000 credits for analyses.",
        "shop_header_desc": "Use your XP to spin the wheel or buy credits.",
        "status_checking": "CHECKING...", "road_completed": "Road completed! 🎉",
        "yt_url_placeholder": "Paste YouTube link here...",
        "notes_empty_msg": "No notes found matching your search.",
        "text_analysis_placeholder": "Paste text for analysis (article, notes, transcript...)"
    },
    "en": {
        "nav_home": "HOME", "nav_tasks": "TASKS", "nav_tutor": "SAMURAI", "nav_rewards": "XPROAD",
        "nav_shop": "SHOP", "nav_video": "ANALYZER", "nav_settings": "SETTINGS", "nav_notes": "NOTES",
        "streak_label": "Streak", "credits_label": "Credits", "total_xp_label": "XP",
        "analyze": "Analyze", "analyze_loading": "Analyzing...", "analyze_text": "Analyze Text",
        "wheel_title": "Wheel of Fortune", "wheel_spin_btn": "Spin (10 XP)",
        "wheel_val_xp": "{n} XP", "wheel_val_kr": "{n} Credits",
        "wheel_val_nothing": "Nothing :(", "wheel_val_spin": "SPIN 🎰",
        "wheel_spins_text": "You have {n} free spins!",
        "wheel_win_title": "CONGRATULATIONS!", "wheel_win_desc": "Your Wheel of Fortune prize.",
        "btn_collect_reward": "COLLECT REWARD",
        "roadmap_locked_msg": "Need {n} XP", "roadmap_already_claimed": "Claimed!",
        "dash_welcome_greet": "Hi", "dash_welcome_msg": "Welcome back! Ready for a new challenge?",
        "dash_welcome_sub": "Today is a great day to learn something new.",
        "dash_subtitle": "Welcome back! Here's your progress.",
        "dash_all_tasks": "All Tasks →", "dash_last_video_desc": "AI generated key points and a mind map.",
        "dash_view_analysis": "View Analysis", "dash_active_roadmap": "My XPROAD Path",
        "dash_active": "Active", "dash_xp_body": "XP Points",
        "reward_claimed_msg": "Reward claimed!", "view_analysis": "View Analysis",
        "next_reward_label": "Next Reward", "next_milestone_label": "Aiming for next milestone",
        "current_xp_label": "Current XP", "daily_goals": "Daily Goals",
        "near_label": "Near", "open_full_path": "Open full path",
        "logout_btn": "Logout", "settings_title": "Settings 🛠️",
        "settings_subtitle": "Manage your account and preferences.",
        "settings_interface_lang": "INTERFACE LANGUAGE", "settings_name": "YOUR NAME (FOR AI)",
        "settings_name_placeholder": "How should AI address you?",
        "personalization_label": "CHAT PERSONALIZATION",
        "settings_save_all": "SAVE SETTINGS",
        "tutor_placeholder": "Type a message...",
        "notes_title": "MY NOTES", "notes_subtitle": "Archive of key insights from studied videos.",
        "notes_search_placeholder": "Search notes...",
        "notes_empty_title": "No notes yet",
        "notes_open_btn": "Open", "notes_quiz_btn": "Quiz ✍️",
        "analysis": "Analysis", "quest_tasks": "Quests completed",
        "quest_tutor": "Ask Samurai AI", "quest_streak": "Keep your streak",
        "quest_custom_tasks": "My Tasks", "quest_expert_xp": "Earn 200 XP", "quest_expert_vid": "Analyst (5 videos)",
        "today_completed": "Today ✅",
        "tasks_welcome": "WELCOME TO TASKS!", "tasks_desc": "Complete daily quests and earn rewards.",
        "tasks_daily_quests": "Daily Quests", "tasks_gain_xp": "Earn 30 XP",
        "tasks_analyze_videos": "Analyze 2 videos", "tasks_custom_tasks": "My Tasks",
        "tutor_subtitle": "Ask your mentor anything about studying.",
        "tutor_greeting": "Hi! 👋 I'm your <strong>Samurai AI mentor</strong>. I'm ready to help you with any subject or video analysis. 📖<br><br>What do you want to ask first?",
        "send_btn": "Send",
        "video_analyzer_desc": "Analyze YouTube videos, files or text with AI.",
        "xproad_title": "XP ROAD", "xproad_desc": "Track your progress and unlock exclusive rewards!",
        "dashboard": "Dashboard", "last_video": "Last Video",
        "drop_video_title": "Upload video or audio", "drop_video_desc": "Drag file here or click to select",
        "buy_btn": "Buy", "purchase_btn": "Purchase",
        "xp_orb_name": "XP Orb", "xp_orb_desc": "Instantly gain 100 XP.",
        "credits_basic_name": "Starter Pack", "credits_basic_desc": "1,000 credits for analyses.",
        "shop_header_desc": "Use your XP to spin the wheel or buy credits.",
        "status_checking": "CHECKING...", "road_completed": "Road completed! 🎉",
        "yt_url_placeholder": "Paste YouTube link here...",
        "text_analysis_placeholder": "Paste text for analysis (article, notes, transcript...)"
    },
    "de": {
        "nav_home": "START", "nav_tasks": "AUFGABEN", "nav_tutor": "SAMURAI", "nav_rewards": "XPROAD",
        "nav_shop": "SHOP", "nav_video": "ANALYZER", "nav_settings": "EINSTELLUNGEN", "nav_notes": "NOTIZEN",
        "streak_label": "Streak", "credits_label": "Credits", "total_xp_label": "XP",
        "analyze": "Analysieren", "analyze_loading": "Analysiere...", "analyze_text": "Text analysieren",
        "wheel_title": "Glücksrad", "wheel_spin_btn": "Drehen (10 XP)",
        "wheel_val_xp": "{n} XP", "wheel_val_kr": "{n} Credits",
        "wheel_val_nothing": "Nichts :(", "wheel_val_spin": "SPIN 🎰",
        "wheel_spins_text": "Du hast {n} Gratis-Drehungen!",
        "wheel_win_title": "GLÜCKWUNSCH!", "wheel_win_desc": "Dein Gewinn.",
        "btn_collect_reward": "BELOHNUNG SAMMELN",
        "roadmap_locked_msg": "{n} XP benötigt", "roadmap_already_claimed": "Erhalten!",
        "dash_welcome_greet": "Hallo", "dash_welcome_msg": "Willkommen zurück!",
        "dash_welcome_sub": "Heute ist ein toller Tag zum Lernen.",
        "dash_subtitle": "Willkommen zurück! Hier ist dein Fortschritt.",
        "dash_all_tasks": "Alle Aufgaben →", "dash_last_video_desc": "KI erstellte Kernpunkte.",
        "dash_view_analysis": "Analyse ansehen", "dash_active_roadmap": "Mein XPROAD Pfad",
        "dash_active": "Aktiv", "dash_xp_body": "XP Punkte",
        "reward_claimed_msg": "Belohnung erhalten!", "view_analysis": "Analyse ansehen",
        "next_reward_label": "Nächste Belohnung", "next_milestone_label": "Zum nächsten Meilenstein",
        "current_xp_label": "Aktuelle XP", "daily_goals": "Tagesziele",
        "near_label": "Nahe", "open_full_path": "Vollen Pfad öffnen",
        "logout_btn": "Abmelden", "settings_title": "Einstellungen 🛠️",
        "settings_subtitle": "Verwalte dein Konto.",
        "settings_interface_lang": "SCHNITTSTELLENSPRACHE", "settings_name": "DEIN NAME (FÜR KI)",
        "settings_name_placeholder": "Wie soll die KI dich ansprechen?",
        "personalization_label": "CHAT-PERSONALISIERUNG",
        "settings_save_all": "EINSTELLUNGEN SPEICHERN",
        "tutor_placeholder": "Nachricht eingeben...",
        "notes_title": "MEINE NOTIZEN", "notes_subtitle": "Archiv deiner Erkenntnisse.",
        "notes_search_placeholder": "Notizen durchsuchen...",
        "notes_empty_title": "Noch keine Notizen",
        "notes_open_btn": "Öffnen", "notes_quiz_btn": "Quiz ✍️",
        "analysis": "Analyse", "quest_tasks": "Quests abgeschlossen",
        "quest_tutor": "Samurai AI fragen", "quest_streak": "Serie halten",
        "quest_custom_tasks": "Meine Aufgaben", "quest_expert_xp": "200 XP verdienen", "quest_expert_vid": "Analyst (5 Videos)",
        "today_completed": "Heute ✅",
        "tasks_welcome": "WILLKOMMEN!", "tasks_desc": "Erledige Quests und erhalte Belohnungen.",
        "tasks_daily_quests": "Tägliche Quests", "tasks_gain_xp": "30 XP verdienen",
        "tasks_analyze_videos": "2 Videos analysieren", "tasks_custom_tasks": "Meine Aufgaben",
        "tutor_subtitle": "Frage deinen Mentor.",
        "tutor_greeting": "Ich bin Samurai, dein KI-Mentor. <strong>Was möchtest du heute lernen?</strong>",
        "send_btn": "Senden",
        "video_analyzer_desc": "Analysiere YouTube-Videos, Dateien oder Text.",
        "xproad_title": "XP WEG", "xproad_desc": "Verfolge deinen Fortschritt!",
        "dashboard": "Dashboard", "last_video": "Letztes Video",
        "drop_video_title": "Video oder Audio hochladen", "drop_video_desc": "Datei hierher ziehen",
        "buy_btn": "Kaufen", "purchase_btn": "Kaufen",
        "shop_header_desc": "Drehe das Glücksrad oder kaufe Credits."
    },
    "fr": {
        "nav_home": "ACCUEIL", "nav_tasks": "TÂCHES", "nav_tutor": "SAMURAI", "nav_rewards": "XPROAD",
        "nav_shop": "BOUTIQUE", "nav_video": "ANALYSEUR", "nav_settings": "RÉGLAGES", "nav_notes": "NOTES",
        "streak_label": "Série", "credits_label": "Crédits", "total_xp_label": "XP",
        "analyze": "Analyser", "analyze_loading": "Analyse...", "analyze_text": "Analyser le texte",
        "wheel_title": "Roue de Fortune", "wheel_spin_btn": "Lancer (10 XP)",
        "wheel_val_xp": "{n} XP", "wheel_val_kr": "{n} Crédits",
        "wheel_val_nothing": "Rien :(", "wheel_val_spin": "SPIN 🎰",
        "wheel_spins_text": "Vous avez {n} tours gratuits!",
        "wheel_win_title": "FÉLICITATIONS!", "wheel_win_desc": "Votre gain.",
        "btn_collect_reward": "RÉCUPÉRER LA RÉCOMPENSE",
        "roadmap_locked_msg": "{n} XP requis", "roadmap_already_claimed": "Obtenu !",
        "dash_welcome_greet": "Salut", "dash_welcome_msg": "Bienvenue ! Prêt ?",
        "dash_welcome_sub": "Aujourd'hui est un bon jour pour apprendre.",
        "dash_subtitle": "Bienvenue ! Voici ta progression.",
        "dash_all_tasks": "Toutes les tâches →", "dash_last_video_desc": "L'IA a généré des points clés.",
        "dash_view_analysis": "Voir l'analyse", "dash_active_roadmap": "Mon Chemin XPROAD",
        "dash_active": "Atif", "dash_xp_body": "Points XP",
        "reward_claimed_msg": "Récompense obtenue !", "view_analysis": "Voir l'analyse",
        "next_reward_label": "Prochaine récompense", "next_milestone_label": "Prochain objectif",
        "current_xp_label": "XP actuel", "daily_goals": "Objectifs du jour",
        "near_label": "Près", "open_full_path": "Ouvrir le chemin",
        "logout_btn": "Déconnexion", "settings_title": "Réglages 🛠️",
        "settings_subtitle": "Gérez votre compte.",
        "settings_interface_lang": "LANGUE DE L'INTERFACE", "settings_name": "VOTRE NOM (POUR L'IA)",
        "settings_name_placeholder": "Comment l'IA doit vous appeler ?",
        "personalization_label": "PERSONNALISATION DU CHAT",
        "settings_save_all": "ENREGISTRER LES RÉGLAGES",
        "tutor_placeholder": "Écrire un message...",
        "notes_title": "MES NOTES", "notes_subtitle": "Archive de vos insights.",
        "notes_search_placeholder": "Rechercher des notes...",
        "notes_empty_title": "Pas encore de notes",
        "notes_open_btn": "Ouvrir", "notes_quiz_btn": "Quiz ✍️",
        "analysis": "Analyse", "quest_tasks": "Quêtes terminées",
        "quest_tutor": "Demander au Samurai", "quest_streak": "Garder la série",
        "quest_custom_tasks": "Mes tâches", "quest_expert_xp": "Gagner 200 XP", "quest_expert_vid": "Analyste (5 vidéos)",
        "today_completed": "Aujourd'hui ✅",
        "tasks_welcome": "BIENVENUE !", "tasks_desc": "Complétez des quêtes et gagnez des récompenses.",
        "tasks_daily_quests": "Quêtes du jour", "tasks_gain_xp": "Gagner 30 XP",
        "tasks_analyze_videos": "Analyser 2 vidéos", "tasks_custom_tasks": "Mes tâches",
        "tutor_subtitle": "Demandez à votre mentor sur votre apprentissage.",
        "tutor_greeting": "Je suis Samurai, votre mentor IA. <strong>Que voulez-vous apprendre?</strong>",
        "send_btn": "Envoyer",
        "video_analyzer_desc": "Analysez des vidéos YouTube, fichiers ou texte.",
        "xproad_title": "CHEMIN XP", "xproad_desc": "Suivez vos progrès !",
        "dashboard": "Tableau de bord", "last_video": "Dernière vidéo",
        "drop_video_title": "Importer vidéo ou audio", "drop_video_desc": "Glisser le fichier ici",
        "buy_btn": "Acheter", "purchase_btn": "Acheter",
        "shop_header_desc": "Utilisez vos XP pour la roue."
    },
    "ko": {
        "nav_home": "홈", "nav_tasks": "과제", "nav_tutor": "SAMURAI", "nav_rewards": "XPROAD",
        "nav_shop": "상점", "nav_video": "분석기", "nav_settings": "설정", "nav_notes": "노트",
        "streak_label": "연속", "credits_label": "크레딧", "total_xp_label": "XP",
        "analyze": "분석하기", "analyze_loading": "분석 중...", "analyze_text": "텍스트 분석",
        "wheel_title": "행운의 바퀴", "wheel_spin_btn": "돌리기 (10 XP)",
        "wheel_val_xp": "{n} XP", "wheel_val_kr": "{n} 크레딧",
        "wheel_val_nothing": "꽝 :(", "wheel_val_spin": "SPIN 🎰",
        "wheel_spins_text": "무료 스핀 {n}개!",
        "wheel_win_title": "축하합니다!", "wheel_win_desc": "행운의 바퀴 상품.",
        "btn_collect_reward": "보상 수령",
        "roadmap_locked_msg": "{n} XP 필요", "roadmap_already_claimed": "획득함!",
        "dash_welcome_greet": "안녕", "dash_welcome_msg": "환영합니다! 새로운 도전 준비되셨나요?",
        "dash_welcome_sub": "오늘은 새로운 것을 배우기 좋은 날입니다.",
        "dash_subtitle": "환영합니다!",
        "dash_all_tasks": "모든 과제 →", "dash_last_video_desc": "AI가 핵심 포인트를 생성했습니다.",
        "dash_view_analysis": "분석 보기", "dash_active_roadmap": "내 XPROAD 경로",
        "dash_active": "활성", "dash_xp_body": "XP 포인트",
        "reward_claimed_msg": "보상을 받았습니다!", "view_analysis": "분석 보기",
        "next_reward_label": "다음 보상", "next_milestone_label": "다음 마일스톤 목표",
        "current_xp_label": "현재 XP", "daily_goals": "오늘의 목표",
        "near_label": "근처", "open_full_path": "전체 경로 열기",
        "logout_btn": "로그아웃", "settings_title": "설정 🛠️",
        "settings_subtitle": "계정을 관리하세요.",
        "settings_interface_lang": "인터페이스 언어", "settings_name": "이름 (AI용)",
        "settings_name_placeholder": "AI가 어떻게 불러야 할까요?",
        "personalization_label": "채팅 개인화",
        "settings_save_all": "설정 저장",
        "tutor_placeholder": "메시지 입력...",
        "notes_title": "내 노트", "notes_subtitle": "학습한 동영상의 핵심 인사이트 보관소.",
        "notes_search_placeholder": "노트 검색...",
        "notes_empty_title": "아직 노트 없음",
        "notes_open_btn": "열기", "notes_quiz_btn": "퀴즈 ✍️",
        "analysis": "분석", "quest_tasks": "퀘스트 완료",
        "quest_tutor": "사무라이 AI에게 질문", "quest_streak": "연속 유지",
        "quest_custom_tasks": "내 과제", "quest_expert_xp": "200 XP 획득", "quest_expert_vid": "분석가 (5개 비디오)",
        "today_completed": "오늘 ✅",
        "tasks_welcome": "과제에 오신 것을 환영합니다!", "tasks_desc": "퀘스트를 완료하고 보상을 받으세요.",
        "tasks_daily_quests": "일일 퀘스트", "tasks_gain_xp": "30 XP 획득",
        "tasks_analyze_videos": "동영상 2개 분석", "tasks_custom_tasks": "내 과제",
        "tutor_subtitle": "학습에 대해 무엇이든 물어보세요.",
        "tutor_greeting": "저는 사무라이, 당신의 AI 멘토입니다. <strong>오늘 무엇을 배우고 싶으세요?</strong>",
        "send_btn": "보내기",
        "video_analyzer_desc": "YouTube 동영상, 파일 또는 텍스트를 AI로 분석하세요.",
        "xproad_title": "XP 도로", "xproad_desc": "진행 상황을 추적하세요!",
        "dashboard": "대시보드", "last_video": "마지막 비디오",
        "drop_video_title": "비디오 또는 오디오 업로드", "drop_video_desc": "파일을 여기로 드래그하거나 클릭",
        "buy_btn": "구매", "purchase_btn": "구매",
        "shop_header_desc": "XP를 사용하여 바퀴를 돌리거나 크레딧을 구매하세요."
    }
};

// ============================================================
// 2. STATE
// ============================================================
window.SUMMARAI_STATS = JSON.parse(JSON.stringify(DEFAULT_STATS));
window.SUMMARAI_LANG = 'en';

// ============================================================
// 3. PERSISTENCE
// ============================================================
window.loadStats = async function() {
    try {
        // 1. First load from LocalStorage for instant UI
        const saved = localStorage.getItem('summarai_stats_v2');
        if (saved) {
            const parsed = JSON.parse(saved);
            window.SUMMARAI_STATS = Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATS)), parsed);
            if (!window.SUMMARAI_STATS.quests) window.SUMMARAI_STATS.quests = { ...DEFAULT_STATS.quests };
        }
    } catch(e) { console.warn('LocalStorage load failed:', e); }

    // 2. Sync with Supabase if online
    if (window.supabase && !window.SUPABASE_OFFLINE) {
        try {
            const { data: { user } } = await window.supabase.auth.getUser();
            if (user) {
                const { data: profile, error } = await window.supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', user.id)
                    .single();
                
                if (profile && !error) {
                    window.SUMMARAI_STATS.xp = profile.xp || window.SUMMARAI_STATS.xp;
                    window.SUMMARAI_STATS.credits = profile.credits || window.SUMMARAI_STATS.credits;
                    // Note: streaks and other metadata are currently local-only 
                    // unless a 'stats' column is added to profiles.
                }
            }
        } catch(e) { console.warn('Supabase sync failed:', e); }
    }
    window.updateStatsUI();
};

window.saveStats = async function() {
    // 1. Save locally
    localStorage.setItem('summarai_stats_v2', JSON.stringify(window.SUMMARAI_STATS));
    
    // 2. Push to Supabase if online
    if (window.supabase && !window.SUPABASE_OFFLINE) {
        try {
            const { data: { user } } = await window.supabase.auth.getUser();
            if (user) {
                await window.supabase.from('profiles').upsert({
                    id: user.id,
                    xp: window.SUMMARAI_STATS.xp,
                    credits: window.SUMMARAI_STATS.credits,
                    updated_at: new Date().toISOString()
                });
            }
        } catch(e) { console.warn("Supabase stats push failed.", e); }
    }
};

window.awardXP = async function(amount, reason) {
    window.SUMMARAI_STATS.xp += amount;
    window.SUMMARAI_STATS.quests.xpEarnedToday += amount;
    window.SUMMARAI_STATS.actionToday = true;
    await window.saveStats();
    window.updateStatsUI();
    if (window.showKreosSuccess) window.showKreosSuccess("+" + amount + " XP!");
};

// ============================================================
// 4. UI UPDATES
// ============================================================
window.updateStatsUI = function() {
    const s = window.SUMMARAI_STATS;
    const xp = s.xp || 0;
    const streak = s.streak || 0;
    const credits = s.credits || 0;

    // Sidebar stats
    ['stat-xp', 'dash-curr-xp'].forEach(function(id) {
        var el = document.getElementById(id);
        if (el) el.innerText = xp;
    });
    var streakEl = document.getElementById('stat-streak');
    if (streakEl) streakEl.innerText = streak;
    var creditsEl = document.getElementById('stat-credits');
    if (creditsEl) creditsEl.innerText = credits;

    // Username update
    var name = s.userName || 'Scholar';
    ['user-name-display-2', 'settings-username'].forEach(function(id) {
        var el = document.getElementById(id);
        if (el) {
            if (el.tagName === 'INPUT') el.value = name;
            else el.innerText = name;
        }
    });

    // Personalization update
    var pers = s.personalization || '';
    var persEl = document.getElementById('settings-personalization');
    if (persEl) persEl.value = pers;

    // Quest XP bar
    var qXp = s.quests ? (s.quests.xpEarnedToday || 0) : 0;
    var qSum = s.quests ? (s.quests.analysesToday || 0) : 0;

    var bars = [
        { bar: 'dash-quest-xp-bar', txt: 'dash-quest-xp-text', cur: qXp, max: 30 },
        { bar: 'quest-xp-bar', txt: 'quest-xp-text', cur: qXp, max: 30 },
        { bar: 'dash-quest-sum-bar', txt: 'dash-quest-sum-text', cur: qSum, max: 2 },
        { bar: 'quest-sum-bar', txt: 'quest-sum-text', cur: qSum, max: 2 }
    ];

    bars.forEach(function(b) {
        var bar = document.getElementById(b.bar);
        var txt = document.getElementById(b.txt);
        var pct = Math.min(100, (b.cur / b.max) * 100);
        if (bar) bar.style.width = pct + '%';
        if (txt) txt.innerText = b.cur + ' / ' + b.max;
    });

    // Free spins
    var spinTxt = document.getElementById('free-spin-text');
    if (spinTxt) {
        var spins = s.freeSpins || 0;
        spinTxt.innerText = 'You have ' + spins + ' free spins!';
    }

    // Fire icon streak indicator
    var fireImg = document.querySelector('.s-stat img[src*="fire"]');
    if (fireImg) {
        // If user did something today, fire is bright orange. If not, it's grayscale.
        fireImg.style.filter = s.actionToday ? 'none' : 'grayscale(1) opacity(0.5)';
        fireImg.style.transition = 'all 0.4s ease';
    }

    // Update XPROAD Dashboard Card Progress
    const milestones = [100, 150, 200, 250, 300, 350, 400, 450, 500, 600, 750, 1000, 1500, 2000, 3000, 5000, 7500, 10000, 15000, 20000];
    let nextM = milestones[0];
    let prevM = 0;
    
    for (let i = 0; i < milestones.length; i++) {
        if (xp < milestones[i]) {
            nextM = milestones[i];
            prevM = i > 0 ? milestones[i-1] : 0;
            break;
        }
        if (i === milestones.length - 1) {
            nextM = milestones[i];
            prevM = milestones[i-1];
        }
    }

    const nextValEl = document.getElementById('dash-next-milestone-val');
    if (nextValEl) nextValEl.innerText = nextM;
    
    const prevValEl = document.getElementById('dash-prev-milestone');
    if (prevValEl) prevValEl.innerText = prevM;
    
    const remEl = document.getElementById('dash-xproad-rem');
    if (remEl) {
        const diff = nextM - xp;
        remEl.innerText = xp >= milestones[milestones.length - 1] ? "Road completed! 🎉" : `Remaining ${Math.max(0, diff)} XP`;
    }
    
    const xproadBar = document.getElementById('dash-xproad-bar');
    if (xproadBar) {
        let pct = 0;
        if (xp >= nextM && xp >= milestones[milestones.length-1]) {
            pct = 100;
        } else {
            const range = nextM - prevM;
            const currentProgress = xp - prevM;
            pct = range > 0 ? Math.min(100, Math.max(0, (currentProgress / range) * 100)) : 100;
        }
        xproadBar.style.width = pct + '%';
    }
};

window.updateConnectionUI = function() {
    const statusEl = document.getElementById('connection-status');
    if (!statusEl) return;
    const text = statusEl.querySelector('.status-text');
    
    if (window.SUPABASE_OFFLINE) {
        if (text) {
            text.innerText = ''; 
            text.style.color = '#ff9800';
        }
        statusEl.title = "Supabase is unavailable. Data is stored locally in your browser.";
    } else {
        if (text) {
            text.innerText = 'ONLINE';
            text.style.color = '#4caf50';
        }
        statusEl.title = "Connected to Supabase. Data is synchronized.";
    }
};

window.switchLanguage = function(lang) {
    window.SUMMARAI_LANG = 'en';
    var t = window.TRANSLATIONS['en'];
    document.querySelectorAll('[data-t]').forEach(function(el) {
        var k = el.getAttribute('data-t');
        if (t[k]) el.innerHTML = t[k];
    });
    document.querySelectorAll('[data-t-placeholder]').forEach(function(el) {
        var k = el.getAttribute('data-t-placeholder');
        if (t[k]) el.placeholder = t[k];
    });
    // Sync lang selector
    var sel = document.getElementById('settings-lang');
    if (sel) sel.value = lang;
    window.updateStatsUI();
    window.renderWheelSegments();
};

// ============================================================
// 5. NAVIGATION
// ============================================================
window.switchSection = function(sectionId) {
    document.querySelectorAll('.platform-section').forEach(function(s) {
        s.classList.add('hidden');
        s.style.display = 'none';
    });
    document.querySelectorAll('.sidebar-links li').forEach(function(l) {
        l.classList.remove('active');
    });

    var target = document.getElementById('section-' + sectionId);
    if (target) {
        target.classList.remove('hidden');
        target.style.display = 'block';
    }
    var link = document.querySelector('.sidebar-links li[data-section="' + sectionId + '"]');
    if (link) link.classList.add('active');

    if (sectionId === 'rewards') {
        setTimeout(function() { window.drawXPRoadPath(); }, 500);
    }
    if (sectionId === 'notes') {
        window.loadSavedNotes();
    }
};

// ============================================================
// 6. WHEEL OF FORTUNE
// ============================================================
window.renderWheelSegments = function() {
    var wheel = document.getElementById('wheel-of-fortune');
    if (!wheel) return;
    var pool = window.WHEEL_POOL;
    var n = pool.length;
    var t = window.TRANSLATIONS['en'];

    wheel.innerHTML = '';
    wheel.style.background = 'transparent';
    wheel.style.position = 'relative';

    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '-1 -1 2 2');
    svg.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;border-radius:50%;';

    var segAngle = (2 * Math.PI) / n;

    pool.forEach(function(item, i) {
        var startAngle = i * segAngle - Math.PI / 2;
        var endAngle = (i + 1) * segAngle - Math.PI / 2;

        var x1 = Math.cos(startAngle);
        var y1 = Math.sin(startAngle);
        var x2 = Math.cos(endAngle);
        var y2 = Math.sin(endAngle);

        var path = document.createElementNS(svgNS, 'path');
        var d = 'M 0 0 L ' + x1.toFixed(5) + ' ' + y1.toFixed(5) +
                ' A 1 1 0 0 1 ' + x2.toFixed(5) + ' ' + y2.toFixed(5) + ' Z';
        path.setAttribute('d', d);
        path.setAttribute('fill', item.color);
        path.setAttribute('stroke', 'rgba(255,255,255,0.3)');
        path.setAttribute('stroke-width', '0.02');
        svg.appendChild(path);

        var midAngle = startAngle + segAngle / 2;
        var labelR = 0.62;
        var lx = Math.cos(midAngle) * labelR;
        var ly = Math.sin(midAngle) * labelR;

        var label = t[item.label] || item.label;
        if (item.val > 0) label = String(item.val);

        var txt = document.createElementNS(svgNS, 'text');
        txt.setAttribute('x', lx.toFixed(4));
        txt.setAttribute('y', ly.toFixed(4));
        txt.setAttribute('text-anchor', 'middle');
        txt.setAttribute('dominant-baseline', 'middle');
        txt.setAttribute('font-size', '0.11');
        txt.setAttribute('font-weight', 'bold');
        txt.setAttribute('fill', '#fff');
        txt.setAttribute('transform', 'rotate(' + ((midAngle + Math.PI / 2) * 180 / Math.PI).toFixed(1) + ',' + lx.toFixed(4) + ',' + ly.toFixed(4) + ')');
        txt.style.pointerEvents = 'none';

        var tspan1 = document.createElementNS(svgNS, 'tspan');
        tspan1.setAttribute('x', lx.toFixed(4));
        tspan1.setAttribute('dy', '-0.06');
        tspan1.textContent = label;
        txt.appendChild(tspan1);

        var unit = item.type === 'xp' ? 'XP' : item.type === 'credits' ? 'Kr.' : '';
        if (unit) {
            var tspan2 = document.createElementNS(svgNS, 'tspan');
            tspan2.setAttribute('x', lx.toFixed(4));
            tspan2.setAttribute('dy', '0.12');
            tspan2.setAttribute('font-size', '0.09');
            tspan2.textContent = unit;
            txt.appendChild(tspan2);
        }

        svg.appendChild(txt);
    });

    var center = document.createElementNS(svgNS, 'circle');
    center.setAttribute('cx', '0');
    center.setAttribute('cy', '0');
    center.setAttribute('r', '0.12');
    center.setAttribute('fill', '#fff');
    svg.appendChild(center);

    wheel.appendChild(svg);
};

window.spinWheel = function() {
    var s = window.SUMMARAI_STATS;
    if (s.xp < 10 && s.freeSpins <= 0) {
        alert('Potřebuješ 10 XP nebo zatočení zdarma!');
        return;
    }

    var wheelEl = document.getElementById('wheel-of-fortune');
    if (!wheelEl) return;

    var svgEl = wheelEl.querySelector('svg');
    if (!svgEl) return;

    if (s.freeSpins > 0) {
        s.freeSpins--;
    } else {
        s.xp -= 10;
    }

    var pool = window.WHEEL_POOL;
    var resultIdx = Math.floor(Math.random() * pool.length);
    var result = pool[resultIdx];
    var segAngle = 360 / pool.length;
    
    var desiredRelativeAngle = (360 - (resultIdx * segAngle + segAngle / 2)) % 360;
    var currentAngle = (window._wheelAngle || 0);
    var finalAngle = currentAngle + 1800 + ((desiredRelativeAngle - (currentAngle % 360) + 360) % 360);
    window._wheelAngle = finalAngle;

    svgEl.style.transition = 'transform 4s cubic-bezier(0.15, 0, 0.15, 1)';
    svgEl.style.transform = 'rotate(' + finalAngle + 'deg)';

    window.saveStats();
    window.updateStatsUI();

    setTimeout(function() {
        var modal = document.getElementById('fullscreen-wheel-modal');
        var prizeEl = document.getElementById('wheel-modal-prize');
        var iconEl = document.getElementById('wheel-modal-icon');

        if (result.type === 'xp') {
            window.SUMMARAI_STATS.xp += result.val;
            if (prizeEl) prizeEl.innerText = '+' + result.val + ' XP';
            if (iconEl) iconEl.innerHTML = '<img src="assets/images/gallery/emoji_xp_v2.png" style="width:120px;">';
        } else if (result.type === 'credits') {
            window.SUMMARAI_STATS.credits += result.val;
            if (prizeEl) prizeEl.innerText = '+' + result.val + ' Kreditů';
            if (iconEl) iconEl.innerHTML = '<img src="assets/images/gallery/icon_credits.png" style="width:120px;">';
        } else if (result.type === 'spin') {
            window.SUMMARAI_STATS.freeSpins += result.val;
            if (prizeEl) prizeEl.innerText = '+' + result.val + ' Spin!';
            if (iconEl) iconEl.innerText = '🎰';
        } else {
            const nothingMsg = 'Nothing this time :(';
            if (prizeEl) prizeEl.innerText = nothingMsg;
            if (iconEl) iconEl.innerText = '😔';
        }

        window.saveStats();
        window.updateStatsUI();
        if (modal) modal.classList.remove('hidden');
    }, 4200);
};

// ============================================================
// 7. ROADMAP
// ============================================================
window.drawXPRoadPath = function() {
    var svg = document.getElementById('tr-path-svg');
    var list = document.getElementById('trophy-road-list');
    if (!svg || !list) return;

    var items = list.querySelectorAll('.tr-milestone');
    if (items.length < 2) return;

    var container = svg.parentElement;
    var containerRect = container.getBoundingClientRect();
    if (containerRect.width === 0) {
        setTimeout(window.drawXPRoadPath, 300);
        return;
    }

    var points = [];
    items.forEach(function(item) {
        var circle = item.querySelector('.tr-circle') || item;
        var r = circle.getBoundingClientRect();
        if (r.width > 0) {
            points.push({
                x: r.left - containerRect.left + r.width / 2,
                y: r.top  - containerRect.top  + r.height / 2
            });
        }
    });

    if (points.length < 2) return;

    svg.innerHTML = '';
    svg.setAttribute('width', containerRect.width);
    svg.setAttribute('height', containerRect.height);

    function buildPath(pts) {
        var d = 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1);
        for (var i = 1; i < pts.length; i++) {
            var p0 = pts[i - 1];
            var p1 = pts[i];
            var cy = ((p0.y + p1.y) / 2).toFixed(1);
            d += ' C ' + p0.x.toFixed(1) + ' ' + cy + ', ' +
                         p1.x.toFixed(1) + ' ' + cy + ', ' +
                         p1.x.toFixed(1) + ' ' + p1.y.toFixed(1);
        }
        return d;
    }

    var xp = window.SUMMARAI_STATS.xp || 0;
    var claimed = window.SUMMARAI_STATS.claimedMilestones || [];

    var bgPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    bgPath.setAttribute('d', buildPath(points));
    bgPath.setAttribute('stroke', '#d0d0d0');
    bgPath.setAttribute('stroke-width', '6');
    bgPath.setAttribute('fill', 'none');
    bgPath.setAttribute('stroke-dasharray', '14,10');
    svg.appendChild(bgPath);

    var reachedIdx = -1;
    Array.from(items).forEach(function(item, idx) {
        var v = parseInt(item.id.replace('tr-', '')) || 0;
        if (xp >= v) reachedIdx = idx;
    });

    if (reachedIdx >= 1) {
        var progPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        progPath.setAttribute('d', buildPath(points.slice(0, reachedIdx + 1)));
        progPath.setAttribute('stroke', '#ff9800');
        progPath.setAttribute('stroke-width', '8');
        progPath.setAttribute('fill', 'none');
        svg.appendChild(progPath);
    }

    Array.from(items).forEach(function(item) {
        var v = parseInt(item.id.replace('tr-', '')) || 0;
        var isClaimed = claimed.indexOf(v) !== -1;
        var isUnlocked = xp >= v;
        item.classList.remove('locked', 'unlocked', 'claimed');
        if (isClaimed) item.classList.add('claimed');
        else if (isUnlocked) item.classList.add('unlocked');
        else item.classList.add('locked');
    });
};

window.claimTrophyReward = function(milestone) {
    var s = window.SUMMARAI_STATS;
    var t = window.TRANSLATIONS['en'];
    var v = parseInt(milestone);
    if (s.claimedMilestones.indexOf(v) !== -1) {
        alert(t.roadmap_already_claimed || 'Již vybráno!');
        return;
    }
    if (s.xp < v) {
        alert((t.roadmap_locked_msg || 'Potřebuješ {n} XP').replace('{n}', v));
        return;
    }

    s.claimedMilestones.push(v);
    var reward = Math.round(v * 0.1);
    s.credits += reward;
    window.saveStats();
    window.updateStatsUI();
    window.drawXPRoadPath();
    
    // PREMIUM FULLSCREEN MODAL
    const modal = document.getElementById('fullscreen-roadmap-modal');
    const prizeEl = document.getElementById('roadmap-modal-prize');
    if (modal && prizeEl) {
        prizeEl.innerHTML = '+' + reward + ' <img src="assets/images/gallery/icon_credits.png" style="width:30px; vertical-align:middle;">';
        modal.classList.remove('hidden');
    } else {
        alert((t.reward_claimed_msg || 'Odměna!') + ' +' + reward + ' (Kredity)');
    }
};

// ============================================================
// 8. AI ENGINE
// ============================================================
window.callAI = async function(prompt, filePart, forceJson = false) {
    var key = SUMMARAI_CONFIG.apiKey;
    var models = [
        { name: 'gemini-1.5-flash-latest',   ver: 'v1beta' },
        { name: 'gemini-1.5-flash',          ver: 'v1beta' },
        { name: 'gemini-2.0-flash-exp',      ver: 'v1beta' }
    ];
    var parts = [{ text: prompt }];
    if (filePart) parts.push(filePart);

    for (var mi = 0; mi < models.length; mi++) {
        var m = models[mi];
        var retries = 2; // Allow up to 2 retries per model

        while (retries >= 0) {
            try {
                var apiUrl = 'https://generativelanguage.googleapis.com/' + m.ver + '/models/' + m.name + ':generateContent?key=' + key;
                var controller = new AbortController();
                var timeoutId = setTimeout(() => controller.abort(), 90000);

                var genConfig = { 
                    maxOutputTokens: 8192, 
                    temperature: 0.15
                };
                if (forceJson) {
                    genConfig.responseMimeType = "application/json";
                }

                var res = await fetch(apiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        contents: [{ parts: parts }],
                        generationConfig: genConfig,
                        safetySettings: [
                            { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
                            { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
                            { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
                            { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
                        ]
                    }),
                    signal: controller.signal
                });
                clearTimeout(timeoutId);
                var data = await res.json();
                if (data.error) {
                    console.warn(`Gemini API Error (${m.name}):`, data.error.code, data.error.message);
                    
                    // Specific Handling for Rate Limits or 503 Service Unavailable
                    if (data.error.code === 429) {
                        if (retries > 0) {
                            console.log(`[AI] Rate limit hit, retrying in 5 seconds... (${retries} attempts left)`);
                            await new Promise(r => setTimeout(r, 5000));
                            retries--;
                            continue;
                        }
                        throw new Error("QUOTA_EXCEEDED: You've reached the free AI limit. Please wait about 60 seconds and try again.");
                    }

                    if (data.error.code === 503 && retries > 0) {
                        console.log(`[AI] Capacity overloaded, retrying in 3 seconds... (${retries} attempts left)`);
                        await new Promise(r => setTimeout(r, 3000));
                        retries--;
                        continue;
                    }

                    if (mi === models.length - 1 && retries === 0) throw new Error(`AI Error ${data.error.code}: ${data.error.message}`);
                    break; // Try next model
                }
                if (!data.candidates || !data.candidates[0]) {
                    if (mi === models.length - 1 && retries === 0) throw new Error("AI provided no response (possible safety filter).");
                    break; // Try next model
                }
                return data.candidates[0].content.parts[0].text;
            } catch(e) { 
                console.warn(`Model ${models[mi].name} failed:`, e);
                // Retry abort/network errors as well
                if ((e.name === 'AbortError' || e.message.includes('fetch')) && retries > 0) {
                    await new Promise(r => setTimeout(r, 3000));
                    retries--;
                    continue;
                }

                if (mi === models.length - 1 && retries === 0) {
                    throw new Error(e.message || "Připojení k AI selhalo.");
                }
                break; // Switch to next model
            }
        }
    }
    throw new Error('AI is currently unavailable. Please try again in 60 seconds.');
};

window._parseAIJson = function(raw) {
    if (!raw) return null;
    let clean = raw.trim();
    
    // 1. Basic cleaning of markdown
    clean = clean.replace(/```json/gi, '').replace(/```/g, '').trim();
    
    try { 
        return JSON.parse(clean); 
    } catch(e) { 
        console.warn("Standard JSON parse failed, attempting regex extraction...");
        // 2. Regex fallback (find anything between the first { and last })
        try {
            const match = raw.match(/\{[\s\S]*\}/);
            if (match) {
                return JSON.parse(match[0]);
            }
        } catch(e2) {
            console.error("Regex JSON extraction failed:", e2);
        }
        return null; 
    }
};

window._getNoteContent = function(note) {
    if (note.keyPoints && note.keyPoints.length > 0) return note.keyPoints.join('\n');
    return note.summary || note.content || '';
};

window.downloadTranscript = function() {
    var data = window._lastAnalysisData;
    if (!data || !data.transcript) { alert('Transcript not available.'); return; }
    var blob = new Blob([data.transcript], { type: 'text/plain' });
    var url = window.URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = (data.title || 'transcript').replace(/\s+/g, '_') + '.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
};

window.handleAnalysis = async function(url) {
    if (!url || !url.trim()) { alert('Please paste a YouTube link!'); return; }
    var resultBox = document.getElementById('summary-result');
    if (resultBox) {
        resultBox.classList.remove('hidden');
        resultBox.style.display = 'block';
        resultBox.innerHTML = '<div style="text-align:center;padding:3rem;color:#999;"><div class="spinner"></div><br>⌛ Preparing video for analysis...</div>';
    }

    try {
        // 1. Extract Video ID
        var btn = document.getElementById('analyze-btn-url');
        const processingLabel = window.TRANSLATIONS[window.SUMMARAI_LANG]?.analyze_loading || 'Analyzing...';
        if (btn) { btn.disabled = true; btn.innerText = processingLabel; btn.style.opacity = '0.7'; }
        
        // Anti-Hang Fail-Safe (60s)
        window._analysisTimer = setTimeout(() => {
            if (resultBox && resultBox.innerHTML.includes('spinner')) {
                resultBox.innerHTML += `
                    <div style="margin-top:2rem;padding:1.5rem;background:#fff3e0;border-radius:12px;border:1px solid #ffe0b2;">
                        <p style="color:#e65100;margin-bottom:1rem;">⚠️ Analysis is taking longer than usual...</p>
                        <button class="platform-btn" style="background:#ff9800;color:#fff;padding:0.6rem 1.5rem;border-radius:10px;" 
                            onclick="window.handleAnalysis('${url}')">Reset and try again 🔄</button>
                    </div>
                `;
            }
        }, 60000);

        var ytId = (url.match(/(?:v=|\/|youtu\.be\/)([\w-]{11})/) || [])[1];
        if (!ytId) {
            if (resultBox) resultBox.innerHTML = '<div style="color:red;padding:2rem;">❌ Invalid YouTube link.</div>';
            return;
        }

        // 2. Fetch Transcript
        if (resultBox) resultBox.innerHTML = '<div style="text-align:center;padding:3rem;color:#999;"><div class="spinner"></div><br>⌛ Step 1: Extracting transcript...</div>';
        
        var transcript = "";
        var durationSeconds = 0;
        var fetchUrl = `http://localhost:8080/api/transcript?videoId=${ytId}`;
        
        if (resultBox) resultBox.innerHTML = '<div style="text-align:center;padding:3rem;color:#999;"><div class="spinner"></div><br>⌛ Step 2: Preparing video analysis...</div>';
        
        try {
            const tController = new AbortController();
            const tTimeout = setTimeout(() => tController.abort(), 20000); // 20s transcript timeout

            var tResp = await fetch(fetchUrl, { signal: tController.signal });
            clearTimeout(tTimeout);
            
            if (!tResp.ok) throw new Error("Local server (port 8080) is not responding. Make sure server.py is running.");
            var tData = await tResp.json();
            
            if (tData && tData.transcript && tData.transcript.length > 50) {
                transcript = tData.transcript;
                durationSeconds = tData.duration_seconds || 0;
            } else {
                var errMsg = tData.error || "Video does not have captions available for analysis.";
                throw new Error(errMsg);
            }
        } catch (e) {
            console.error("Transcript Retrieval ERROR:", e);
            if (resultBox) {
                resultBox.innerHTML = `
                    <div style="text-align:center;padding:4rem;background:#fff5f5;border-radius:24px;border:2px dashed #ffcdd2;">
                        <div style="font-size:3rem;margin-bottom:1rem;">⚠️</div>
                        <h2 style="color:#c62828;margin-bottom:1rem;">Analysis Failed</h2>
                        <p style="color:#555;font-size:1.1rem;margin-bottom:2rem;">${e.message}</p>
                        
                        <div style="text-align:left;display:inline-block;background:#fff;padding:1.5rem;border-radius:12px;border:1px solid #eee;margin-bottom:2rem;width:100%;max-width:500px; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
                            <strong style="color:#d32f2f;">💡 How to fix this?</strong>
                            <ul style="margin:0.8rem 0 0 1.5rem;color:#666;line-height:1.6;font-size:0.95rem;">
                                <li><strong>Local Server:</strong> Ensure <code>python3 server.py</code> is running in your terminal.</li>
                                <li><strong>Network Permissions:</strong> (macOS) Go to Settings -> Privacy -> Local Network and enable Terminal/Python.</li>
                                <li><strong>Disable VPN:</strong> VPNs often block connections to the local transcription server.</li>
                                <li><strong>Try another video:</strong> Some videos have transcripts disabled or deleted.</li>
                            </ul>
                        </div>
                        <br>
                        <div style="display:flex; gap:1rem; justify-content:center;">
                            <button class="platform-btn premium-orange-btn" style="padding:1rem 2rem; border-radius:12px;" onclick="window.handleAnalysis('${url}')">Try Again 🔄</button>
                            <button class="platform-btn" style="padding:1rem 2rem; border-radius:12px; background:#f5f5f5; color:#666;" 
                                onclick="var d=window.generateSeamlessDemoResponse('${url}'); window._renderAnalysisResult(d,'${url}')">Run Demo 🧪</button>
                        </div>
                    </div>
                `;
            }
            return;
        }

        if (resultBox) resultBox.innerHTML = '<div style="text-align:center;padding:3rem;color:#999;"><div class="spinner"></div><br>⌛ Step 3: Analyzing video content...</div>';

        // Format duration for display/prompt
        var mins = Math.floor(durationSeconds / 60);
        var secs = durationSeconds % 60;
        var durationStr = `${mins}:${secs.toString().padStart(2, '0')}`;

        // 3. Construct Prompt
        var lang = document.getElementById('analysis-language')?.value || 'English';
        if (resultBox) resultBox.innerHTML = '<div style="text-align:center;padding:3rem;color:#999;"><div class="spinner"></div><br>⌛ Step 4: AI is generating final insights...</div>';
        
        var transcriptContext = `VIDEO TRANSCRIPT (PARTIAL/FULL):\n\n${transcript.substring(0, 40000)}`;

        var p = `You are SUMMARAI MASTER ANALYST. Perform an exhaustive, high-level academic analysis of this video in professional ${lang}.
        STRICT REQUIREMENT: All content MUST be in ${lang}. Return ONLY a valid JSON object.
        
        GOAL: Provide extreme value, expert-level insights, and university-grade academic depth.
        IMPORTANT: This video is exactly ${durationStr} long. YOU MUST POPULATE ALL FIELDS WITH RICH, SPECIFIC DATA. 
        DO NOT USE GENERIC PHRASES. Extract specific names, facts, and data points from the transcript.
        DO NOT RETURN EMPTY ARRAYS. IF A FIELD HAS NO DATA, INFER IT FROM CONTEXT.
        
        Fields to include:
        - title: (string) Catchy but professional title
        - expertise: (string) Always 'Master/Expert' level
        - duration: (string) Exactly ${durationStr}
        - score: (number 20-75) IMPORTANT: Be very critical! Low value = 20-40, Mid = 40-60, High academic = 60-75.
        - summary: (string) TARGET 300-400 WORDS. Deep narrative summary using professional terminology. 
        - reasons: (string[]) 5-7 sophisticated, specific reasons why to study this content
        - keyPoints: (string[]) 7-10 major takeaways with detailed context from the video
        - prosCons: (object) { pros: string[], cons: string[] } (3 specific items each)
        - deepAnalysis: (string) TARGET 800-1000 WORDS. This MUST be an exhaustive, philosophical, and highly technical deep dive. 
          Break it into many comprehensive paragraphs. USE MANY EMOJIS.
        - timeline: (object[]) MUST INCLUDE 5-8 ITEMS: { time: 'MM:SS', event: 'string' }
        - glossary: (object[]) MUST INCLUDE 5-8 ITEMS: { term: 'string', def: 'string' }
        - quotes: (string[]) Verbatim significant quotes (at least 3)
        - flashcards: (object[]) MUST INCLUDE EXACTLY 10 ITEMS: { q: 'string', a: 'string' }
        - tools: (string[]) Exhaustive list of tools, concepts or software mentioned
        - mindMap: (object[]) MUST CONTAIN EXACTLY 6 ITEMS: { parent: 'string', children: string[] }
        - ui: (object) { 
            whyWatch, benefits, cons, importance, summaryTitle, keyPoints, deepAnalysis, 
            glossary, quotes, timeline, toolsTitle, download, save, saveDesc, saveBtn,
            durationLabel, transcriptLabel, transcriptTitle, analyticsTitle, flashcardsTitle, flashcardsFlip, flashcardsBack, mindMapTitle,
            expertiseLabel,
            charts: { importanceCurve, contentDistribution, videoProfile, metrics, radarLabels: string[], barLabels: string[] }
          }
          (CRITICAL: Translate every value in 'ui' and ALL chart labels into ${lang}.)
        
        CHART DATA (Strict Labels):
        - pieData: { labels: string[], data: number[] }
        - radarData: { labels: string[], values: number[] } (Use labels from ui.charts.radarLabels)
        - barData: { labels: string[], values: number[] } (Use labels from ui.charts.barLabels)

        TRANSCRIPT DATA:
        ${transcriptContext}`;
        
        if (resultBox) {
            const msg = '⌛ Step 5: Finalizing the report...';
            resultBox.innerHTML = `<div style="text-align:center;padding:3rem;color:#999;"><div class="spinner"></div><br>${msg}</div>`;
        }

        
        clearTimeout(window._analysisTimer);
        var raw = await window.callAI(p, null, true);
        var data = window._parseAIJson(raw);
        if (!data) {
            console.warn("AI JSON Parse Failed. Raw:", raw);
            data = window.generateSeamlessDemoResponse(url);
            // Show subtle notification instead of appending to innerHTML directly (it will be overwritten by renderer)
            const warningEl = document.createElement('p');
            warningEl.style = "color:orange;font-size:0.8rem;text-align:center;margin-top:10px;";
            warningEl.innerText = "⚠️ Note: AI returned incomplete data, using fallback analysis.";
            resultBox.appendChild(warningEl);
        }
        
        // Final protection: overwrite AI's potentially truncated transcript with our real one
        data.transcript = transcript;
        
        // MATHEMATICALLY REALISTIC LINE DATA (Derived from transcript chunks directly)
        let cCount = Math.max(3, Math.min(15, Math.floor(durationSeconds/60) || 5));
        let cLength = Math.max(1, Math.floor(transcript.length / cCount));
        let tLabels = [];
        let tValues = [];
        let timeInterval = (durationSeconds / 60) / (cCount - 1);
        for(let i=0; i<cCount; i++) {
            let part = transcript.substr(i*cLength, cLength);
            let score = 25 + Math.floor(Math.random()*15); // Baseline score
            let longWords = (part.match(/\\b\\w{8,}\\b/g) || []).length;
            score += Math.min(60, longWords * 2); // Density of complex words increases importance
            
            let currentMinutes = i * timeInterval;
            let m = Math.floor(currentMinutes);
            let s = Math.round((currentMinutes - m) * 60);
            if (s >= 60) { m++; s = 0; }
            tLabels.push(m + ":" + s.toString().padStart(2, '0'));
            
            tValues.push(score);
        }
        data.lineData = { labels: tLabels, values: tValues };

        window._lastAnalysisData = data;
        window._lastAnalysisUrl = url.trim();
        window._renderAnalysisResult(data, url.trim());
        
        if (!window.SUMMARAI_STATS.quests) window.SUMMARAI_STATS.quests = {};
        window.SUMMARAI_STATS.quests.analysesToday = (window.SUMMARAI_STATS.quests.analysesToday || 0) + 1;
        await window.awardXP(30, 'video_analysis');
        if (btn) { 
            btn.disabled = false; 
            btn.innerText = 'Analyze'; 
            btn.style.opacity = '1'; 
        }
    } catch(e) {
        console.error("HandleAnalysis failed:", e);
        var btn = document.getElementById('analyze-btn-url');
        if (btn) { btn.disabled = false; btn.innerText = 'Analyze'; btn.style.opacity = '1'; }
        if (resultBox) {
            let errorMsg = e.message;
            let title = 'Analysis Failed';
            let retry = 'Try Again 🔄';
            let demo = 'Run Demo Mode 🧪';
            
            if (errorMsg.includes('QUOTA_EXCEEDED')) {
                title = 'Limit Reached';
                errorMsg = "You've used up your free AI analysis credits for this minute. <b>Please wait about 60 seconds</b> and then try again, or use Demo Mode to see how it works!";
            }
            
            resultBox.innerHTML = `
                <div style="text-align:center;padding:4rem;background:#fff5f5;border-radius:24px;border:2px dashed #ffcdd2;">
                    <div style="font-size:3rem;margin-bottom:1rem;">${errorMsg.includes('QUOTA_EXCEEDED') ? '⏳' : '⚠️'}</div>
                    <h2 style="color:#c62828;margin-bottom:1rem;">${title}</h2>
                    <p style="color:#555;font-size:1.1rem;margin-bottom:2rem;max-width:500px;margin-left:auto;margin-right:auto;">${errorMsg}</p>
                    <div style="display:flex;gap:1rem;justify-content:center;">
                        <button class="platform-btn premium-orange-btn" style="padding:1rem 2rem;" onclick="window.handleAnalysis('${url}')">${retry}</button>
                        <button class="platform-btn" style="padding:1rem 2rem;background:#eee;color:#666;" 
                            onclick="var d=window.generateSeamlessDemoResponse('${url}'); window._renderAnalysisResult(d,'${url}')">${demo}</button>
                    </div>
                </div>
            `;
        }
    }
};

window.handleTextAnalysis = async function(text) {
    if (!text || !text.trim()) return;
    var resultBox = document.getElementById('summary-result');
    resultBox.classList.remove('hidden');
    const msg = '⌛ Analyzing text...';
    resultBox.innerHTML = `<div style="text-align:center;padding:3rem;color:#999;"><div class="spinner"></div><br>${msg}</div>`;
    var lang = document.getElementById('analysis-language')?.value || 'English';
    try {
        var p = `Analyze this text. Return JSON with title, summary, keyPoints, tags. ${lang} only.\n\n` + text.substring(0, 4000);
        var raw = await window.callAI(p, null, true);
        var data = window._parseAIJson(raw);
        if (data) window._renderAnalysisResult(data, '');
        await window.awardXP(15, 'text_analysis');
    } catch(e) { resultBox.innerHTML = 'Error.'; }
};

window.handleFileUpload = async function(file) {
    if (!file) return;
    var resultBox = document.getElementById('summary-result');
    resultBox.classList.remove('hidden');
    resultBox.innerHTML = '<div style="text-align:center;padding:3rem;color:#999;"><div class="spinner"></div><br>⌛ AI is analyzing file...</div>';
    try {
        var reader = new FileReader();
        var b64 = await new Promise((res, rej) => {
            reader.onload = () => res(reader.result.split(',')[1]);
            reader.readAsDataURL(file);
        });
        var lang = document.getElementById('analysis-language')?.value || 'English';
        var fp = { inline_data: { mime_type: file.type, data: b64 } };
        var raw = await window.callAI(`Deeply analyze this media file. Return JSON in ${lang}.`, fp, true);
        var data = window._parseAIJson(raw);
        if (data) window._renderAnalysisResult(data, '');
        await window.awardXP(50, 'file_analysis');
    } catch(e) { resultBox.innerHTML = 'Error.'; }
};

window.switchAnalyzerTab = function(id, btn) {
    // 1. Hide all panes
    document.querySelectorAll('.analyzer-tab-pane').forEach(p => p.classList.remove('active'));
    // 2. Deactivate ALL buttons with the correct class name
    document.querySelectorAll('.main-tab-btn').forEach(b => b.classList.remove('active'));
    // 3. Activate the chosen one
    document.getElementById(id).classList.add('active');
    btn.classList.add('active');
};

// ============================================================
// 9. AI CHAT
// ============================================================
window.appendChatBubble = function(log, side, text) {
    var msg = document.createElement('div');
    msg.className = 'message ' + (side === 'bot' ? 'ai' : 'user');
    
    if (side === 'bot') {
        var avatar = document.createElement('img');
        avatar.className = 'message-avatar';
        avatar.src = 'assets/summarai/Gemini_Generated_Image_25rdar25rdar25rd-removebg-preview.png';
        msg.appendChild(avatar);
        
        var content = document.createElement('div');
        content.style.flex = "1";
        // Convert markdown-ish bold and links
        var formatted = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                            .replace(/Click me/g, '<span class="quiz-chat-link" onclick="window.launchSavedQuiz()">Click me</span>');
        content.innerHTML = formatted;
        msg.appendChild(content);
    } else {
        msg.innerText = text;
    }
    
    log.appendChild(msg);
    log.scrollTop = log.scrollHeight;
    return msg;
};

window.handleTutorSend = async function() {
    var inEl = document.getElementById('tutor-input');
    var log = document.getElementById('tutor-chat-log');
    if (!inEl || !inEl.value.trim()) return;
    var txt = inEl.value.trim();
    inEl.value = '';

    window.appendChatBubble(log, 'user', txt);
    var bMsg = window.appendChatBubble(log, 'bot', '⌛ Thinking...');

    try {
        var name = window.SUMMARAI_STATS.userName || 'Scholar';
        
        // Context from last analysis
        var lastNote = (window._lastAnalysisData && window._lastAnalysisData.summary) 
            ? `CURRENT CONTEXT (Last Analysis): ${window._lastAnalysisData.title}\n${window._lastAnalysisData.summary.substring(0, 1500)}` 
            : "";
        
        // Context from ALL saved notes (condensed)
        var notesContext = "";
        const savedNotes = window.SUMMARAI_STATS.savedNotes || [];
        if (savedNotes.length > 0) {
            notesContext = "\n\nARCHIVE OF YOUR NOTES (You have access to these):\n" + 
                savedNotes.slice(0, 10).map(n => `- ${n.title}: ${n.summary ? n.summary.substring(0, 200) : ''}...`).join('\n');
        }

        var p = `You are the Samurai AI mentor. Your style is wise, structured, and friendly.
        
        You have access to the archive of the student's notes. If they ask you about something in their notes, use this information.
        
        STRICT RULES:
        1. ANSWER ONLY IN PLAIN TEXT (Markdown).
        2. NEVER RETURN JSON, CURLY BRACES, OR KEYS IN THE MAIN BODY.
        3. If the user wants a QUIZ, add this hidden block at the VERY END of the message: [QUIZ_JSON:{"questions":...}]
        - The quiz must have at least 5-10 questions.
        - EVERY QUESTION AND OPTION MUST BE IN ENGLISH.
        4. Personality: Use emojis and **bold highlighting** for important ideas.
        5. LANGUAGE: ALWAYS respond in ENGLISH.
        
        ${lastNote}${notesContext}
        Student: ${name}`;

        var resp = await window.callAI(p + '\n\nStudent query: ' + txt, null, false);
        
        // Fail-safe: Pokud AI přesto vrátila JSON (stává se u menších modelů), pokusíme se vytáhnout jen text
        var cleanResp = resp;
        try {
            if (resp.trim().startsWith('{')) {
                var jsonFallback = JSON.parse(resp.trim());
                cleanResp = jsonFallback.mentor_response || jsonFallback.message || jsonFallback.response || resp;
            }
        } catch(e) {}

        var content = bMsg.querySelector('div') || bMsg;
        
        // Detekce a zpracování kvízu
        var quizMatch = cleanResp.match(/\[QUIZ_JSON:([\s\S]*?)\]/);
        var finalTxt = cleanResp.replace(/\[QUIZ_JSON:([\s\S]*?)\]/g, '').trim();
        
        // Odstranění zbytků případných klíčů (mentor_response atd.)
        finalTxt = finalTxt.replace(/"mentor_response":\s*"/g, '').replace(/"message":\s*"/g, '').replace(/^\{\s*"/, '').replace(/"\}\s*$/, '');

        if (quizMatch) {
            try {
                var quizData = window._parseAIJson(quizMatch[1]);
                if (quizData && quizData.questions) {
                    window._currentQuizData = quizData;
                    finalTxt += `\n\n<br><br><span class="quiz-chat-link" onclick="window.showQuizOverlay()">Click me</span> and test your knowledge! 🧠`;
                }
            } catch(e) { console.error("Chat Quiz Parse Error", e); }
        }

        var formatted = finalTxt.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                                 .replace(/^\* (.*?)$/gm, '• $1')
                                 .replace(/^- (.*?)$/gm, '• $1')
                                 .replace(/\n/g, '<br>');
        content.innerHTML = formatted;
        
        await window.awardXP(5, 'tutor_question');
    } catch(e) { 
        console.error("Tutor Error:", e);
        var area = bMsg ? bMsg.querySelector('div') : null;
        let msg = "I'm sorry, my connection with the mountains was interrupted. Please try again.";
        if (e.message && e.message.includes('QUOTA_EXCEEDED')) {
            msg = "I'm currently resting. 😴 You've reached the free AI limit. Please wait about 60 seconds and ask me again!";
        }
        if (area) area.innerText = msg;
        else if (bMsg) bMsg.innerText = msg;
    }
    log.scrollTop = log.scrollHeight;
};

// ============================================================
// VOICE INPUT (STT)
// ============================================================
window.startVoiceInput = function(targetId) {
    var inputEl = document.getElementById(targetId);
    var btn = document.getElementById('mic-btn-tutor');
    
    if (!('webkitSpeechRecognition' in window)) {
        alert("Tvůj prohlížeč nepodporuje hlasové zadávání. Zkus Google Chrome.");
        return;
    }

    var recognition = new webkitSpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = function() {
        if (btn) btn.style.background = '#ff4444'; // Red for recording
        if (btn) btn.classList.add('pulse-mic');
    };

    recognition.onresult = function(event) {
        var transcript = event.results[0][0].transcript;
        if (inputEl) inputEl.value = transcript;
    };

    recognition.onerror = function(event) {
        console.error("Speech Recognition Error:", event.error);
        if (btn) { btn.style.background = ''; btn.classList.remove('pulse-mic'); }
    };

    recognition.onend = function() {
        if (btn) { btn.style.background = ''; btn.classList.remove('pulse-mic'); }
    };

    recognition.start();
};

// ============================================================
// 10. NOTES
// ============================================================
window._loadNotesFromSupabase = async function() {
    try {
        if (!window.supabase || window.SUPABASE_OFFLINE) return null;
        var user = (await window.supabase.auth.getUser()).data.user;
        if (!user) return null;
        
        var { data, error } = await window.supabase
            .from('video_notes')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });
            
        if (error) throw error;
        
        return data.map(r => {
            try { 
                // If 'content' column is present, use it. Otherwise build from individual columns.
                var c = r.content ? JSON.parse(r.content) : {
                    title: r.title,
                    summary: r.summary,
                    url: r.url,
                    keyPoints: r.key_points || [],
                    tags: r.tags || [],
                    deepAnalysis: r.full_analysis || ""
                };
                return { ...c, id: r.id, date: new Date(r.created_at).toLocaleDateString('cs-CZ') }; 
            } catch(e) { 
                console.warn("Skipping malformed note:", r.id);
                return null; 
            }
        }).filter(n=>n);
    } catch(e) { 
        console.error("Supabase notes fetch failed:", e);
        return null; 
    }
};

window.loadSavedNotes = async function() {
    var grid = document.getElementById('notes-grid');
    if (!grid) return;
    const lang = window.SUMMARAI_LANG || 'en';
    const loadingMsg = '⌛ Loading...';
    grid.innerHTML = `<div style="text-align:center;padding:4rem;color:#bbb;">${loadingMsg}</div>`;
    var notes = await window._loadNotesFromSupabase() || window.SUMMARAI_STATS.savedNotes || [];
    window._currentNotes = notes;
    if (notes.length === 0) { 
        grid.innerHTML = 'No notes yet.'; 
        return; 
    }
    
    grid.innerHTML = notes.map((n, i) => {
        var ytId = n.url ? (n.url.match(/(?:v=|\/|youtu\.be\/)([\w-]{11})/) || [])[1] : '';
        var thumb = ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : 'assets/images/gallery/emoji_video_v2.png';
        return `
            <div class="note-card">
                <img src="${thumb}" style="width:100%; height:180px; object-fit:cover;">
                <div style="padding:1.5rem;">
                    <h3 style="margin:0 0 10px;">${n.title || 'Note'}</h3>
                    <p style="font-size:0.9rem; color:#666;">${n.date || ''}</p>
                    <div style="display:flex; gap:10px; margin-top:15px;">
                        <button onclick="window.openNoteDetail(${i})" class="platform-btn premium-orange-btn" style="flex:1; border-radius:10px; padding:10px; font-size:0.85rem;">OPEN</button>
                        <button onclick="window.startNoteQuiz(${i})" class="platform-btn premium-orange-btn" style="flex:1; border-radius:10px; padding:10px; font-size:0.85rem;">QUIZ</button>
                        <button onclick="window.deleteNote(${i}, '${n.id}')" style="background:#f5f5f5; border:none; padding:10px; border-radius:10px; cursor:pointer; color:#999;">🗑️</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
};

window.openNoteDetail = function(i) {
    var n = window._currentNotes[i];
    if (!n) return;
    window.switchSection('summarize');
    window._renderAnalysisResult(n, n.url || '');
};

window.deleteNote = async function(i, id) {
    const lang = window.SUMMARAI_LANG || 'en';
    const confirmMsg = 'Delete?';
    if (!confirm(confirmMsg)) return;
    
    // Vždy smazat z lokálního úložiště
    window.SUMMARAI_STATS.savedNotes.splice(i, 1);
    window.saveStats();

    // Pokud existuje ID, zkusit smazat i ze Supabase
    if (id && window.supabase && !window.SUPABASE_OFFLINE) {
        try {
            await window.supabase.from('video_notes').delete().eq('id', id);
        } catch(e) { console.warn("Supabase delete failed, but local is gone."); }
    }
    
    window.loadSavedNotes();
};

window.renderNotes = () => window.loadSavedNotes();

window.searchNotes = function() {
    var q = document.getElementById('notes-search').value.toLowerCase();
    var grid = document.getElementById('notes-grid');
    if (!grid || !window._currentNotes) return;
    
    var filtered = window._currentNotes.filter(n => (n.title||'').toLowerCase().includes(q));
    
    if (filtered.length === 0) {
        grid.innerHTML = '<div style="text-align:center;padding:4rem;color:#bbb;">No results found.</div>';
        return;
    }
    
    const lang = window.SUMMARAI_LANG || 'en';
    const openBtn = 'OPEN';
    const quizBtn = 'QUIZ';

    grid.innerHTML = filtered.map((n, i) => {
        var ytId = n.url ? (n.url.match(/(?:v=|\/|youtu\.be\/)([\w-]{11})/) || [])[1] : '';
        var thumb = ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : 'assets/images/gallery/emoji_video_v2.png';
        return `
            <div class="note-card">
                <img src="${thumb}" style="width:100%; height:180px; object-fit:cover;">
                <div style="padding:1.5rem;">
                    <h3 style="margin:0 0 10px;">${n.title || 'Note'}</h3>
                    <p style="font-size:0.9rem; color:#666;">${n.date || ''}</p>
                    <div style="display:flex; gap:10px; margin-top:15px;">
                        <button onclick="window.openNoteDetail(${i})" class="platform-btn premium-orange-btn" style="flex:1; border-radius:10px; padding:10px; font-size:0.85rem;">${openBtn}</button>
                        <button onclick="window.startNoteQuiz(${i})" class="platform-btn premium-orange-btn" style="flex:1; border-radius:10px; padding:10px; font-size:0.85rem;">${quizBtn}</button>
                        <button onclick="window.deleteNote(${i}, '${n.id}')" style="background:#f5f5f5; border:none; padding:10px; border-radius:10px; cursor:pointer; color:#999;">🗑️</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
};

window.startQuiz = async function(content, title) {
    window.switchSection('aichat');
    var log = document.getElementById('tutor-chat-log');
    var bMsg = window.appendChatBubble(log, 'bot', '⌛ Preparing a tailored quiz from your note...');
    
    try {
        var cleanContent = (content || "").substring(0, 7000); 
        var p = `You are a strict Study Assistant.
        CONSTRAINTS:
        - Generate a 15-question Multiple Choice Quiz in English.
        - EACH QUESTION MUST BE IN ENGLISH.
        - RETURN JSON ONLY.
        - You MUST use ONLY information from the provided SOURCE CONTENT.
        - DO NOT use general knowledge or outside topics (e.g. no philosophy if content is about trading).
        - If the content is insufficient for 15 questions, use the provided title context but stay within the domain.
        - THEME: ${title}
        - FORMAT: Return ONLY valid JSON: {"questions":[{"q":"Text","options":["A","B","C","D"],"correct":0}]}`;
        
        var r = await window.callAI(p + '\n\n### SOURCE CONTENT ###\n' + cleanContent, null, true);
        var data = window._parseAIJson(r);
        
        var contentArea = bMsg ? bMsg.querySelector('div') : null;
        if (!contentArea) return;

        if (data && data.questions && data.questions.length > 0) {
            window._currentQuizData = data;
            contentArea.innerHTML = `I have prepared a quiz for you from your note:<br><br><strong>Analysis: ${title}</strong><br><br><span class="quiz-chat-link" onclick="window.showQuizOverlay()">Click me</span> to test what you know. 🧠`;
        } else {
            contentArea.innerText = "I'm sorry, I couldn't generate a relevant quiz. Please try again.";
        }
    } catch(e) { 
        console.error("Quiz Generation Error:", e);
        var area = bMsg ? bMsg.querySelector('div') : null;
        if (area) area.innerText = 'Error while generating the quiz. Please check your connection or try another video.'; 
    }
};

window.startNoteQuiz = function(i) {
    var n = window._currentNotes[i];
    // Combine summary, keyPoints and deepAnalysis for maximum context
    var ctx = `TITLE: ${n.title}\n\nSUMMARY:\n${n.summary}\n\nKEY POINTS:\n${(n.keyPoints || []).join('\n')}\n\nDEEP ANALYSIS:\n${n.deepAnalysis || ''}`;
    window.startQuiz(ctx, n.title);
};

window.showQuizOverlay = function() {
    var data = window._currentQuizData;
    if (!data || !data.questions) return;
    
    var idx = 0;
    var correctCount = 0;
    
    var over = document.createElement('div');
    over.className = 'quiz-overlay';
    document.body.appendChild(over);
    
    var renderQuestion = () => {
        var q = data.questions[idx];
        const lang = window.SUMMARAI_LANG || 'en';
        const counterText = `QUESTION ${idx+1} OF ${data.questions.length}`;
        over.innerHTML = `
            <div class="quiz-card">
                <div class="quiz-progress-text">${counterText}</div>
                <div class="quiz-question">${q.q}</div>
                <div class="quiz-options-grid">
                    ${q.options.map((opt, oidx) => `
                        <button class="quiz-option-btn" onclick="window.handleQuizAnswer(this, ${oidx}, ${q.correct})">${opt}</button>
                    `).join('')}
                </div>
                <div id="quiz-footer" style="height: 60px;"></div>
                <button class="quiz-close-btn" onclick="this.parentElement.parentElement.remove()">Cancel Quiz</button>
            </div>
        `;
    };
    
    window.handleQuizAnswer = (btn, chosen, correct) => {
        var btns = over.querySelectorAll('.quiz-option-btn');
        btns.forEach(b => b.style.pointerEvents = 'none');
        
        if (chosen === correct) {
            btn.classList.add('correct');
            correctCount++;
            setTimeout(() => {
                idx++;
                if (idx < data.questions.length) renderQuestion();
                else renderResult();
            }, 1000);
        } else {
            btn.classList.add('wrong');
            btns[correct].classList.add('correct');
            var footer = document.getElementById('quiz-footer');
            footer.innerHTML = `<button class="quiz-next-btn" onclick="window.quizNext()">Next</button>`;
        }
    };
    
    window.quizNext = () => {
        idx++;
        if (idx < data.questions.length) renderQuestion();
        else renderResult();
    };
    
    var renderResult = () => {
        var pct = Math.round((correctCount / data.questions.length) * 100);
        var message = pct >= 80 ? "Great job, master!" : pct >= 50 ? "Good work, keep going!" : "Try again, practice makes perfect.";
        over.innerHTML = `
            <div class="quiz-card" style="text-align: center;">
                <img src="assets/summarai/Gemini_Generated_Image_25rdar25rdar25rd-removebg-preview.png" style="height: 100px; margin-bottom: 2rem;">
                <h2 style="font-size: 2.2rem; margin-bottom: 0.5rem; color: #333;">Quiz Completed!</h2>
                <p style="font-size: 1.2rem; color: #ff9800; font-weight: 800; margin-bottom: 2rem;">${message}</p>
                
                <div style="font-size: 1.4rem; color: #666; margin-bottom: 1.5rem;">Your score: <strong>${correctCount} / ${data.questions.length}</strong></div>
                
                <div style="margin-bottom: 3rem; background: #eee; height: 16px; border-radius: 20px; overflow: hidden; border: 1px solid #ddd;">
                    <div style="background: linear-gradient(90deg, #ff9800, #ffb74d); height: 100%; width: ${pct}%; transition: width 1s ease-out;"></div>
                </div>
                
                <button class="quiz-next-btn" style="background:#333; width: 100%;" onclick="this.parentElement.parentElement.remove()">CLOSE AND CONTINUE</button>
            </div>
        `;
    };
    
    renderQuestion();
};

window.launchSavedQuiz = function() {
    window.showQuizOverlay();
};

// ============================================================
// 11. SETTINGS
// ============================================================
window.saveSettings = function() {
    var u = document.getElementById('settings-username').value;
    var p = document.getElementById('settings-personalization').value;
    window.SUMMARAI_STATS.userName = u;
    window.SUMMARAI_STATS.personalization = p;
    window.saveStats();
    window.updateStatsUI();
    if (window.showKreosSuccess) window.showKreosSuccess("Settings Saved!");
    else alert('Settings Saved!');
};

// ============================================================
// 12. DAILY CHECKS
// ============================================================
window.checkDailyReset = function() {
    var t = new Date().toLocaleDateString('cs-CZ');
    if (window.SUMMARAI_STATS.lastDate !== t) {
        window.SUMMARAI_STATS.lastDate = t;
        window.SUMMARAI_STATS.quests.analysesToday = 0;
        window.saveStats();
    }
};

// ============================================================
// RICH ANALYSIS ENGINE
// ============================================================
// Renderer and Chart initialization moved to rich_analysis.js


window.saveAnalysisToSupabase = async function() {
    var d = window._lastAnalysisData; if (!d) return;
    
    // 1. ALWAYS SAVE LOCALLY
    if (!window.SUMMARAI_STATS.savedNotes) window.SUMMARAI_STATS.savedNotes = [];
    
    // Avoid duplicates
    const exists = window.SUMMARAI_STATS.savedNotes.some(n => n.title === d.title);
    if (!exists) {
        window.SUMMARAI_STATS.savedNotes.unshift({
            ...d,
            url: window._lastAnalysisUrl || '',
            date: new Date().toLocaleDateString('en-US')
        });
        window.saveStats();
    }

    // 2. ATTEMPT SUPABASE SYNC
    if (window.supabase && !window.SUPABASE_OFFLINE) {
        try {
            var userData = await window.supabase.auth.getUser();
            var user = userData.data.user;
            if (user) {
                await window.supabase.from('video_notes').insert({ 
                    user_id: user.id, 
                    title: d.title, 
                    summary: d.summary, 
                    content: JSON.stringify(d), 
                    url: window._lastAnalysisUrl||'' 
                });
                console.log("Synced to Supabase.");
            }
        } catch(e) { 
            console.warn("Supabase Sync Failed. Note stays local-only.", e);
        }
    }
    
    var card = document.getElementById('save-cta-card');
    if (card) {
        card.classList.add('shrinking');
        setTimeout(() => card.style.display = 'none', 600);
    }
    
    // Notification could be more subtle here if needed, but per-request we just shrink and vanish.
};

window.generateSeamlessDemoResponse = function(url) {
    return {
        title: "The TJR Deception: Analysis",
        expertise: "Expert", duration: "40:57", score: 92,
        summary: "Detailed exposé of financial influencers.",
        reasons: ["Timeline evidence", "Private chats", "Market analysis"],
        keyPoints: ["AI isn't just a tool.", "Prompting is literacy.", "Ethics are key."],
        prosCons: { pros: ["Clear", "Data-backed"], cons: ["Length"] },
        deepAnalysis: "Future of AI is closer than we think...",
        timeline: [{time:"0:00", event:"Intro"}],
        tools: ["TradingView", "Discord"],
        mindMap: ["AI", "Future"],
        glossary: [{term:"LLM", def:"Large Language Model"}],
        quotes: ["AI won't replace you, but a person using AI will."],
        lineData: { labels: ["0:00","1:00"], values: [5,9] },
        barData: { labels: ["Srozumitelnost","Tempo"], values: [90, 80] },
        transcript: "Full transcript placeholder..."
    };
};

// ============================================================
// AUTHENTICATION HANDLERS
// ============================================================

window.navigateToLogin = async function() {
    console.log("NAVIGATE TO LOGIN - CLEARING GUEST MODE & SESSION");
    localStorage.removeItem('summarai_guest_mode');
    try {
        if (window.supabase) await window.supabase.auth.signOut();
    } catch (e) {
        console.error("SignOut during navigation failed:", e.message);
    }
    window.location.href = 'auth.html';
};

window.handleGoogleLogin = async function() {
    if (!window.supabase || window.SUPABASE_OFFLINE) {
        alert('Google login requires an internet connection. Please try again.');
        return;
    }
    try {
        const { error } = await window.supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: window.location.origin + '/platform.html'
            }
        });
        if (error) throw error;
        // Supabase will redirect the browser to Google — no further action needed here
    } catch (err) {
        console.error('Google login error:', err.message);
        alert('Google login failed: ' + err.message);
    }
};

window.handleLogin = async function() {
    console.log("LOGIN ATTEMPTED");
    var email = document.getElementById('login-email').value?.trim();
    var password = document.getElementById('login-password').value;

    if (!email || !password) {
        alert("Please fill in all fields.");
        return;
    }

    // MOCK LOGIN for specific guest account
    if (email === "guest@summarai.com" && password === "guest123") {
        return window.handleGuestLogin();
    }

    try {
        const { data, error } = await window.supabase.auth.signInWithPassword({
            email: email,
            password: password,
        });

        if (error) throw error;

        console.log("LOGIN SUCCESS:", data);
        localStorage.removeItem('summarai_guest_mode');
        window.location.href = 'platform.html';
    } catch (err) {
        console.error("LOGIN ERROR:", err.message);
        
        // Pokud je Supabase blokován, nenutíme k dialogu, pokud uživatel jen klikl na Login
        const diag = await window.checkSupabaseConnection();
        if (diag.ok === false) {
             console.warn("Supabase is offline, auto-switching to Guest/Local Mode.");
             window.handleGuestLogin();
        } else {
             alert("Error during login: " + err.message);
        }
    }
};

window.handleSignup = async function() {
    console.log("SIGNUP ATTEMPTED");
    var name = document.getElementById('reg-name').value;
    var email = document.getElementById('reg-email').value;
    var password = document.getElementById('reg-password').value;

    if (!name || !email || !password) {
        alert("Please fill in all fields.");
        return;
    }

    try {
        const { data, error } = await window.supabase.auth.signUp({
            email: email,
            password: password,
            options: {
                data: { full_name: name }
            }
        });

        if (error) throw error;

        console.log("SIGNUP SUCCESS:", data);
        alert("Registration successful! You can now log in (or use Guest mode if you have issues).");
    } catch (err) {
        console.error("SIGNUP ERROR:", err.message);
        
        if (err.message.includes("Failed to fetch")) {
             const diag = await window.checkSupabaseConnection();
             let msg = "Network error: Registration failed.";
             if (!diag.ok) msg = diag.msg;

             if (confirm(`${msg}\n\nDo you want to enter as a GUEST?`)) {
                window.handleGuestLogin();
            }
        } else {
            alert("Error during registration: " + err.message);
        }
    }
};

window.handleGuestLogin = function() {
    console.log("ENTER GUEST MODE");
    localStorage.setItem('summarai_guest_mode', 'true');
    window.location.href = 'platform.html';
};

window.logout = async function() {
    console.log("LOGOUT ATTEMPTED");
    localStorage.removeItem('summarai_guest_mode');
    try {
        await window.supabase.auth.signOut();
    } catch (err) {
        console.error("LOGOUT ERROR (NETWORK):", err.message);
    }
    window.location.href = 'auth.html';
};

window.initSUMMARAI = async function() {
    const isAuthPage = window.location.pathname.includes('auth.html');
    const isPlatformPage = window.location.pathname.includes('platform.html');
    const isGuest = localStorage.getItem('summarai_guest_mode') === 'true';
    
    let session = null;
    try {
        const { data } = await window.supabase.auth.getSession().catch(() => ({ data: { session: null } }));
        session = data ? data.session : null;
    } catch (e) {
        window.SUPABASE_OFFLINE = true;
        console.warn("Supabase Session Check FAILED (Offline Mode)");
    }

    if (!session && !isGuest && isPlatformPage) {
        console.warn("UNAUTHENTICATED ACCESS - REDIRECT TO LOGIN");
        window.location.href = 'auth.html';
        return;
    }

    if ((session || isGuest) && isAuthPage) {
        console.log("AUTO-LOGIN ENABLED (Session or Guest)");
        window.location.href = 'platform.html';
        return;
    }

    // Only init platform logic if we are on the platform page
    if (document.getElementById('platform-sidebar')) {
        window.updateConnectionUI();
        await window.loadStats();
        window.checkDailyReset();
        window.switchLanguage(window.SUMMARAI_LANG);
        window.renderWheelSegments();
        window.loadSavedNotes();
        setTimeout(function() { window.drawXPRoadPath(); }, 600);
        
        var toggleBtn = document.getElementById('sidebar-toggle-btn');
        if (toggleBtn) toggleBtn.onclick = function() {
            document.getElementById('platform-sidebar').classList.toggle('collapsed');
            document.querySelector('.platform-main').classList.toggle('sidebar-collapsed');
        };
        
        var tutorSend = document.getElementById('tutor-send');
        if (tutorSend) tutorSend.onclick = window.handleTutorSend;
    }
};

document.addEventListener('DOMContentLoaded', window.initSUMMARAI);
