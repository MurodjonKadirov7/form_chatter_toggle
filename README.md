# Hide Chatter

A free Odoo 18 module: one button next to the pager folds the chatter away
on any form and brings it back.

![Hide Chatter](form_chatter_toggle/static/description/banner.png)

The messages panel of a form takes a good part of a wide screen, and a long
order is read more comfortably without it. The **Chatter** button folds it away;
the form sheet takes the freed width. The choice is remembered in the browser
for all forms, so the panel stays folded until it is asked back.

- Every form that declares a chatter gets the button, in any app.
- A record opened in a dialog keeps its own layout.
- From the tablet width up; on a phone the chatter stays visible.
- Front-end only: no new model, field or setting.

- Odoo 18 Community and Enterprise; depends on `web` and `mail`.
- Translations: English, Russian, Uzbek (Odoo 18 has no Uzbek language until you add it).

## Installation

Download the module from Odoo Apps, copy the `form_chatter_toggle` folder into a
directory on your `addons_path`, restart Odoo, update the Apps list and install
**Hide Chatter**.

## Usage

Open any form with a chatter and click the **Chatter** button next to the pager.

## License

LGPL-3. See [LICENSE](LICENSE).

## Author

[todoo.uz](https://todoo.uz)
