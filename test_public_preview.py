"""Contract test: public preview must stay a self-contained, honest static demo."""
import unittest
from pathlib import Path
from html.parser import HTMLParser


class Tags(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = []
        self.in_html = False
        self.canvases_outside = 0

    def handle_starttag(self, tag, attrs):
        if tag == "html":
            self.in_html = True
        if tag == "canvas" and not self.in_html:
            self.canvases_outside += 1
        self.tags.append((tag, dict(attrs)))

    def handle_endtag(self, tag):
        if tag == "html":
            self.in_html = False


class PublicPreviewTests(unittest.TestCase):
    def test_static_preview_has_no_server_upload_dependency(self):
        content = (Path(__file__).parent / "docs" / "index.html").read_text(encoding="utf-8")
        tags = Tags()
        tags.feed(content)
        canvases = [attrs for tag, attrs in tags.tags if tag == "canvas"]
        self.assertEqual(len(canvases), 1)
        self.assertEqual(tags.canvases_outside, 0)
        self.assertEqual(canvases[0].get("id"), "cloud")
        self.assertEqual(canvases[0].get("tabindex"), "0")
        self.assertTrue(canvases[0].get("aria-label"))
        self.assertTrue(any(tag == "noscript" for tag, _ in tags.tags))
        self.assertFalse(any(tag == "iframe" for tag, _ in tags.tags))
        self.assertFalse(any(tag == "form" for tag, _ in tags.tags))
        self.assertFalse(any(tag == "script" and attrs.get("src") for tag, attrs in tags.tags))
        self.assertFalse(any(tag == "link" and attrs.get("rel") == "stylesheet" and attrs.get("href", "").startswith("http") for tag, attrs in tags.tags))
        self.assertNotIn("fetch(", content)
        self.assertIn("SYNTHETIC DATA ONLY", content)
        self.assertIn("not AI segmentation", content)


if __name__ == "__main__":
    unittest.main()
