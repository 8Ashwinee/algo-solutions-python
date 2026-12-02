import { escapeHtml } from "./languages.js";

const CHEVRON_ICON = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>`;
const CHECK_ICON = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>`;

export class MultiPicker {
    constructor(containerEl, config) {
        this.container = containerEl;
        this.label = config.label;
        this.searchable = Boolean(config.searchable);
        this.hasMatchMode = Boolean(config.hasMatchMode);
        this.options = [];
        this.selected = [];
        this.matchMode = "any";
        this.searchText = "";
        this.isOpen = false;
        this.onChange = config.onChange;
        this.onModeChange = config.onModeChange;

        this.bindGlobalClose();
    }

    bindGlobalClose() {
        document.addEventListener("click", (e) => {
            if (this.isOpen && !this.container.contains(e.target)) {
                this.close();
            }
        });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && this.isOpen) {
                this.close();
            }
        });
    }

    setOptions(options) {
        this.options = options;
        this.render();
    }

    setValue(selected, matchMode = "any") {
        this.selected = [...selected];
        this.matchMode = matchMode;
        this.render();
    }

    close() {
        this.isOpen = false;
        this.renderMenuState();
    }

    renderMenuState() {
        const trigger = this.container.querySelector(".picker-trigger");
        const menu = this.container.querySelector(".picker-menu");
        if (trigger) trigger.setAttribute("aria-expanded", this.isOpen ? "true" : "false");
        if (menu) menu.hidden = !this.isOpen;
    }

    render() {
        const count = this.selected.length;
        const triggerText = count > 0 ? `${this.label} (${count})` : this.label;

        const modeHtml = this.hasMatchMode
            ? `
                <div class="picker-mode-row">
                    <span>Match</span>
                    <div class="picker-mode-switch" role="group" aria-label="Topic match mode">
                        <button type="button" class="picker-mode-btn" data-mode="any" aria-pressed="${this.matchMode === "any" ? "true" : "false"}">Any</button>
                        <button type="button" class="picker-mode-btn" data-mode="all" aria-pressed="${this.matchMode === "all" ? "true" : "false"}">All</button>
                    </div>
                </div>
            `
            : "";

        const searchHtml = this.searchable
            ? `<input type="search" class="picker-search" placeholder="Filter ${escapeHtml(this.label.toLowerCase())}..." value="${escapeHtml(this.searchText)}" aria-label="Filter ${escapeHtml(this.label)}">`
            : "";

        this.container.innerHTML = `
            <div class="multi-picker">
                <button type="button" class="picker-trigger" aria-haspopup="listbox" aria-expanded="${this.isOpen ? "true" : "false"}">
                    <span class="${count > 0 ? "picker-label-active" : ""}">${escapeHtml(triggerText)}</span>
                    ${CHEVRON_ICON}
                </button>
                <div class="picker-menu" role="listbox" aria-multiselectable="true" aria-label="${escapeHtml(this.label)}" ${this.isOpen ? "" : "hidden"}>
                    ${searchHtml}
                    ${modeHtml}
                    <div class="picker-list">${this.renderOptionRows()}</div>
                    ${count > 0 ? `<button type="button" class="picker-clear" data-picker-clear>Clear ${escapeHtml(this.label.toLowerCase())}</button>` : ""}
                </div>
            </div>
        `;

        this.bindEvents();
    }

    renderOptionRows() {
        const q = this.searchText.trim().toLowerCase();
        const visible = q
            ? this.options.filter((o) => o.label.toLowerCase().includes(q))
            : this.options;

        if (!visible.length) {
            return `<div class="picker-empty">No matches</div>`;
        }

        return visible.map((opt) => {
            const isSelected = this.selected.includes(opt.value);
            const countHtml = opt.count !== undefined
                ? `<span class="lang-btn-count">${opt.count}</span>`
                : "";
            return `
                <button type="button" class="picker-option" role="option" aria-selected="${isSelected ? "true" : "false"}" data-value="${escapeHtml(opt.value)}">
                    <span class="picker-option-left">
                        <span class="picker-box">${isSelected ? CHECK_ICON : ""}</span>
                        <span>${escapeHtml(opt.label)}</span>
                    </span>
                    ${countHtml}
                </button>
            `;
        }).join("");
    }

    bindEvents() {
        this.container.querySelector(".picker-trigger")?.addEventListener("click", (e) => {
            e.stopPropagation();
            this.isOpen = !this.isOpen;
            this.renderMenuState();
            if (this.isOpen && this.searchable) {
                this.container.querySelector(".picker-search")?.focus();
            }
        });

        this.container.querySelector(".picker-search")?.addEventListener("input", (e) => {
            this.searchText = e.target.value;
            const listEl = this.container.querySelector(".picker-list");
            if (listEl) listEl.innerHTML = this.renderOptionRows();
            this.bindOptionClicks();
        });

        this.container.querySelectorAll("[data-mode]").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                this.matchMode = btn.getAttribute("data-mode") || "any";
                this.render();
                this.onModeChange?.(this.matchMode);
            });
        });

        this.container.querySelector("[data-picker-clear]")?.addEventListener("click", (e) => {
            e.stopPropagation();
            this.selected = [];
            this.searchText = "";
            this.render();
            this.onChange?.([]);
        });

        this.bindOptionClicks();
    }

    bindOptionClicks() {
        this.container.querySelectorAll(".picker-option").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                const val = btn.getAttribute("data-value") || "";
                if (this.selected.includes(val)) {
                    this.selected = this.selected.filter((item) => item !== val);
                } else {
                    this.selected = [...this.selected, val];
                }
                this.render();
                this.onChange?.([...this.selected]);
            });
        });
    }
}

