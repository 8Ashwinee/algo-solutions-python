import { SolutionStore } from "./data-store.js";
import { renderHighlightedCode } from "./highlighter.js";
import {
    escapeHtml,
    getLanguageColor,
    getLanguageLabel,
    isSafeHttpUrl,
    REPO_ROOT_URL,
    repoFileUrl,
} from "./languages.js";
import { renderDifficultyBadge } from "./views.js";

const COPY_ICON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`;
const SPLIT_ICON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"></rect><line x1="12" y1="3" x2="12" y2="21"></line></svg>`;
const EXT_ICON = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>`;
const BACK_ICON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>`;
const CHEVRON_ICON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>`;

const store = new SolutionStore();
let currentProblem = null;
let leftPath = "";
let rightPath = "";
let isComparing = false;
let isChoiceOpen = false;

document.addEventListener("DOMContentLoaded", async () => {
    updateRepoLinks();
    const pageEl = document.getElementById("problemPage");

    document.addEventListener("click", (e) => {
        if (isChoiceOpen && !e.target.closest("#implChoiceWrap")) {
            isChoiceOpen = false;
            syncChoiceMenu();
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && isChoiceOpen) {
            isChoiceOpen = false;
            syncChoiceMenu();
        }
    });

    try {
        await store.loadIndex();
        const params = new URLSearchParams(window.location.search);
        const requestedFile = params.get("file") || params.get("open") || "";
        const sol = store.solutions.find((s) => s.path === requestedFile) || store.solutions[0];
        const group = sol ? store.findProblemForSolution(sol) : store.problems[0];

        if (!group) {
            pageEl.innerHTML = `<div class="page-note">Problem not found. <a href="./">Return to index</a>.</div>`;
            return;
        }

        currentProblem = group;
        leftPath = (sol && group.solutions.some((s) => s.path === sol.path)) ? sol.path : group.solutions[0].path;
        const diffLang = group.solutions.find((s) => s.language !== (sol?.language || ""));
        const diffImpl = group.solutions.find((s) => s.path !== leftPath);
        rightPath = (diffLang || diffImpl || group.solutions[0]).path;

        document.title = `${group.title} | algo-solutions`;
        await renderPage();
    } catch (error) {
        console.error(error);
        pageEl.innerHTML = `<div class="page-note">Unable to load solution data. <a href="./">Return to index</a>.</div>`;
    }
});

function updateRepoLinks() {
    document.querySelectorAll("[data-repo-path]").forEach((el) => {
        const sub = el.getAttribute("data-repo-path") || "";
        el.setAttribute("href", sub ? `${REPO_ROOT_URL}/${sub}` : REPO_ROOT_URL);
    });
}

function syncChoiceMenu() {
    const trigger = document.getElementById("implChoiceTrigger");
    const menu = document.getElementById("implChoiceMenu");
    if (trigger) trigger.setAttribute("aria-expanded", isChoiceOpen ? "true" : "false");
    if (menu) menu.hidden = !isChoiceOpen;
}

async function renderPage() {
    const pageEl = document.getElementById("problemPage");
    const problem = currentProblem;
    const solutions = problem.solutions;
    const canCompare = solutions.length >= 2;
    pageEl.classList.toggle("is-comparing", isComparing && canCompare);

    const activeLeft = solutions.find((s) => s.path === leftPath) || solutions[0];
    const activeRight = solutions.find((s) => s.path === rightPath) || solutions[0];

    const activeSource = isSafeHttpUrl(activeLeft.source) ? activeLeft.source : problem.source;
    const activePlatform = activeLeft.platform !== "Unspecified" ? activeLeft.platform : problem.platform;
    const sourceCtaHtml = isSafeHttpUrl(activeSource)
        ? `<a class="source-cta" href="${escapeHtml(activeSource)}" target="_blank" rel="noopener noreferrer">Open on ${escapeHtml(activePlatform !== "Unspecified" ? activePlatform : "source")} ${EXT_ICON}</a>`
        : "";

    const compareBtnHtml = canCompare
        ? `<button type="button" class="icon-btn" data-toggle-compare aria-pressed="${isComparing ? "true" : "false"}">${SPLIT_ICON} Compare side by side</button>`
        : "";

    const activeNote = activeLeft.note || problem.note;
    const noteHtml = activeNote ? `<div class="page-note">${escapeHtml(activeNote)}</div>` : "";

    const choiceHtml = !isComparing
        ? renderChoicePicker(solutions, activeLeft)
        : "";

    const panes = isComparing && canCompare
        ? [{ slot: "left", sol: activeLeft }, { slot: "right", sol: activeRight }]
        : [{ slot: "left", sol: activeLeft }];

    const activeDifficulty = activeLeft.difficulty !== "Unspecified" ? activeLeft.difficulty : problem.difficulty;
    const activeDifficultyLabel = activeLeft.difficulty !== "Unspecified"
        ? activeLeft.difficultyLabel
        : problem.difficultyLabel;
    const difficultyMetaHtml = activeDifficulty && activeDifficulty !== "Unspecified"
        ? `<span>${renderDifficultyBadge(activeDifficulty, activeDifficultyLabel)}</span>`
        : "";

    pageEl.innerHTML = `
        <div class="problem-page-nav">
            <a class="back-link" href="./" id="backToIndexLink">${BACK_ICON} Back to problems</a>
        </div>
        <div class="page-header">
            <div>
                <h1 class="page-title" id="inspectorTitle">${escapeHtml(problem.title)}</h1>
                <div class="page-meta">
                    ${difficultyMetaHtml}
                    <span>${solutions.length} ${solutions.length === 1 ? "implementation" : "implementations"}</span>
                    <span>${problem.languageCount} ${problem.languageCount === 1 ? "language" : "languages"}</span>
                    <span>${escapeHtml(problem.topics.join(", "))}</span>
                </div>
            </div>
            <div class="page-actions">
                ${sourceCtaHtml}
                ${compareBtnHtml}
            </div>
        </div>
        ${noteHtml}
        ${choiceHtml ? `<div class="impl-bar">${choiceHtml}</div>` : ""}
        <div class="page-body">
            ${panes.map(({ slot, sol }) => renderPaneSkeleton(slot, sol, solutions, canCompare && isComparing)).join("")}
        </div>
    `;

    bindPageEvents();
    await Promise.all(panes.map(({ slot, sol }) => populateCode(slot, sol)));
}

function renderChoicePicker(solutions, active) {
    const color = getLanguageColor(active.language);
    const optionsHtml = solutions.map((sol) => `
        <button type="button" class="choice-option" role="option" aria-selected="${sol.path === active.path ? "true" : "false"}" data-select-impl="${escapeHtml(sol.path)}">
            <span class="legend-item">
                <span class="legend-swatch" style="background:${getLanguageColor(sol.language)}"></span>
                <span>${escapeHtml(getLanguageLabel(sol.language))}</span>
                <span class="choice-file">${escapeHtml(sol.filename)}</span>
            </span>
            <span class="choice-option-meta">${sol.lines} lines</span>
        </button>
    `).join("");

    return `
        <div class="choice-wrap" id="implChoiceWrap">
            <button type="button" class="choice-trigger" id="implChoiceTrigger" aria-haspopup="listbox" aria-expanded="${isChoiceOpen ? "true" : "false"}">
                <span class="choice-trigger-main">
                    <span class="legend-swatch" style="background:${color}"></span>
                    <span>${escapeHtml(getLanguageLabel(active.language))}</span>
                    <span class="choice-file">${escapeHtml(active.filename)}</span>
                </span>
                ${CHEVRON_ICON}
            </button>
            <div class="choice-menu" id="implChoiceMenu" role="listbox" aria-label="Choose implementation" ${isChoiceOpen ? "" : "hidden"}>
                ${optionsHtml}
            </div>
        </div>
    `;
}

function renderPaneSkeleton(slot, sol, allSolutions, showPicker) {
    const selectorHtml = showPicker
        ? `
            <select class="pane-select" data-pane-select="${slot}" aria-label="Select ${slot} implementation">
                ${allSolutions.map((opt) => {
                    const selected = opt.path === sol.path ? "selected" : "";
                    return `<option value="${escapeHtml(opt.path)}" ${selected}>${escapeHtml(getLanguageLabel(opt.language))} (${escapeHtml(opt.filename)})</option>`;
                }).join("")}
            </select>
        `
        : `<span class="legend-item"><span class="legend-swatch" style="background:${getLanguageColor(sol.language)}"></span><strong>${escapeHtml(getLanguageLabel(sol.language))}</strong> <span class="impl-tab-file">${escapeHtml(sol.filename)}</span></span>`;

    const testLinkHtml = sol.hasTest && sol.testPath
        ? `<a href="${escapeHtml(repoFileUrl(sol.testPath))}" target="_blank" rel="noopener noreferrer">Test file</a>`
        : "";

    return `
        <section class="code-pane" data-pane="${slot}">
            <div class="code-pane-bar">
                <div class="code-pane-left">${selectorHtml}</div>
                <div class="code-pane-links">
                    <span class="mono-cell">${sol.lines} lines</span>
                    ${testLinkHtml}
                    <a href="${escapeHtml(repoFileUrl(sol.path))}" target="_blank" rel="noopener noreferrer">GitHub</a>
                    <button type="button" class="icon-btn" data-copy-path="${escapeHtml(sol.path)}">${COPY_ICON} Copy</button>
                </div>
            </div>
            <div class="code-scroll" data-code-slot="${slot}">
                <div class="page-note">Loading source...</div>
            </div>
        </section>
    `;
}

async function populateCode(slot, sol) {
    const target = document.querySelector(`[data-code-slot="${slot}"]`);
    if (!target) return;
    try {
        const code = await store.getCode(sol.path);
        target.innerHTML = renderHighlightedCode(code, sol.language);
    } catch (err) {
        target.innerHTML = `<div class="page-note">${escapeHtml(err.message)}. <a href="${escapeHtml(repoFileUrl(sol.path))}" target="_blank" rel="noopener noreferrer">Open on GitHub</a>.</div>`;
    }
}

function bindPageEvents() {
    document.getElementById("implChoiceTrigger")?.addEventListener("click", (e) => {
        e.stopPropagation();
        isChoiceOpen = !isChoiceOpen;
        syncChoiceMenu();
    });

    document.querySelectorAll("[data-select-impl]").forEach((btn) => {
        btn.addEventListener("click", () => {
            leftPath = btn.getAttribute("data-select-impl") || "";
            isChoiceOpen = false;
            const url = new URL(window.location.href);
            url.searchParams.set("file", leftPath);
            window.history.replaceState(null, "", url.toString());
            renderPage();
        });
    });

    document.querySelector("[data-toggle-compare]")?.addEventListener("click", () => {
        isComparing = !isComparing;
        isChoiceOpen = false;
        renderPage();
    });

    document.querySelectorAll("[data-pane-select]").forEach((sel) => {
        sel.addEventListener("change", () => {
            const slot = sel.getAttribute("data-pane-select");
            if (slot === "left") {
                leftPath = sel.value;
            } else {
                rightPath = sel.value;
            }
            renderPage();
        });
    });

    document.querySelectorAll("[data-copy-path]").forEach((btn) => {
        btn.addEventListener("click", async () => {
            const path = btn.getAttribute("data-copy-path") || "";
            try {
                const code = await store.getCode(path);
                await navigator.clipboard.writeText(code);
                const original = btn.innerHTML;
                btn.textContent = "Copied";
                setTimeout(() => {
                    btn.innerHTML = original;
                }, 1600);
            } catch {
                btn.textContent = "Copy failed";
            }
        });
    });
}

