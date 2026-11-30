/**
 * RhythmCode - Progress & Local State Manager (SOLID / SRP)
 * Persists completed tasks, chapter celebrations, and configurable unlock mode in localStorage.
 */
class ProgressManager {
    static STORAGE_KEY = 'puskul_progress_v1';
    static LEGACY_SESSION_KEY = 'puskul_session_progress';
    static UNLOCK_ALL_KEY = 'puskul_unlock_all';
    static SCHEMA_VERSION = 1;

    static _readRawStorage() {
        try {
            if (typeof localStorage !== 'undefined') {
                const localRaw = localStorage.getItem(ProgressManager.STORAGE_KEY);
                if (localRaw) return localRaw;
            }
            if (typeof sessionStorage !== 'undefined') {
                const legacyRaw = sessionStorage.getItem(ProgressManager.LEGACY_SESSION_KEY);
                if (legacyRaw) {
                    if (typeof localStorage !== 'undefined') {
                        localStorage.setItem(ProgressManager.STORAGE_KEY, legacyRaw);
                    }
                    return legacyRaw;
                }
            }
        } catch {
            return null;
        }
        return null;
    }

    static _writeProgress(progress) {
        const payload = {
            schemaVersion: ProgressManager.SCHEMA_VERSION,
            completed: progress.completed,
            celebrated: progress.celebrated
        };
        try {
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem(ProgressManager.STORAGE_KEY, JSON.stringify(payload));
            }
        } catch (err) {
            console.warn('LocalStorage write error:', err);
        }
    }

    /**
     * Get the current progress state
     * @returns {{ schemaVersion: number, completed: number[], celebrated: number[] }}
     */
    static getProgress() {
        try {
            const raw = ProgressManager._readRawStorage();
            if (!raw) {
                return { schemaVersion: ProgressManager.SCHEMA_VERSION, completed: [], celebrated: [] };
            }
            const data = JSON.parse(raw);
            if (!data || typeof data !== 'object') {
                return { schemaVersion: ProgressManager.SCHEMA_VERSION, completed: [], celebrated: [] };
            }
            const completed = Array.isArray(data.completed)
                ? data.completed.filter(n => Number.isInteger(n) && n > 0)
                : [];
            const celebrated = Array.isArray(data.celebrated)
                ? data.celebrated.filter(n => Number.isInteger(n) && n > 0)
                : [];
            return { schemaVersion: ProgressManager.SCHEMA_VERSION, completed, celebrated };
        } catch {
            return { schemaVersion: ProgressManager.SCHEMA_VERSION, completed: [], celebrated: [] };
        }
    }

    /**
     * Mark a task as completed
     * @param {number} taskId
     */
    static completeTask(taskId) {
        const id = parseInt(taskId, 10);
        if (isNaN(id) || id < 1) return;
        const progress = ProgressManager.getProgress();
        if (!progress.completed.includes(id)) {
            progress.completed.push(id);
            ProgressManager._writeProgress(progress);
        }
    }

    /**
     * Check if a task is marked completed
     * @param {number} taskId
     * @returns {boolean}
     */
    static isTaskCompleted(taskId) {
        const progress = ProgressManager.getProgress();
        return progress.completed.includes(taskId);
    }

    /**
     * Teacher / developer free-navigation toggle
     * @returns {boolean}
     */
    static isUnlockAllEnabled() {
        try {
            return typeof localStorage !== 'undefined' && localStorage.getItem(ProgressManager.UNLOCK_ALL_KEY) === 'true';
        } catch {
            return false;
        }
    }

    /**
     * Enable or disable free-navigation unlock mode
     * @param {boolean} enabled
     */
    static setUnlockAll(enabled) {
        try {
            if (typeof localStorage !== 'undefined') {
                if (enabled) {
                    localStorage.setItem(ProgressManager.UNLOCK_ALL_KEY, 'true');
                } else {
                    localStorage.removeItem(ProgressManager.UNLOCK_ALL_KEY);
                }
            }
        } catch {
            // ignore storage restrictions
        }
    }

    /**
     * Check if a task is unlocked sequentially (or via teacher/dev unlock-all flag)
     * @param {number} taskId
     * @returns {boolean}
     */
    static isTaskUnlocked(taskId) {
        const id = parseInt(taskId, 10);
        if (isNaN(id) || id < 1) return false;
        if (ProgressManager.isUnlockAllEnabled()) return true;
        if (id === 1) return true;
        return ProgressManager.isTaskCompleted(id) || ProgressManager.isTaskCompleted(id - 1);
    }

    /**
     * Finds the currently active task for a given chapter or entire adventure
     * @param {number} [chapterId] (0, 1 or 2)
     * @returns {number} taskId
     */
    static getActiveTaskForChapter(chapterId) {
        let startId = 1;
        let endId = 22;

        if (chapterId === 1) {
            startId = 1;
            endId = 10;
        } else if (chapterId === 2) {
            startId = 11;
            endId = 22;
        }

        for (let id = startId; id <= endId; id++) {
            if (!ProgressManager.isTaskCompleted(id)) {
                return id;
            }
        }
        return endId;
    }

    /**
     * Check if all tasks in a chapter are completed
     * @param {number} chapterId (1 or 2)
     * @returns {boolean}
     */
    static isChapterCompleted(chapterId) {
        const startId = chapterId === 2 ? 11 : 1;
        const endId = chapterId === 2 ? 22 : 10;
        for (let id = startId; id <= endId; id++) {
            if (!ProgressManager.isTaskCompleted(id)) {
                return false;
            }
        }
        return true;
    }

    /**
     * Check if a chapter celebration has already been shown
     * @param {number} chapterId
     * @returns {boolean}
     */
    static hasCelebratedChapter(chapterId) {
        const progress = ProgressManager.getProgress();
        return Array.isArray(progress.celebrated) && progress.celebrated.includes(chapterId);
    }

    /**
     * Mark a chapter celebration as shown
     * @param {number} chapterId
     */
    static markChapterCelebrated(chapterId) {
        const progress = ProgressManager.getProgress();
        if (!Array.isArray(progress.celebrated)) {
            progress.celebrated = [];
        }
        if (!progress.celebrated.includes(chapterId)) {
            progress.celebrated.push(chapterId);
            ProgressManager._writeProgress(progress);
        }
    }

    /**
     * Reset progress (useful for clearing shared school computers)
     */
    static resetProgress() {
        try {
            if (typeof localStorage !== 'undefined') {
                localStorage.removeItem(ProgressManager.STORAGE_KEY);
            }
            if (typeof sessionStorage !== 'undefined') {
                sessionStorage.removeItem(ProgressManager.LEGACY_SESSION_KEY);
            }
        } catch {
            // ignore
        }
    }
}

if (typeof window !== 'undefined') {
    window.ProgressManager = ProgressManager;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ProgressManager };
}
