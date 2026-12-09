import { browser } from "@web/core/browser/browser";
import { FormController } from "@web/views/form/form_controller";
import { patch } from "@web/core/utils/patch";
import { useEffect, useState, useSubEnv } from "@odoo/owl";

const STORAGE_KEY = "form_chatter_toggle.folded";

patch(FormController.prototype, {
    setup() {
        super.setup(...arguments);
        this.chatterToggle = useState({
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
        // a plain module (base/models/ir_asset.py:301-306).
        useSubEnv({
            chatterToggle: {
                state: this.chatterToggle,
                toggle: () => this.toggleChatterFold(),
            },
        });
        useEffect(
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
        // (mail/chatter/web/form_compiler.js:28); folding from there would
        // unfold the form underneath when the dialog closes.
        if (this.env.inDialog) {
            return false;
        }
        // Every form that declares a chatter gets the button. The chatter is
        // compiled from a <chatter> node of the arch
        // (mail/chatter/web/form_compiler.js:46-47) — the same test Knowledge
        // makes (knowledge/web/form_controller_patch.js:99). One nested in a
        // field's sub-form belongs to that record, not to this one: the same
        // exclusion the footer lookup makes
        // (web/views/form/form_controller.js:243). `archInfo` is already set
        // by `super.setup()` (form_controller.js:168).
        const xmlDoc = this.archInfo?.xmlDoc;
        return Boolean(xmlDoc?.querySelector("chatter:not(field chatter)"));
    },

    _hasToggleButton() {
        // `rootRef` — formaning tashqi divi, boshqaruv paneli ham uning
        // ichida (web/views/form/form_controller.xml:5-7, :264).
        return Boolean(this.rootRef?.el?.querySelector(".o_form_chatter_toggle"));
    },

    // Not `toggleChatter`: Knowledge gives that name to a method of its own
    // form controller (knowledge/js/knowledge_controller.js:288), which would
    // shadow ours on the article form.
    toggleChatterFold() {
        this.chatterToggle.folded = !this.chatterToggle.folded;
        browser.localStorage.setItem(
            STORAGE_KEY, this.chatterToggle.folded ? "1" : "0");
    },
});
