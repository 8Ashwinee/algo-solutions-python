const DEFAULT_OWNER = "Huerte";
const DEFAULT_REPO = "algo-solutions";

export function getRepoSlug() {
    if (typeof window !== "undefined" && window.location?.hostname) {
        const hostMatch = /^([^.]+)\.github\.io$/i.exec(window.location.hostname);
        if (hostMatch) {
            const owner = hostMatch[1];
            const pathSeg = window.location.pathname.split("/").filter(Boolean)[0];
            if (owner && pathSeg) {
                const resolvedOwner = owner.toLowerCase() === DEFAULT_OWNER.toLowerCase()
                    ? DEFAULT_OWNER
                    : owner;
                return `${resolvedOwner}/${pathSeg}`;
            }
        }
    }
    return `${DEFAULT_OWNER}/${DEFAULT_REPO}`;
}

export const REPO_SLUG = getRepoSlug();
export const REPO_WEB_BASE = `https://github.com/${REPO_SLUG}/blob/main`;
export const REPO_RAW_BASE = `https://raw.githubusercontent.com/${REPO_SLUG}/main`;
export const REPO_ROOT_URL = `https://github.com/${REPO_SLUG}`;

export const LANGUAGE_META = {
    python: { label: "Python", color: "#3D8EF5" },
    java: { label: "Java", color: "#E76F51" },
    cpp: { label: "C++", color: "#659AD2" },
    javascript: { label: "JavaScript", color: "#FFB300" },
    typescript: { label: "TypeScript", color: "#3178C6" },
    c: { label: "C", color: "#8B9BB4" },
    go: { label: "Go", color: "#00ADD8" },
    php: { label: "PHP", color: "#8892BF" },
    haskell: { label: "Haskell", color: "#9C8AE8" },
    csharp: { label: "C#", color: "#68A063" },
    fsharp: { label: "F#", color: "#378BBA" },
    rust: { label: "Rust", color: "#D97757" },
    kotlin: { label: "Kotlin", color: "#A97BFF" },
    swift: { label: "Swift", color: "#F05138" },
    ruby: { label: "Ruby", color: "#CC342D" },
    dart: { label: "Dart", color: "#0175C2" },
    perl: { label: "Perl", color: "#5C76B8" },
    bash: { label: "Bash", color: "#89E051" },
    sh: { label: "Shell", color: "#89E051" },
    sql: { label: "SQL", color: "#E38C00" },
    ocaml: { label: "OCaml", color: "#EC6813" },
    matlab: { label: "MATLAB", color: "#E16737" },
    powershell: { label: "PowerShell", color: "#5391FE" },
    gdscript: { label: "GDScript", color: "#478CBF" },
};

export function getLanguageLabel(lang) {
    const key = String(lang || "").toLowerCase();
    if (LANGUAGE_META[key]?.label) {
        return LANGUAGE_META[key].label;
    }
    return key
        .split(/[-_]+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
}

export function getLanguageColor(lang) {
    const key = String(lang || "").toLowerCase();
    if (LANGUAGE_META[key]?.color) {
        return LANGUAGE_META[key].color;
    }
    // Deterministic high-contrast HSL color for any new language folder
    let hash = 2166136261;
    for (let i = 0; i < key.length; i += 1) {
        hash ^= key.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    const hue = Math.abs(hash) % 360;
    return `hsl(${hue}, 68%, 62%)`;
}

export function isSafeHttpUrl(value) {
    if (!value || typeof value !== "string") return false;
    try {
        const parsed = new URL(value);
        return (parsed.protocol === "https:" || parsed.protocol === "http:") && Boolean(parsed.hostname);
    } catch {
        return false;
    }
}

export function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
    })[ch]);
}

export function repoFileUrl(relPath) {
    const encoded = String(relPath || "").split("/").map(encodeURIComponent).join("/");
    return `${REPO_WEB_BASE}/${encoded}`;
}
