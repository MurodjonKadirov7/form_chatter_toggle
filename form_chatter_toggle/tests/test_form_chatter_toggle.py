import os
import re

from lxml import etree
from odoo.tests import TransactionCase, tagged
from odoo.tools.misc import file_path

MODULE = "form_chatter_toggle"
JS = f"{MODULE}/static/src/form_chatter_toggle.js"
XML = f"{MODULE}/static/src/form_chatter_toggle.xml"
SCSS = f"{MODULE}/static/src/form_chatter_toggle.scss"


@tagged("post_install", "-at_install")
class TestFormChatterToggle(TransactionCase):
    """The behaviour itself is a browser matter (the button folds the chatter);
    these tests catch what breaks it silently from one Odoo version to the next:
    a missing bundle entry, a template anchor or an import that no longer exists,
    and forms that no longer declare their chatter with a <chatter> node."""

    def _read(self, path):
        with open(file_path(path), encoding="utf-8") as f:
            return f.read()

    def test_files_in_backend_bundle(self):
        paths = [
            path
            for path, *_rest in self.env["ir.asset"]._get_asset_paths(
                "web.assets_backend", {}
            )
        ]
        for asset in (JS, XML, SCSS):
            self.assertTrue(
                any(path.endswith(asset) for path in paths),
                f"{asset} is not in web.assets_backend",
            )

    def test_template_anchors_exist(self):
        parents = {}
        web_src = file_path("web/static/src")
        for root, _dirs, files in os.walk(web_src):
            for name in files:
                if name.endswith(".xml"):
                    for tmpl in (
                        etree.parse(os.path.join(root, name)).getroot().iter("t")
                    ):
                        if tmpl.get("t-name"):
                            parents[tmpl.get("t-name")] = tmpl
        ours = etree.fromstring(self._read(XML).encode())
        checked = 0
        for ext in ours.iter("t"):
            parent_name = ext.get("t-inherit")
            if not parent_name:
                continue
            self.assertIn(
                parent_name, parents, f"parent template {parent_name} not found in web"
            )
            for xpath in ext.iter("xpath"):
                found = parents[parent_name].xpath(xpath.get("expr"))
                self.assertEqual(
                    len(found),
                    1,
                    f"{parent_name}: {xpath.get('expr')} matches {len(found)} nodes",
                )
                checked += 1
        self.assertTrue(checked)

    def test_js_imports_exist(self):
        owl = self._read("web/static/lib/owl/owl.js")
        for names, source in re.findall(
            r'import\s*\{([^}]*)\}\s*from\s*"([^"]+)"', self._read(JS)
        ):
            names = [n.strip().split(" as ")[0] for n in names.split(",") if n.strip()]
            if source == "@odoo/owl":
                for name in names:
                    # Owl 2: exports.useState = ...; Owl 3 (esbuild): proxy: () => proxy
                    self.assertTrue(
                        re.search(
                            rf"exports\.{name}\s*=|\b{name}: \(\) => {name}\b", owl
                        ),
                        f"@odoo/owl has no export {name}",
                    )
                continue
            self.assertTrue(source.startswith("@web/"), source)
            code = self._read(f"web/static/src/{source[len('@web/') :]}.js")
            for name in names:
                self.assertTrue(
                    re.search(
                        rf"export\s+(const|let|function|class|async function)\s+{name}\b"
                        rf"|export\s*\{{[^}}]*\b{name}\b",
                        code,
                    ),
                    f"{source} has no export {name}",
                )

    def test_partner_form_declares_a_chatter(self):
        # The button shows on forms whose arch has a <chatter> node outside any
        # x2many sub-view: the same test the JavaScript makes on the arch.
        arch = self.env["res.partner"].get_views([(False, "form")])["views"]["form"][
            "arch"
        ]
        self.assertTrue(etree.fromstring(arch).xpath("//chatter[not(ancestor::field)]"))
