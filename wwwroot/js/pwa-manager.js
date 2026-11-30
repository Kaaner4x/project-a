/**
 * RhythmCode (Püskül) - PWA Lifecycle & Install Prompt Manager
 * Handles Service Worker registration, install button visibility, and offline status banner.
 */
(function () {
    class PwaManager {
        constructor() {
            this.deferredPrompt = null;
            this.installBtn = null;
            this.bannerEl = null;
        }

        init() {
            this._registerServiceWorker();
            this._setupInstallPrompt();
            this._setupConnectivityBanner();
        }

        _registerServiceWorker() {
            if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;

            window.addEventListener('load', () => {
                navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch((err) => {
                    console.warn('Service Worker kaydı başarısız:', err);
                });
            });
        }

        _setupInstallPrompt() {
            this.installBtn = document.getElementById('pwaInstallBtn');

            window.addEventListener('beforeinstallprompt', (event) => {
                event.preventDefault();
                this.deferredPrompt = event;
                if (this.installBtn) {
                    this.installBtn.classList.remove('d-none');
                }
            });

            if (this.installBtn) {
                this.installBtn.addEventListener('click', async () => {
                    if (!this.deferredPrompt) return;
                    this.deferredPrompt.prompt();
                    try {
                        await this.deferredPrompt.userChoice;
                    } catch (_) {
                        // Ignore dismissed prompt errors
                    }
                    this.deferredPrompt = null;
                    this.installBtn.classList.add('d-none');
                });
            }

            window.addEventListener('appinstalled', () => {
                this.deferredPrompt = null;
                if (this.installBtn) {
                    this.installBtn.classList.add('d-none');
                }
            });
        }

        _setupConnectivityBanner() {
            const updateStatus = () => {
                if (typeof navigator === 'undefined') return;
                const isOffline = navigator.onLine === false;

                if (isOffline) {
                    if (!this.bannerEl) {
                        this.bannerEl = document.createElement('div');
                        this.bannerEl.className = 'pwa-offline-banner';
                        this.bannerEl.setAttribute('role', 'status');
                        this.bannerEl.setAttribute('aria-live', 'polite');
                        this.bannerEl.textContent = 'Çevrimdışı moddasın — Kayıtlı görevler çalışmaya devam eder.';
                        document.body.appendChild(this.bannerEl);
                    }
                } else if (this.bannerEl && this.bannerEl.parentNode) {
                    this.bannerEl.parentNode.removeChild(this.bannerEl);
                    this.bannerEl = null;
                }
            };

            window.addEventListener('offline', updateStatus);
            window.addEventListener('online', updateStatus);
            updateStatus();
        }
    }

    const pwaManager = new PwaManager();
    window.PwaManager = pwaManager;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => pwaManager.init());
    } else {
        pwaManager.init();
    }
})();
