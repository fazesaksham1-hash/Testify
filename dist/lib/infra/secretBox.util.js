"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var secretBox_util_exports = {};
__export(secretBox_util_exports, {
  createSecretBox: () => createSecretBox,
  secretsMatch: () => secretsMatch
});
module.exports = __toCommonJS(secretBox_util_exports);
var import_node_crypto = require("node:crypto");
const VERSION = "v1";
const IV_BYTES = 12;
const TAG_BYTES = 16;
const INFO = "testify-dashboard-tokens";
function createSecretBox(secret, salt = "testify") {
  const key = Buffer.from((0, import_node_crypto.hkdfSync)("sha256", Buffer.from(secret), Buffer.from(salt), Buffer.from(INFO), 32));
  return {
    seal(plaintext) {
      const iv = (0, import_node_crypto.randomBytes)(IV_BYTES);
      const cipher = (0, import_node_crypto.createCipheriv)("aes-256-gcm", key, iv, { authTagLength: TAG_BYTES });
      const body = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
      const parts = [iv, cipher.getAuthTag(), body].map((part) => part.toString("base64url"));
      return [VERSION, ...parts].join(".");
    },
    open(sealed) {
      const [version, iv, tag, body] = sealed.split(".");
      if (version !== VERSION || iv === void 0 || tag === void 0 || body === void 0) return null;
      try {
        const decipher = (0, import_node_crypto.createDecipheriv)("aes-256-gcm", key, Buffer.from(iv, "base64url"), {
          authTagLength: TAG_BYTES
        });
        decipher.setAuthTag(Buffer.from(tag, "base64url"));
        return Buffer.concat([decipher.update(Buffer.from(body, "base64url")), decipher.final()]).toString("utf8");
      } catch {
        return null;
      }
    }
  };
}
function secretsMatch(a, b) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && (0, import_node_crypto.timingSafeEqual)(left, right);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createSecretBox,
  secretsMatch
});
//# sourceMappingURL=secretBox.util.js.map