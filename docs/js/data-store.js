import { REPO_RAW_BASE } from "./languages.js";

function normalizeTitleSlug(title) {
    return String(title || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
}

export class SolutionStore {
    constructor() {
        this.solutions = [];
        this.problems = [];
        this.problemById = new Map();
        this.codeCache = null;
        this.codePromise = null;
    }

    async loadIndex() {
        const res = await fetch("data.json");
        if (!res.ok) {
            throw new Error(`Failed to load solution index (${res.status})`);
        }
        const raw = await res.json();
        if (!Array.isArray(raw)) {
            throw new Error("Invalid solution index format");
        }

        this.solutions = raw.map((item) => ({
            ...item,
            topics: Array.isArray(item.topics) && item.topics.length ? item.topics : ["General"],
            platform: item.platform || "Unspecified",
            difficulty: item.difficulty || "Unspecified",
            difficultyLabel: item.difficultyLabel || "",
            note: item.note || "",
            lines: Number(item.lines) || 0,
            hasTest: Boolean(item.hasTest),
            testPath: item.testPath || "",
        }));

        this.problems = this.buildProblemGroups(this.solutions);
        this.problemById = new Map(this.problems.map((g) => [g.id, g]));
    }

    buildProblemGroups(solutions) {
        // First group by problemKey, then merge exact-title matches across different platforms
        const keyMap = new Map();
        const titleToKey = new Map();

        for (const sol of solutions) {
            const titleSlug = normalizeTitleSlug(sol.problem);
            let groupKey = sol.problemKey || `title:${titleSlug}`;

            if (!keyMap.has(groupKey) && titleSlug && titleToKey.has(titleSlug)) {
                groupKey = titleToKey.get(titleSlug);
            }

            if (!keyMap.has(groupKey)) {
                keyMap.set(groupKey, {
                    id: groupKey,
                    title: sol.problem,
                    source: sol.source,
                    platform: sol.platform,
                    platforms: new Set(),
                    difficulty: "Unspecified",
                    difficultyLabel: "",
                    difficulties: new Set(),
                    topics: new Set(),
                    languages: new Set(),
                    solutions: [],
                    note: "",
                });
            }

            if (titleSlug && !titleToKey.has(titleSlug)) {
                titleToKey.set(titleSlug, groupKey);
            }

            const group = keyMap.get(groupKey);
            group.solutions.push(sol);
            group.languages.add(sol.language);
            if (sol.platform) group.platforms.add(sol.platform);
            if (sol.difficulty) group.difficulties.add(sol.difficulty);
            if (group.difficulty === "Unspecified" && sol.difficulty && sol.difficulty !== "Unspecified") {
                group.difficulty = sol.difficulty;
                group.difficultyLabel = sol.difficultyLabel || sol.difficulty;
            }
            for (const topic of sol.topics) {
                if (topic !== "General") group.topics.add(topic);
            }
            if (!group.source && sol.source) {
                group.source = sol.source;
                group.platform = sol.platform;
            }
            if (!group.note && sol.note) {
                group.note = sol.note;
            }
            // Prefer cleaner canonical title (shorter without parenthetical suffixes when equal)
            if (sol.language !== "python" && sol.problem.length < group.title.length) {
                group.title = sol.problem;
            }
        }

        return Array.from(keyMap.values()).map((g) => {
            const topics = g.topics.size ? Array.from(g.topics) : ["General"];
            const languages = Array.from(g.languages).sort();
            const byLang = new Map();
            for (const sol of g.solutions) {
                if (!byLang.has(sol.language)) byLang.set(sol.language, []);
                byLang.get(sol.language).push(sol);
            }
            return {
                id: g.id,
                title: g.title,
                source: g.source,
                platform: g.platform,
                platforms: Array.from(g.platforms),
                difficulty: g.difficulty,
                difficultyLabel: g.difficultyLabel,
                difficulties: Array.from(g.difficulties),
                topics,
                languages,
                languageCount: languages.length,
                solutions: g.solutions,
                byLang,
                note: g.note,
                testedCount: g.solutions.filter((s) => s.hasTest).length,
            };
        });
    }

    async loadCodeBundle() {
        if (this.codeCache) return this.codeCache;
        if (!this.codePromise) {
            this.codePromise = fetch("code.json")
                .then((res) => (res.ok ? res.json() : {}))
                .catch(() => ({}))
                .then((data) => {
                    this.codeCache = data && typeof data === "object" ? data : {};
                    return this.codeCache;
                });
        }
        return this.codePromise;
    }

    async getCode(relPath) {
        const bundle = await this.loadCodeBundle();
        if (Object.hasOwn(bundle, relPath)) {
            return bundle[relPath];
        }
        const encoded = relPath.split("/").map(encodeURIComponent).join("/");
        const res = await fetch(`${REPO_RAW_BASE}/${encoded}`);
        if (!res.ok) {
            throw new Error(`Unable to fetch source for ${relPath}`);
        }
        const text = await res.text();
        bundle[relPath] = text;
        return text;
    }

    getLanguageCounts() {
        const counts = new Map();
        for (const sol of this.solutions) {
            counts.set(sol.language, (counts.get(sol.language) || 0) + 1);
        }
        return Array.from(counts.entries())
            .map(([language, count]) => ({ language, count }))
            .sort((a, b) => b.count - a.count || a.language.localeCompare(b.language));
    }

    getTopicCounts() {
        const counts = new Map();
        for (const sol of this.solutions) {
            for (const topic of sol.topics) {
                counts.set(topic, (counts.get(topic) || 0) + 1);
            }
        }
        return Array.from(counts.entries())
            .map(([topic, count]) => ({ topic, count }))
            .sort((a, b) => b.count - a.count || a.topic.localeCompare(b.topic));
    }

    getPlatformCounts() {
        const counts = new Map();
        for (const sol of this.solutions) {
            counts.set(sol.platform, (counts.get(sol.platform) || 0) + 1);
        }
        return Array.from(counts.entries())
            .map(([platform, count]) => ({ platform, count }))
            .sort((a, b) => b.count - a.count || a.platform.localeCompare(b.platform));
    }

    getDifficultyCounts() {
        const order = ["Easy", "Medium", "Hard", "Unspecified"];
        const counts = new Map(order.map((tier) => [tier, 0]));
        for (const sol of this.solutions) {
            const tier = counts.has(sol.difficulty) ? sol.difficulty : "Unspecified";
            counts.set(tier, (counts.get(tier) || 0) + 1);
        }
        return order
            .map((difficulty) => ({ difficulty, count: counts.get(difficulty) || 0 }))
            .filter((entry) => entry.count > 0);
    }

    matchesTopics(itemTopics, selectedTopics, mode) {
        if (!selectedTopics.length) return true;
        if (mode === "all") {
            return selectedTopics.every((t) => itemTopics.includes(t));
        }
        return selectedTopics.some((t) => itemTopics.includes(t));
    }

    filterProblems(filters) {
        const q = filters.query.trim().toLowerCase();
        const langs = filters.languages || [];
        const topics = filters.topics || [];
        const platforms = filters.platforms || [];
        const difficulties = filters.difficulties || [];
        const flags = new Set(filters.flags || []);
        if (filters.multiOnly) flags.add("multi");

        const filtered = this.problems.filter((group) => {
            if (flags.has("multi") && group.languageCount < 2) return false;
            if (flags.has("tested") && group.testedCount === 0) return false;
            if (flags.has("noted") && !group.note) return false;
            if (flags.has("sourced") && !group.source) return false;

            if (langs.length && !langs.some((l) => group.languages.includes(l))) return false;
            if (!this.matchesTopics(group.topics, topics, filters.topicMode)) return false;
            if (platforms.length && !platforms.some((p) => group.platforms.includes(p))) return false;
            if (difficulties.length && !difficulties.some((d) => group.difficulties.includes(d))) return false;

            if (q) {
                const hay = [
                    group.title,
                    group.platform,
                    group.difficulty,
                    group.difficultyLabel,
                    group.note,
                    ...group.topics,
                    ...group.solutions.map((s) => `${s.filename} ${s.language} ${s.note} ${s.difficulty}`),
                ].join(" ").toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });

        const sort = filters.sort;
        const avgLines = (group) => group.solutions.reduce((s, x) => s + x.lines, 0) / (group.solutions.length || 1);
        filtered.sort((a, b) => {
            if (sort === "alpha") return a.title.localeCompare(b.title);
            if (sort === "solutions") return b.solutions.length - a.solutions.length || b.languageCount - a.languageCount || a.title.localeCompare(b.title);
            if (sort === "lines-asc") return avgLines(a) - avgLines(b) || a.title.localeCompare(b.title);
            if (sort === "lines-desc") return avgLines(b) - avgLines(a) || a.title.localeCompare(b.title);
            return b.languageCount - a.languageCount || b.solutions.length - a.solutions.length || a.title.localeCompare(b.title);
        });
        return filtered;
    }

    filterFiles(filters) {
        const q = filters.query.trim().toLowerCase();
        const langs = filters.languages || [];
        const topics = filters.topics || [];
        const platforms = filters.platforms || [];
        const difficulties = filters.difficulties || [];
        const flags = new Set(filters.flags || []);
        if (filters.multiOnly) flags.add("multi");

        const groupMap = new Map();
        for (const g of this.problems) {
            for (const s of g.solutions) {
                groupMap.set(s.path, g);
            }
        }

        const filtered = this.solutions.filter((sol) => {
            const g = groupMap.get(sol.path);
            if (flags.has("multi") && (!g || g.languageCount < 2)) return false;
            if (flags.has("tested") && !sol.hasTest) return false;
            if (flags.has("noted") && !sol.note) return false;
            if (flags.has("sourced") && !sol.source) return false;

            if (langs.length && !langs.includes(sol.language)) return false;
            if (!this.matchesTopics(sol.topics, topics, filters.topicMode)) return false;
            if (platforms.length && !platforms.includes(sol.platform)) return false;
            if (difficulties.length && !difficulties.includes(sol.difficulty)) return false;

            if (q) {
                const hay = [sol.problem, sol.filename, sol.language, sol.platform, sol.difficulty, sol.difficultyLabel, sol.note, ...sol.topics]
                    .join(" ")
                    .toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });

        const sort = filters.sort;
        filtered.sort((a, b) => {
            if (sort === "lines-desc") return b.lines - a.lines || a.problem.localeCompare(b.problem);
            if (sort === "lines-asc") return a.lines - b.lines || a.problem.localeCompare(b.problem);
            if (sort === "alpha") return a.problem.localeCompare(b.problem);
            const ga = groupMap.get(a.path);
            const gb = groupMap.get(b.path);
            if (sort === "solutions") {
                return (gb?.solutions.length || 0) - (ga?.solutions.length || 0) || a.problem.localeCompare(b.problem);
            }
            return (gb?.languageCount || 0) - (ga?.languageCount || 0) || a.problem.localeCompare(b.problem);
        });
        return filtered;
    }

    findProblemForSolution(sol) {
        for (const group of this.problems) {
            if (group.solutions.some((s) => s.path === sol.path)) {
                return group;
            }
        }
        return null;
    }
}
