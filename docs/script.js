import { SolutionStore } from "./js/data-store.js";
import { bindIndexEvents } from "./js/index-events.js";
import { REPO_ROOT_URL } from "./js/languages.js";
import { MultiPicker } from "./js/multi-picker.js";
import { readStateFromUrl, writeStateToUrl } from "./js/url-state.js";
import {
    renderActiveFilters,
    renderFilesView,
    renderLanguageRail,
    renderPagination,
    renderProblemsView,
} from "./js/views.js";

const PAGE_SIZE = 25;
const FLAG_OPTIONS = [
    { value: "multi", label: "Multi-language (2+)" },
    { value: "tested", label: "Has verified test" },
    { value: "noted", label: "Has author note" },
    { value: "sourced", label: "Has source link" },
];
const FLAG_LABELS = Object.fromEntries(FLAG_OPTIONS.map((f) => [f.value, f.label]));

const store = new SolutionStore();
let state = readStateFromUrl();
let isMoreLangsOpen = false;
let topicPicker = null;
let platformPicker = null;
let difficultyPicker = null;
let extraPicker = null;

document.addEventListener("DOMContentLoaded", async () => {
    initPickers();
    bindIndexEvents({
        state,
        searchInput: document.getElementById("searchInput"),
        onRender: renderAll,
        onRenderRail: renderRailOnly,
        onSyncPickers: applyStateToControls,
        onReset: resetFilters,
        onWriteUrl: (push = false) => writeStateToUrl(state, { push }),
        getMoreOpen: () => isMoreLangsOpen,
        setMoreOpen: (next) => { isMoreLangsOpen = next; },
    });

    const resultsEl = document.getElementById("resultsContainer");
    try {
        await store.loadIndex();
        updateStaticCopy();
        updateRepoLinks();
        populatePickerOptions();
        applyStateToControls();
        renderAll();
        window.addEventListener("popstate", handlePopState);
    } catch (error) {
        console.error(error);
        resultsEl.innerHTML = `
            <div class="empty-state">
                <h2>Unable to load solution index</h2>
                <p>Refresh the page or check that data.json is served alongside index.html.</p>
            </div>
        `;
    }
});

function initPickers() {
    topicPicker = new MultiPicker(document.getElementById("topicPicker"), {
        label: "Topics",
        searchable: true,
        hasMatchMode: true,
        onChange: (topics) => {
            state.topics = topics;
            state.page = 1;
            renderAll();
            writeStateToUrl(state);
        },
        onModeChange: (mode) => {
            state.topicMode = mode;
            state.page = 1;
            renderAll();
            writeStateToUrl(state);
        },
    });

    platformPicker = new MultiPicker(document.getElementById("platformPicker"), {
        label: "Platforms",
        onChange: (platforms) => {
            state.platforms = platforms;
            state.page = 1;
            renderAll();
            writeStateToUrl(state);
        },
    });

    difficultyPicker = new MultiPicker(document.getElementById("difficultyPicker"), {
        label: "Difficulty",
        onChange: (difficulties) => {
            state.difficulties = difficulties;
            state.page = 1;
            renderAll();
            writeStateToUrl(state);
        },
    });

    extraPicker = new MultiPicker(document.getElementById("extraPicker"), {
        label: "Filters",
        onChange: (flags) => {
            state.flags = flags;
            state.page = 1;
            renderAll();
            writeStateToUrl(state);
        },
    });
}

function handlePopState() {
    const next = readStateFromUrl();
    Object.assign(state, next);
    isMoreLangsOpen = false;
    applyStateToControls();
    renderAll();
}

function updateRepoLinks() {
    document.querySelectorAll("[data-repo-path]").forEach((el) => {
        const sub = el.getAttribute("data-repo-path") || "";
        el.setAttribute("href", sub ? `${REPO_ROOT_URL}/${sub}` : REPO_ROOT_URL);
    });
}

function updateStaticCopy() {
    const langCount = store.getLanguageCounts().length;
    const totalFiles = store.solutions.length;
    document.getElementById("mastheadHeading").textContent =
        `One problem, ${langCount} languages.`;
    document.getElementById("mastheadLead").textContent =
        `${totalFiles} algorithm solutions with source links, notes, and tests so you can read and compare implementations side by side.`;
}

function populatePickerOptions() {
    topicPicker.setOptions(
        store.getTopicCounts().map(({ topic, count }) => ({ value: topic, label: topic, count }))
    );
    platformPicker.setOptions(
        store.getPlatformCounts().map(({ platform, count }) => ({ value: platform, label: platform, count }))
    );
    difficultyPicker.setOptions(
        store.getDifficultyCounts().map(({ difficulty, count }) => ({ value: difficulty, label: difficulty, count }))
    );
    extraPicker.setOptions(FLAG_OPTIONS);
}

function applyStateToControls() {
    document.getElementById("searchInput").value = state.query;
    topicPicker.setValue(state.topics, state.topicMode);
    platformPicker.setValue(state.platforms);
    difficultyPicker.setValue(state.difficulties);
    extraPicker.setValue(state.flags);
    document.getElementById("viewProblemsBtn").setAttribute("aria-pressed", state.view === "problems" ? "true" : "false");
    document.getElementById("viewFilesBtn").setAttribute("aria-pressed", state.view === "files" ? "true" : "false");
}

function resetFilters() {
    state.query = "";
    state.languages = [];
    state.topics = [];
    state.topicMode = "any";
    state.platforms = [];
    state.difficulties = [];
    state.flags = [];
    state.page = 1;
    isMoreLangsOpen = false;
    applyStateToControls();
    renderAll();
    writeStateToUrl(state);
}

function renderRailOnly() {
    const multiCount = store.problems.filter((g) => g.languageCount >= 2).length;
    renderLanguageRail(
        store,
        document.getElementById("langRail"),
        state.languages,
        state.flags.includes("multi"),
        multiCount,
        isMoreLangsOpen
    );
}

function renderAll() {
    renderRailOnly();
    renderActiveFilters(document.getElementById("activeFiltersBar"), state, FLAG_LABELS);

    const hasActiveFilter = Boolean(
        state.query || state.languages.length || state.topics.length || state.platforms.length || state.difficulties.length || state.flags.length
    );
    document.getElementById("resetFiltersBtn").hidden = !hasActiveFilter;

    const resultsEl = document.getElementById("resultsContainer");
    const countEl = document.getElementById("resultsSummary");
    const paginationEl = document.getElementById("paginationBar");

    const allItems = state.view === "problems"
        ? store.filterProblems(state)
        : store.filterFiles(state);

    const totalItems = allItems.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
    if (state.page > totalPages) state.page = totalPages;

    const startIdx = (state.page - 1) * PAGE_SIZE;
    const endIdx = Math.min(startIdx + PAGE_SIZE, totalItems);
    const pageItems = allItems.slice(startIdx, endIdx);

    const unit = state.view === "problems"
        ? (totalItems === 1 ? "problem" : "problems")
        : (totalItems === 1 ? "file" : "files");
    countEl.innerHTML = `<strong>${totalItems}</strong> ${unit}`;

    if (state.view === "problems") {
        renderProblemsView(pageItems, resultsEl);
    } else {
        renderFilesView(pageItems, resultsEl);
    }

    renderPagination(paginationEl, state.page, totalPages, startIdx, endIdx, totalItems);
}
