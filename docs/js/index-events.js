export function bindIndexEvents({
    state,
    searchInput,
    onRender,
    onRenderRail,
    onSyncPickers,
    onReset,
    onWriteUrl,
    getMoreOpen,
    setMoreOpen,
}) {
    searchInput.addEventListener("input", () => {
        state.query = searchInput.value;
        state.page = 1;
        onRender();
        onWriteUrl();
    });

    document.getElementById("viewProblemsBtn").addEventListener("click", () => {
        state.view = "problems";
        state.page = 1;
        onSyncPickers();
        onRender();
        onWriteUrl();
    });

    document.getElementById("viewFilesBtn").addEventListener("click", () => {
        state.view = "files";
        state.page = 1;
        onSyncPickers();
        onRender();
        onWriteUrl();
    });

    document.getElementById("resetFiltersBtn").addEventListener("click", onReset);

    document.getElementById("langRail").addEventListener("click", (e) => {
        const moreToggle = e.target.closest("#langMoreToggle");
        if (moreToggle) {
            e.stopPropagation();
            setMoreOpen(!getMoreOpen());
            onRenderRail();
            return;
        }

        const multiBtn = e.target.closest("#multiLangToggle");
        if (multiBtn) {
            toggleArrayItem(state.flags, "multi");
            onSyncPickers();
            state.page = 1;
            setMoreOpen(false);
            onRender();
            onWriteUrl();
            return;
        }

        const langBtn = e.target.closest("[data-lang]");
        if (langBtn) {
            const lang = langBtn.getAttribute("data-lang") || "";
            if (!lang) {
                state.languages = [];
                state.flags = state.flags.filter((f) => f !== "multi");
                onSyncPickers();
            } else {
                toggleArrayItem(state.languages, lang);
            }
            state.page = 1;
            setMoreOpen(false);
            onRender();
            onWriteUrl();
        }
    });

    document.getElementById("activeFiltersBar").addEventListener("click", (e) => {
        const btn = e.target.closest("[data-remove-type]");
        if (!btn) return;
        const type = btn.getAttribute("data-remove-type");
        const val = btn.getAttribute("data-remove-value") || "";
        if (type === "lang") state.languages = state.languages.filter((x) => x !== val);
        if (type === "topic") state.topics = state.topics.filter((x) => x !== val);
        if (type === "platform") state.platforms = state.platforms.filter((x) => x !== val);
        if (type === "difficulty") state.difficulties = state.difficulties.filter((x) => x !== val);
        if (type === "flag") state.flags = state.flags.filter((x) => x !== val);
        state.page = 1;
        onSyncPickers();
        onRender();
        onWriteUrl();
    });

    document.getElementById("resultsContainer").addEventListener("click", (e) => {
        if (e.target.closest("[data-reset-filters]")) {
            onReset();
        }
    });

    document.getElementById("paginationBar").addEventListener("click", (e) => {
        const btn = e.target.closest("[data-page]");
        if (!btn || btn.disabled) return;
        const nextPage = Number.parseInt(btn.getAttribute("data-page") || "1", 10);
        if (!Number.isFinite(nextPage) || nextPage < 1) return;
        state.page = nextPage;
        onRender();
        onWriteUrl(true);
        document.getElementById("workbench").scrollIntoView({ behavior: "smooth" });
    });

    document.getElementById("navIndexLink")?.addEventListener("click", (e) => {
        e.preventDefault();
        onReset();
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    document.getElementById("navCompareLink")?.addEventListener("click", (e) => {
        e.preventDefault();
        if (!state.flags.includes("multi")) state.flags.push("multi");
        state.languages = [];
        state.view = "problems";
        state.page = 1;
        onSyncPickers();
        onRender();
        onWriteUrl();
        document.getElementById("workbench").scrollIntoView({ behavior: "smooth" });
    });

    document.addEventListener("click", (e) => {
        if (getMoreOpen() && !e.target.closest(".lang-more-wrap")) {
            setMoreOpen(false);
            onRenderRail();
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && getMoreOpen()) {
            setMoreOpen(false);
            onRenderRail();
            return;
        }
        const tag = e.target?.tagName;
        if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
            e.preventDefault();
            searchInput.focus();
            searchInput.select();
        }
    });
}

function toggleArrayItem(arr, val) {
    const idx = arr.indexOf(val);
    if (idx === -1) arr.push(val);
    else arr.splice(idx, 1);
}

