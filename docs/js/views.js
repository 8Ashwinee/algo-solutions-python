import { escapeHtml, getLanguageColor, getLanguageLabel, isSafeHttpUrl, repoFileUrl } from "./languages.js";

const PRIMARY_LANG_LIMIT = 4;
const CHECK_ICON = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
const EXT_ICON = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>`;
const CHEVRON_ICON = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>`;

export function problemPageHref(filePath) {
    return `problem.html?file=${encodeURIComponent(filePath)}`;
}

export function renderLanguageRail(store, railEl, activeLangs, multiOnly, multiCount, isMoreOpen) {
    const langCounts = store.getLanguageCounts();
    const primary = langCounts.slice(0, PRIMARY_LANG_LIMIT);
    const overflow = langCounts.slice(PRIMARY_LANG_LIMIT);
    const activeSet = new Set(activeLangs);
    const activeOverflow = overflow.filter((item) => activeSet.has(item.language));

    const visibleLangs = [...primary, ...activeOverflow];
    const menuLangs = overflow.filter((item) => !activeSet.has(item.language));

    const allBtn = `
        <button type="button" class="lang-btn" data-lang="" aria-pressed="${activeSet.size === 0 && !multiOnly ? "true" : "false"}">
            All <span class="lang-btn-count">${store.solutions.length}</span>
        </button>
    `;

    const langBtns = visibleLangs.map(({ language, count }) => `
        <button type="button" class="lang-btn" data-lang="${escapeHtml(language)}" aria-pressed="${activeSet.has(language) ? "true" : "false"}">
            <span class="legend-swatch" style="background:${getLanguageColor(language)}"></span>
            ${escapeHtml(getLanguageLabel(language))}
            <span class="lang-btn-count">${count}</span>
        </button>
    `).join("");

    let moreHtml = "";
    if (menuLangs.length > 0) {
        const itemsHtml = menuLangs.map(({ language, count }) => `
            <button type="button" class="lang-more-item" data-lang="${escapeHtml(language)}" aria-pressed="${activeSet.has(language) ? "true" : "false"}">
                <span class="legend-item">
                    <span class="legend-swatch" style="background:${getLanguageColor(language)}"></span>
                    ${escapeHtml(getLanguageLabel(language))}
                </span>
                <span class="lang-btn-count">${count}</span>
            </button>
        `).join("");

        moreHtml = `
            <div class="lang-more-wrap">
                <button type="button" class="lang-btn" id="langMoreToggle" aria-expanded="${isMoreOpen ? "true" : "false"}" aria-controls="langMoreMenu">
                    +${menuLangs.length} more ${CHEVRON_ICON}
                </button>
                <div class="lang-more-menu" id="langMoreMenu" ${isMoreOpen ? "" : "hidden"}>
                    ${itemsHtml}
                </div>
            </div>
        `;
    }

    const multiBtn = `
        <span class="rail-divider" aria-hidden="true"></span>
        <button type="button" class="lang-btn multi-toggle" id="multiLangToggle" aria-pressed="${multiOnly ? "true" : "false"}">
            Multi-language <span class="lang-btn-count">${multiCount}</span>
        </button>
    `;

    railEl.innerHTML = allBtn + langBtns + moreHtml + multiBtn;
}

export function renderDifficultyBadge(difficulty, difficultyLabel = "") {
    const tier = difficulty || "Unspecified";
    const cls = `diff-${tier.toLowerCase()}`;
    const showNative = difficultyLabel && difficultyLabel.toLowerCase() !== tier.toLowerCase();
    const text = showNative ? `${tier} (${difficultyLabel})` : tier;
    return `<span class="diff-badge ${escapeHtml(cls)}">${escapeHtml(text)}</span>`;
}

export function renderActiveFilters(barEl, state, flagLabels) {
    const tags = [];
    for (const lang of state.languages) {
        tags.push({ type: "lang", value: lang, label: getLanguageLabel(lang) });
    }
    for (const topic of state.topics) {
        tags.push({ type: "topic", value: topic, label: topic });
    }
    for (const platform of state.platforms) {
        tags.push({ type: "platform", value: platform, label: platform });
    }
    for (const diff of state.difficulties) {
        tags.push({ type: "difficulty", value: diff, label: diff });
    }
    for (const flag of state.flags) {
        tags.push({ type: "flag", value: flag, label: flagLabels[flag] || flag });
    }

    if (tags.length === 0) {
        barEl.hidden = true;
        barEl.innerHTML = "";
        return;
    }

    barEl.hidden = false;
    barEl.innerHTML = tags.map((tag) => `
        <button type="button" class="active-tag" data-remove-type="${escapeHtml(tag.type)}" data-remove-value="${escapeHtml(tag.value)}" aria-label="Remove ${escapeHtml(tag.label)} filter">
            <span>${escapeHtml(tag.label)}</span>
            <span aria-hidden="true">&times;</span>
        </button>
    `).join("");
}

export function renderProblemsView(problems, containerEl) {
    if (problems.length === 0) {
        containerEl.innerHTML = renderEmptyState();
        return;
    }

    const rows = problems.map((group) => {
        const defaultPath = group.solutions[0]?.path || "";
        const langChips = group.languages.map((lang) => {
            const items = group.byLang.get(lang) || [];
            const color = getLanguageColor(lang);
            const qty = items.length > 1 ? `<span class="lang-chip-qty">x${items.length}</span>` : "";
            const targetPath = items[0]?.path || defaultPath;
            return `
                <a class="lang-chip" href="${escapeHtml(problemPageHref(targetPath))}" aria-label="View ${escapeHtml(group.title)} in ${escapeHtml(getLanguageLabel(lang))}">
                    <span class="legend-swatch" style="background:${color}"></span>
                    ${escapeHtml(getLanguageLabel(lang))}
                    ${qty}
                </a>
            `;
        }).join("");

        const noteHtml = group.note
            ? `<p class="problem-note">${escapeHtml(group.note)}</p>`
            : "";

        let sourceHtml = "";
        if (isSafeHttpUrl(group.source)) {
            const label = group.platform && group.platform !== "Unspecified" ? group.platform : "Source";
            sourceHtml = `<a class="source-redirect" href="${escapeHtml(group.source)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)} ${EXT_ICON}</a>`;
        } else if (group.platform && group.platform !== "Unspecified") {
            sourceHtml = `<span class="source-redirect">${escapeHtml(group.platform)}</span>`;
        }

        let diffHtml = "";
        if (group.difficulty && group.difficulty !== "Unspecified") {
            diffHtml = renderDifficultyBadge(group.difficulty, group.difficultyLabel);
        }

        return `
            <article class="problem-row">
                <div class="problem-main">
                    <div class="problem-title-line">
                        <a class="problem-title-link" href="${escapeHtml(problemPageHref(defaultPath))}">${escapeHtml(group.title)}</a>
                        ${diffHtml}
                        ${sourceHtml}
                    </div>
                    ${noteHtml}
                </div>
                <div class="problem-langs" aria-label="Implemented languages">${langChips}</div>
            </article>
        `;
    }).join("");

    containerEl.innerHTML = `<div class="problems-list">${rows}</div>`;
}

export function renderFilesView(files, containerEl) {
    if (files.length === 0) {
        containerEl.innerHTML = renderEmptyState();
        return;
    }

    const rows = files.map((sol) => {
        const color = getLanguageColor(sol.language);
        const testHtml = sol.hasTest && sol.testPath
            ? `<a class="test-status" href="${escapeHtml(repoFileUrl(sol.testPath))}" target="_blank" rel="noopener noreferrer">${CHECK_ICON} Test</a>`
            : `<span class="test-status missing">None</span>`;
        const sourceLink = isSafeHttpUrl(sol.source)
            ? `<a href="${escapeHtml(sol.source)}" target="_blank" rel="noopener noreferrer">${escapeHtml(sol.platform)} ${EXT_ICON}</a>`
            : `<span class="source-redirect">${escapeHtml(sol.platform)}</span>`;

        return `
            <tr>
                <td>
                    <a class="problem-title-link" href="${escapeHtml(problemPageHref(sol.path))}">
                        ${escapeHtml(sol.problem)}
                    </a>
                </td>
                <td>
                    <span class="legend-item">
                        <span class="legend-swatch" style="background:${color}"></span>
                        ${escapeHtml(getLanguageLabel(sol.language))}
                    </span>
                </td>
                <td>${renderDifficultyBadge(sol.difficulty, sol.difficultyLabel)}</td>
                <td class="mono-cell">${escapeHtml(sol.filename)}</td>
                <td class="mono-cell">${sol.lines}</td>
                <td>${testHtml}</td>
                <td>${sourceLink}</td>
                <td><a href="${escapeHtml(repoFileUrl(sol.path))}" target="_blank" rel="noopener noreferrer">GitHub ${EXT_ICON}</a></td>
            </tr>
        `;
    }).join("");

    containerEl.innerHTML = `
        <div class="files-table-wrap">
            <table class="files-table">
                <thead>
                    <tr>
                        <th scope="col">Problem</th>
                        <th scope="col">Language</th>
                        <th scope="col">Difficulty</th>
                        <th scope="col">File</th>
                        <th scope="col">Lines</th>
                        <th scope="col">Tests</th>
                        <th scope="col">Source</th>
                        <th scope="col">Repo</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        </div>
    `;
}

export function renderPagination(barEl, currentPage, totalPages, startIdx, endIdx, totalItems) {
    if (totalPages <= 1) {
        barEl.hidden = true;
        barEl.innerHTML = "";
        return;
    }

    barEl.hidden = false;
    const pages = getPageNumbers(currentPage, totalPages);
    const btnsHtml = pages.map((entry) => {
        if (entry === "...") {
            return `<span class="page-ellipsis" aria-hidden="true">...</span>`;
        }
        const current = entry === currentPage ? `aria-current="page"` : "";
        return `<button type="button" class="page-btn" data-page="${entry}" ${current}>${entry}</button>`;
    }).join("");

    barEl.innerHTML = `
        <div class="pagination-info">${startIdx + 1}-${endIdx} of ${totalItems}</div>
        <div class="pagination-controls">
            <button type="button" class="page-btn" data-page="${currentPage - 1}" ${currentPage <= 1 ? "disabled" : ""}>Prev</button>
            ${btnsHtml}
            <button type="button" class="page-btn" data-page="${currentPage + 1}" ${currentPage >= totalPages ? "disabled" : ""}>Next</button>
        </div>
    `;
}

function getPageNumbers(current, total) {
    const pages = [];
    for (let p = 1; p <= total; p += 1) {
        if (p === 1 || p === total || Math.abs(p - current) <= 1) {
            pages.push(p);
        } else if (pages[pages.length - 1] !== "...") {
            pages.push("...");
        }
    }
    return pages;
}

function renderEmptyState() {
    return `
        <div class="empty-state">
            <h2>No matching solutions</h2>
            <p>Adjust your search or clear active filters.</p>
            <button type="button" class="reset-btn" data-reset-filters>Clear filters</button>
        </div>
    `;
}
