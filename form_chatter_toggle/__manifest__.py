# Copyright todoo.uz. License LGPL-3.
{
    'name': 'Hide Chatter | Collapse Chatter Toggle Button on Forms',
    'version': '20.0.1.1.0',
    'category': 'Extra Tools',
    'summary': 'Hide chatter: one button next to the view switcher folds the chatter away on any form and '
               'brings it back; a wider form view for long orders and invoices; collapse chatter, toggle chatter, '
               'full width form, the choice remembered per browser',
    'description': """
Fold the Chatter
================
The messages panel of a form takes a good part of a wide screen, and a
line-heavy order is read more comfortably without it. A button next to the
view switchers folds it away and brings it back — the same gesture the
bank reconciliation screen of Accounting already offers.

The choice is remembered per browser, so the panel stays folded until it
is asked back. The button shows up on every form that declares a chatter,
whichever app it belongs to; a record opened in a dialog keeps its own.
""",
    'author': 'todoo.uz',
    'website': 'https://todoo.uz',
    'support': 'info@todoo.uz',
    'license': 'LGPL-3',
    'images': ['static/description/banner.png'],
    'depends': ['web', 'mail'],
    'assets': {
        'web.assets_backend': [
            'form_chatter_toggle/static/src/**/*',
        ],
    },
    'installable': True,
    'application': False,
}
