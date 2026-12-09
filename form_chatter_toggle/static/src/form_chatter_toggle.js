import { browser } from "@web/core/browser/browser";
import { FormController } from "@web/views/form/form_controller";
import { patch } from "@web/core/utils/patch";
import { proxy } from "@odoo/owl";
import { useLayoutEffect, useSubEnv } from "@web/owl2/utils";

const STORAGE_KEY = "form_chatter_toggle.folded";

patch(FormController.prototype, {
    setup() {
        super.setup(...arguments);
        // 20 (Owl 3): useState -> proxy (account_accountant bank_reconciliation_service.js:18)
        this.chatterToggle = proxy({
            folded: browser.localStorage.getItem(STORAGE_KEY) === "1",
            available: this._canFoldChatter(),
        });
        // The button is rendered by the control panel, not by the form
        // template. That detour is what makes it appear on the forms that
        // carry a template of their own — project task and project
        // (project.ProjectTaskFormView, project.ProjectFormView) — where an
        // extension of `web.FormView` never lands: a primary copy only picks
        // up the extensions registered before it
        // (web/core/templates.js:76-79), and applications are bundled before
        // a plain module (base/models/ir_asset.py:293).
        useSubEnv({
            chatterToggle: {
                state: this.chatterToggle,
                toggle: () => this.toggleChatterFold(),
            },
        });
        // 20: Owl 2 dagi useEffect(fn, deps) -> useLayoutEffect (web/owl2/utils.js:14)
        useLayoutEffect(
            (folded, available) => {
                // Bir nechta ekran boshqaruv panelining o'z nusxasini
                // ishlatadi (documents, project_todo) — u yerda tugma
                // chiqmaydi, shuning uchun chatter ham yashirilmaydi:
                // aks holda uni qaytaradigan hech narsa qolmasdi.
                if (!available || !this._hasToggleButton()) {
                    return;
                }
                document.body.classList.toggle("o_chatter_folded", folded);
                return () => document.body.classList.remove("o_chatter_folded");
            },
            () => [this.chatterToggle.folded, this.chatterToggle.available]
        );
    },

    _canFoldChatter() {
        // A record opened in a dialog carries no chatter of its own
        // (mail/chatter/web/form_compiler.js:27); folding from there would
        // unfold the form underneath when the dialog closes.
        if (this.env.inDialog) {
            return false;
        }
        // Every form that declares a chatter gets the button. The chatter is
        // compiled from a <chatter> node of the arch
        // (mail/chatter/web/form_compiler.js:45) — the same test Knowledge
        // makes (knowledge/web/form_controller_patch.js:105). One nested in a
        // field's sub-form belongs to that record, not to this one: the same
        // exclusion the footer lookup makes
        // (web/views/form/form_controller.js:251). `archInfo` is already set
        // by `super.setup()` (form_controller.js:176).
        const xmlDoc = this.archInfo?.xmlDoc;
        return Boolean(xmlDoc?.querySelector("chatter:not(field chatter)"));
    },

    _hasToggleButton() {
        // `rootRef` — formaning tashqi divi, boshqaruv paneli ham uning
        // ichida (web/views/form/form_controller.xml:5-7, :42).
        // 20: rootRef = signal.ref(), elementni chaqirib olinadi (form_controller.js:322)
        return Boolean(this.rootRef?.()?.querySelector(".o_form_chatter_toggle"));
    },

    // Not `toggleChatter`: Knowledge 19 gives that name to a method of its own
    // form controller, which would shadow ours on the article form.
    toggleChatterFold() {
        this.chatterToggle.folded = !this.chatterToggle.folded;
        browser.localStorage.setItem(
            STORAGE_KEY, this.chatterToggle.folded ? "1" : "0");
    },
});
