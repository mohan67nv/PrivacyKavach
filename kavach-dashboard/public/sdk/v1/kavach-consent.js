/**
 * Kavach Consent Widget
 * https://github.com/privacykavach/kavach-consent-widget (placeholder repo)
 *
 * A drop-in <kavach-consent> web component that captures DPDP Act 2023
 * compliant consent on any website, backed by the Kavach Consent SDK API.
 * No build step, no framework dependency, no other script needed.
 *
 * Usage:
 *   <script src="https://wdfcnjhvfhabxewsnwvs.supabase.co/.../kavach-consent.js"></script>
 *   <kavach-consent
 *     data-api-key="pk_live_..."
 *     data-purpose-code="MARKETING"
 *   ></kavach-consent>
 *
 * Optional attributes:
 *   data-language   BCP-47-ish code matching consent_templates.language_code
 *                   (en, hi, kn, ta, te). Defaults to "en".
 *   data-api-base   Override the Consent SDK API base URL (for test/staging
 *                   environments). Defaults to the production Kavach project.
 *
 * Emits a "kavach-consent:complete" CustomEvent on the element itself when
 * the flow finishes, with detail: { status, consentRequestId, purposeCode }.
 * status is "active" (granted) or "denied".
 *
 * Versioning: this file is versioned independently of the backend API it
 * talks to. See docs/api/CONSENT_SDK_VERSIONING.md for the full policy --
 * short version: pin production embeds to /sdk/v1/kavach-consent.js (a
 * fixed, non-breaking major version) rather than the unversioned
 * /sdk/kavach-consent.js path, which always serves the latest release.
 */
(function () {
  'use strict';

  const SDK_VERSION = '1.0.0';
  const DEFAULT_API_BASE = 'https://wdfcnjhvfhabxewsnwvs.supabase.co/functions/v1';

  const STYLE = `
    :host { all: initial; }
    .kc-card {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      max-width: 420px;
      border: 1px solid #e2e2e7;
      border-radius: 12px;
      padding: 16px;
      background: #ffffff;
      color: #1a1a1f;
      box-sizing: border-box;
    }
    .kc-card * { box-sizing: border-box; }
    .kc-title { font-size: 14px; font-weight: 600; margin: 0 0 8px; }
    .kc-text { font-size: 12px; line-height: 1.5; color: #52525b; margin: 0 0 12px; }
    .kc-input {
      width: 100%; padding: 10px 12px; font-size: 14px;
      border: 1px solid #d4d4d8; border-radius: 8px; margin-bottom: 10px;
    }
    .kc-row { display: flex; gap: 8px; }
    .kc-btn {
      flex: 1; padding: 10px 12px; font-size: 13px; font-weight: 600;
      border-radius: 8px; border: none; cursor: pointer;
    }
    .kc-btn-primary { background: #4f46e5; color: #fff; }
    .kc-btn-primary:disabled { background: #c7c7d1; cursor: not-allowed; }
    .kc-btn-secondary { background: #f4f4f5; color: #3f3f46; }
    .kc-error { color: #dc2626; font-size: 12px; margin: 0 0 10px; }
    .kc-footer { font-size: 10px; color: #a1a1aa; margin-top: 12px; text-align: center; }
    .kc-footer a { color: #a1a1aa; }
  `;

  class KavachConsent extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._state = { step: 'phone', phone: '', error: '', consentRequestId: null, noticeText: '', businessName: '' };
    }

    connectedCallback() {
      this._apiKey = this.getAttribute('data-api-key') || '';
      this._purposeCode = this.getAttribute('data-purpose-code') || '';
      this._language = this.getAttribute('data-language') || 'en';
      this._apiBase = this.getAttribute('data-api-base') || DEFAULT_API_BASE;

      if (!this._apiKey || !this._purposeCode) {
        this._renderConfigError();
        return;
      }
      this._render();
    }

    async _call(path, body) {
      const res = await fetch(`${this._apiBase}/${path}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this._apiKey}`,
          'X-Kavach-SDK-Version': SDK_VERSION,
        },
        body: JSON.stringify(body || {}),
      });

      // Surface a Deprecation notice (RFC 8594 Sunset + a deprecation Link)
      // as a console warning the integrator will actually see, rather than
      // something only visible if they happen to inspect response headers.
      // No-op today -- nothing is deprecated yet -- but wired in so a
      // future deprecation doesn't need a widget release to announce itself.
      if (res.headers.get('deprecation')) {
        const sunset = res.headers.get('sunset');
        const link = res.headers.get('link');
        console.warn(
          `[kavach-consent] This SDK version (${SDK_VERSION}) is deprecated` +
          (sunset ? ` and will stop working after ${sunset}` : '') +
          '. See ' + (link || 'https://privacykavach.com/docs/sdk-versioning') + ' for the upgrade path.'
        );
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong. Please try again.');
      }
      return data;
    }

    async _submitPhone(phone) {
      this._state.error = '';
      if (!/^\d{10}$/.test(phone)) {
        this._state.error = 'Enter a valid 10-digit phone number.';
        this._render();
        return;
      }
      this._state.phone = phone;
      this._state.loading = true;
      this._render();
      try {
        const data = await this._call('sdk-create-consent-request', {
          purposeCode: this._purposeCode,
          dataPrincipalPhone: phone,
          languageCode: this._language,
        });
        this._state.consentRequestId = data.consentRequestId;
        this._state.noticeText = data.noticeText;
        this._state.businessName = data.businessName;
        this._state.step = 'notice';
      } catch (e) {
        this._state.error = e.message;
      }
      this._state.loading = false;
      this._render();
    }

    async _respond(decision) {
      this._state.error = '';
      this._state.loading = true;
      this._render();
      try {
        const data = await this._call('sdk-respond-consent', {
          consentRequestId: this._state.consentRequestId,
          decision,
        });
        this._state.step = 'done';
        this._state.finalStatus = data.status;
        this.dispatchEvent(new CustomEvent('kavach-consent:complete', {
          detail: { status: data.status, consentRequestId: this._state.consentRequestId, purposeCode: this._purposeCode },
          bubbles: true,
          composed: true,
        }));
      } catch (e) {
        this._state.error = e.message;
      }
      this._state.loading = false;
      this._render();
    }

    _renderConfigError() {
      this.shadowRoot.innerHTML = `<style>${STYLE}</style><div class="kc-card"><p class="kc-error">kavach-consent: data-api-key and data-purpose-code are required.</p></div>`;
    }

    _render() {
      const s = this._state;
      let body = '';

      if (s.step === 'phone') {
        body = `
          <p class="kc-title">Consent Required</p>
          <p class="kc-text">Enter your phone number to continue. We'll ask you to confirm consent under the DPDP Act 2023.</p>
          ${s.error ? `<p class="kc-error">${escapeHtml(s.error)}</p>` : ''}
          <input class="kc-input" type="tel" maxlength="10" placeholder="10-digit mobile number" id="kc-phone" value="${escapeHtml(s.phone)}" />
          <button class="kc-btn kc-btn-primary" id="kc-continue" style="width:100%" ${s.loading ? 'disabled' : ''}>
            ${s.loading ? 'Please wait...' : 'Continue'}
          </button>
        `;
      } else if (s.step === 'notice') {
        body = `
          <p class="kc-title">${s.businessName ? escapeHtml(s.businessName) + ' requests your consent' : 'Consent Required'}</p>
          <p class="kc-text">${escapeHtml(s.noticeText || '')}</p>
          ${s.error ? `<p class="kc-error">${escapeHtml(s.error)}</p>` : ''}
          <div class="kc-row">
            <button class="kc-btn kc-btn-secondary" id="kc-deny" ${s.loading ? 'disabled' : ''}>Decline</button>
            <button class="kc-btn kc-btn-primary" id="kc-grant" ${s.loading ? 'disabled' : ''}>I Consent</button>
          </div>
        `;
      } else if (s.step === 'done') {
        const granted = s.finalStatus === 'active';
        body = `
          <p class="kc-title">${granted ? 'Thank you' : 'Consent declined'}</p>
          <p class="kc-text">${granted ? 'Your consent has been recorded.' : 'Your decision has been recorded. No data will be processed for this purpose.'}</p>
        `;
      }

      this.shadowRoot.innerHTML = `
        <style>${STYLE}</style>
        <div class="kc-card">
          ${body}
          <p class="kc-footer">Secured by Kavach &middot; DPDP Act 2023</p>
        </div>
      `;

      const phoneInput = this.shadowRoot.getElementById('kc-phone');
      if (phoneInput) {
        phoneInput.addEventListener('input', (e) => {
          this._state.phone = e.target.value.replace(/\D/g, '').slice(0, 10);
          e.target.value = this._state.phone;
        });
        phoneInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') this._submitPhone(this._state.phone); });
      }
      const continueBtn = this.shadowRoot.getElementById('kc-continue');
      if (continueBtn) continueBtn.addEventListener('click', () => this._submitPhone(this._state.phone));

      const grantBtn = this.shadowRoot.getElementById('kc-grant');
      if (grantBtn) grantBtn.addEventListener('click', () => this._respond('grant'));
      const denyBtn = this.shadowRoot.getElementById('kc-deny');
      if (denyBtn) denyBtn.addEventListener('click', () => this._respond('deny'));
    }
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[c]);
  }

  if (!customElements.get('kavach-consent')) {
    customElements.define('kavach-consent', KavachConsent);
  }
})();
