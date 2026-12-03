function parseList(raw) {
    if (!raw) return [];
    return raw.split(",").map((s) => s.trim()).filter(Boolean);
}

export function readStateFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const parsedPage = Number.parseInt(params.get("page") || "1", 10);

    const languages = parseList(params.get("langs") || params.get("lang"));
    const topics = parseList(params.get("topics") || params.get("topic"));
    const platforms = parseList(params.get("platforms") || params.get("platform"));
    const difficulties = parseList(params.get("difficulties") || params.get("difficulty"));
    const flags = parseList(params.get("has"));
    if (params.get("multi") === "1" && !flags.includes("multi")) {
        flags.push("multi");
    }

    return {
        query: params.get("q") || "",
        languages,
        topics,
        topicMode: params.get("topicMode") === "all" ? "all" : "any",
        platforms,
        difficulties,
        flags,
        view: params.get("view") === "files" ? "files" : "problems",
        sort: params.get("sort") || "multi",
        page: Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1,
    };
}

export function writeStateToUrl(state, { push = false } = {}) {
    const params = new URLSearchParams();
    if (state.query) params.set("q", state.query);
    if (state.languages.length) params.set("langs", state.languages.join(","));
    if (state.topics.length) params.set("topics", state.topics.join(","));
    if (state.topicMode === "all" && state.topics.length > 1) params.set("topicMode", "all");
    if (state.platforms.length) params.set("platforms", state.platforms.join(","));
    if (state.difficulties.length) params.set("difficulties", state.difficulties.join(","));
    if (state.flags.length) params.set("has", state.flags.join(","));
    if (state.view !== "problems") params.set("view", state.view);
    if (state.sort !== "multi") params.set("sort", state.sort);
    if (state.page > 1) params.set("page", String(state.page));

    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    if (push) {
        window.history.pushState(null, "", nextUrl);
    } else {
        window.history.replaceState(null, "", nextUrl);
    }
}
