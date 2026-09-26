import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, isExternalTarget } from "./app";

test("absolute URL to another host is an open redirect", () => {
  assert.deepEqual(analyze("https://app.example.com/login?next=https://evil.test").tags, ["open-redirect:next"]);
});

test("same-host and relative targets are only noted", () => {
  assert.deepEqual(analyze("https://app.example.com/login?next=https://app.example.com/home").tags, ["redirect:next"]);
  assert.deepEqual(analyze("https://app.example.com/profile?redirect=/dashboard").tags, ["redirect:redirect"]);
});

test("protocol-relative, backslash and script targets are external", () => {
  for (const v of ["//evil.test", "/\\evil.test", "\\\\evil.test", "javascript:alert(1)"]) {
    assert.equal(isExternalTarget(v, "app.example.com"), true, v);
  }
});

test("keys are case-insensitive", () => {
  assert.deepEqual(analyze("https://a.test/?ReturnUrl=//evil.test&DEBUG=1").tags, ["open-redirect:ReturnUrl", "debug:DEBUG"]);
});

test("admin path and invalid URLs", () => {
  assert.deepEqual(analyze("https://a.test/admin/users").tags, ["admin-path"]);
  assert.deepEqual(analyze("https://a.test/administrator").tags, []);
  assert.deepEqual(analyze("not a url").tags, ["invalid-url"]);
});
