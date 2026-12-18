#!/usr/bin/env python3
"""Executable portability contract for the dmSDK inventory importer."""

from __future__ import annotations

import contextlib
import importlib.util
import io
from pathlib import Path
import tempfile
import unittest
from unittest import mock


REPOSITORY_ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location(
    "import_defold_sdk",
    REPOSITORY_ROOT / "scripts" / "import-defold-sdk.py",
)
assert SPEC and SPEC.loader
IMPORTER = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(IMPORTER)


class GeneratedPathPortabilityTests(unittest.TestCase):
    def test_failed_check_retains_actual_bytes_without_changing_generated_input(self) -> None:
        with tempfile.TemporaryDirectory() as temporary, mock.patch.object(IMPORTER, "ROOT", Path(temporary)):
            root = Path(temporary)
            output = root / "inventory.json"
            output.write_text('{"value":"old"}\n', encoding="utf-8")
            snapshots = root / "mismatches"
            actual = '{"value":"new"}\n'
            diagnostic = io.StringIO()
            with contextlib.redirect_stderr(diagnostic):
                stale = IMPORTER.check_generated_outputs([(output, actual)], snapshots)
            self.assertEqual(stale, [output.name])
            self.assertEqual(output.read_text(encoding="utf-8"), '{"value":"old"}\n')
            self.assertEqual((snapshots / output.name).read_bytes(), actual.encode("utf-8"))
            self.assertIn("actual SHA-256", diagnostic.getvalue())
            self.assertIn("first difference at character", diagnostic.getvalue())
            self.assertEqual(
                IMPORTER.check_generated_outputs([(output, output.read_text(encoding="utf-8"))], root / "fresh"),
                [],
            )
            self.assertFalse((root / "fresh").exists())

    def test_native_and_posix_windows_paths_have_identical_bytes(self) -> None:
        root = r"D:\a\deherm\deherm"
        native = r"D:\a\deherm\deherm\upstream\defold\engine\render.h:7"
        posix = "D:/a/deherm/deherm/upstream/defold/engine/render.h:7"

        expected = "upstream/defold/engine/render.h:7"
        self.assertEqual(IMPORTER.strip_checkout_path(native, root), expected)
        self.assertEqual(IMPORTER.strip_checkout_path(posix, root), expected)

    def test_windows_path_matching_is_case_insensitive(self) -> None:
        root = r"D:\a\deherm\deherm"
        value = r"d:\A\Deherm\DEHERM\build\dmsdk-parse\missing.h"
        self.assertEqual(
            IMPORTER.strip_checkout_path(value, root),
            "build/dmsdk-parse/missing.h",
        )

    def test_nested_inventory_values_are_normalized_before_json_encoding(self) -> None:
        root = r"D:\a\deherm\deherm"
        value = {
            "diagnostics": [
                r"In file included from D:\a\deherm\deherm\upstream\x.h:1"
            ],
            "type": r"struct (unnamed at D:\a\deherm\deherm\upstream\x.h:2:3)",
            "unrelated": r"a\b",
        }

        self.assertEqual(
            IMPORTER.normalize_generated_value(value, root),
            {
                "diagnostics": ["In file included from upstream/x.h:1"],
                "type": "struct (unnamed at upstream/x.h:2:3)",
                "unrelated": r"a\b",
            },
        )

    def test_leak_guard_recognizes_json_escaped_windows_paths(self) -> None:
        root = r"D:\a\deherm\deherm"
        serialized = r'{"type":"D:\\a\\deherm\\deherm\\upstream\\x.h"}'
        self.assertTrue(IMPORTER.contains_checkout_path(serialized, root))
        self.assertFalse(
            IMPORTER.contains_checkout_path('{"type":"upstream/x.h"}', root)
        )

    def test_only_revision_keyed_sdk_cache_paths_are_rewritten(self) -> None:
        self.assertEqual(
            IMPORTER.normalize_generated_value(
                r"upstream\extender\server\app\sdk\abc123\defoldsdk\include\vulkan.h"
            ),
            "upstream/defold-sdk/include/vulkan.h",
        )
        self.assertEqual(IMPORTER.normalize_generated_value(r"unrelated\value"), r"unrelated\value")

    def test_foreign_checkout_sysroot_diagnostics_are_canonical(self) -> None:
        linux = (
            "In file included from "
            "/home/runner/work/deherm/deherm/upstream/dmsdk-parse-sysroot/"
            "d09c62c18efcddff/wasi/include/stdio.h:54"
        )
        windows = (
            "In file included from "
            "D:\\a\\deherm\\deherm\\upstream\\dmsdk-parse-sysroot\\"
            "d09c62c18efcddff\\wasi\\include\\stdio.h:54"
        )
        expected = (
            "In file included from upstream/dmsdk-parse-sysroot/"
            "d09c62c18efcddff/wasi/include/stdio.h:54"
        )

        self.assertEqual(IMPORTER.normalize_generated_value(linux, "/tmp/staged-revision"), expected)
        self.assertEqual(IMPORTER.normalize_generated_value(windows, r"C:\staged-revision"), expected)


if __name__ == "__main__":
    unittest.main()
