#!/usr/bin/env node
// FlowCard Agent Skill v1.0.0 — Standalone Local Analyzer
// Copyright (c) 2026 Yu Nov — MIT License
// Bundled dependencies: js-yaml (MIT License). See THIRD_PARTY_NOTICES.md.
import { createRequire as __flowcardCreateRequire } from "node:module";
const require = __flowcardCreateRequire(import.meta.url);

// skill-src/cli.ts
import * as fs2 from "node:fs";
import * as path2 from "node:path";

// node_modules/js-yaml/dist/js-yaml.mjs
/*! js-yaml 5.6.1 https://github.com/nodeca/js-yaml @license MIT */
var NOT_RESOLVED = Symbol("NOT_RESOLVED");
function defineScalarTag(tagName, options) {
  return {
    tagName,
    nodeKind: "scalar",
    implicit: options.implicit ?? false,
    matchByTagPrefix: options.matchByTagPrefix ?? false,
    implicitFirstChars: options.implicitFirstChars ?? null,
    resolve: options.resolve,
    checkPattern: options.checkPattern ?? ((source) => options.resolve(source, false, tagName) !== NOT_RESOLVED),
    identify: options.identify,
    represent: options.represent ?? ((data) => String(data)),
    representTagName: options.representTagName ?? (() => tagName)
  };
}
function defineSequenceTag(tagName, options) {
  const carrierIsResult = options.finalize === void 0;
  return {
    tagName,
    nodeKind: "sequence",
    implicit: false,
    matchByTagPrefix: options.matchByTagPrefix ?? false,
    create: options.create,
    addItem: options.addItem,
    finalize: options.finalize ?? ((carrier) => carrier),
    carrierIsResult,
    identify: options.identify,
    represent: options.represent ?? ((data) => data),
    representTagName: options.representTagName ?? (() => tagName)
  };
}
function defineMappingTag(tagName, options) {
  const carrierIsResult = options.finalize === void 0;
  return {
    tagName,
    nodeKind: "mapping",
    implicit: false,
    matchByTagPrefix: options.matchByTagPrefix ?? false,
    create: options.create,
    addPair: options.addPair,
    has: options.has,
    keys: options.keys,
    get: options.get,
    finalize: options.finalize ?? ((carrier) => carrier),
    carrierIsResult,
    identify: options.identify,
    represent: options.represent ?? ((data) => data),
    representTagName: options.representTagName ?? (() => tagName)
  };
}
var strTag = defineScalarTag("tag:yaml.org,2002:str", {
  resolve: (source) => source,
  identify: (data) => typeof data === "string"
});
var NULL_VALUES$1 = [
  "",
  "~",
  "null",
  "Null",
  "NULL"
];
var nullCoreTag = defineScalarTag("tag:yaml.org,2002:null", {
  implicit: true,
  implicitFirstChars: [
    "",
    "~",
    "n",
    "N"
  ],
  resolve: (source) => {
    if (NULL_VALUES$1.indexOf(source) !== -1) return null;
    return NOT_RESOLVED;
  },
  identify: (object) => object === null,
  represent: () => "null"
});
var nullJsonTag = defineScalarTag("tag:yaml.org,2002:null", {
  implicit: true,
  implicitFirstChars: ["n"],
  resolve: (source, isExplicit) => {
    if (source === "null" || isExplicit && source === "") return null;
    return NOT_RESOLVED;
  },
  identify: (object) => object === null,
  represent: () => "null"
});
var NULL_VALUES = [
  "",
  "~",
  "null",
  "Null",
  "NULL"
];
var nullYaml11Tag = defineScalarTag("tag:yaml.org,2002:null", {
  implicit: true,
  implicitFirstChars: [
    "",
    "~",
    "n",
    "N"
  ],
  resolve: (source) => {
    if (NULL_VALUES.indexOf(source) !== -1) return null;
    return NOT_RESOLVED;
  },
  identify: (object) => object === null,
  represent: () => "null"
});
var TRUE_VALUES$2 = [
  "true",
  "True",
  "TRUE"
];
var FALSE_VALUES$2 = [
  "false",
  "False",
  "FALSE"
];
var boolCoreTag = defineScalarTag("tag:yaml.org,2002:bool", {
  implicit: true,
  implicitFirstChars: [
    "t",
    "T",
    "f",
    "F"
  ],
  resolve: (source) => {
    if (TRUE_VALUES$2.indexOf(source) !== -1) return true;
    if (FALSE_VALUES$2.indexOf(source) !== -1) return false;
    return NOT_RESOLVED;
  },
  identify: (object) => Object.prototype.toString.call(object) === "[object Boolean]",
  represent: (object) => object ? "true" : "false"
});
var TRUE_VALUES$1 = ["true"];
var FALSE_VALUES$1 = ["false"];
var boolJsonTag = defineScalarTag("tag:yaml.org,2002:bool", {
  implicit: true,
  implicitFirstChars: ["t", "f"],
  resolve: (source) => {
    if (TRUE_VALUES$1.indexOf(source) !== -1) return true;
    if (FALSE_VALUES$1.indexOf(source) !== -1) return false;
    return NOT_RESOLVED;
  },
  identify: (object) => Object.prototype.toString.call(object) === "[object Boolean]",
  represent: (object) => object ? "true" : "false"
});
var TRUE_VALUES = [
  "true",
  "True",
  "TRUE",
  "y",
  "Y",
  "yes",
  "Yes",
  "YES",
  "on",
  "On",
  "ON"
];
var FALSE_VALUES = [
  "false",
  "False",
  "FALSE",
  "n",
  "N",
  "no",
  "No",
  "NO",
  "off",
  "Off",
  "OFF"
];
var boolYaml11Tag = defineScalarTag("tag:yaml.org,2002:bool", {
  implicit: true,
  implicitFirstChars: [
    "y",
    "Y",
    "n",
    "N",
    "t",
    "T",
    "f",
    "F",
    "o",
    "O"
  ],
  resolve: (source) => {
    if (TRUE_VALUES.indexOf(source) !== -1) return true;
    if (FALSE_VALUES.indexOf(source) !== -1) return false;
    return NOT_RESOLVED;
  },
  identify: (object) => Object.prototype.toString.call(object) === "[object Boolean]",
  represent: (object) => object ? "true" : "false"
});
var YAML_INTEGER_IMPLICIT_PATTERN$1 = /* @__PURE__ */ new RegExp("^(?:0o[0-7]+|0x[0-9a-fA-F]+|[-+]?[0-9]+)$");
var YAML_INTEGER_EXPLICIT_PATTERN$1 = /* @__PURE__ */ new RegExp("^(?:[-+]?0b[0-1]+|[-+]?0o[0-7]+|[-+]?0x[0-9a-fA-F]+|[-+]?[0-9]+)$");
function parseYamlInteger$2(source) {
  let value = source;
  let sign = 1;
  if (value[0] === "-" || value[0] === "+") {
    if (value[0] === "-") sign = -1;
    value = value.slice(1);
  }
  if (value.startsWith("0b")) return sign * parseInt(value.slice(2), 2);
  if (value.startsWith("0o")) return sign * parseInt(value.slice(2), 8);
  if (value.startsWith("0x")) return sign * parseInt(value.slice(2), 16);
  return sign * parseInt(value, 10);
}
function checkYamlInteger$2(source) {
  return YAML_INTEGER_IMPLICIT_PATTERN$1.test(source);
}
function resolveYamlInteger$2(source, isExplicit) {
  if (isExplicit) {
    if (!YAML_INTEGER_EXPLICIT_PATTERN$1.test(source)) return NOT_RESOLVED;
  } else if (!checkYamlInteger$2(source)) return NOT_RESOLVED;
  const result = parseYamlInteger$2(source);
  return Number.isFinite(result) ? result : NOT_RESOLVED;
}
var intCoreTag = defineScalarTag("tag:yaml.org,2002:int", {
  implicit: true,
  implicitFirstChars: [
    "-",
    "+",
    ..."0123456789"
  ],
  resolve: resolveYamlInteger$2,
  checkPattern: checkYamlInteger$2,
  identify: (object) => Number.isInteger(object) && !Object.is(object, -0) && object.toString(10).indexOf("e") < 0,
  represent: (object) => object.toString(10)
});
var YAML_INTEGER_IMPLICIT_PATTERN = /* @__PURE__ */ new RegExp("^-?(?:0|[1-9][0-9]*)$");
var YAML_INTEGER_EXPLICIT_PATTERN = /* @__PURE__ */ new RegExp("^(?:[-+]?0b[0-1]+|[-+]?0o[0-7]+|[-+]?0x[0-9a-fA-F]+|[-+]?[0-9]+)$");
function parseYamlInteger$1(source) {
  let value = source;
  let sign = 1;
  if (value[0] === "-" || value[0] === "+") {
    if (value[0] === "-") sign = -1;
    value = value.slice(1);
  }
  if (value.startsWith("0b")) return sign * parseInt(value.slice(2), 2);
  if (value.startsWith("0o")) return sign * parseInt(value.slice(2), 8);
  if (value.startsWith("0x")) return sign * parseInt(value.slice(2), 16);
  return sign * parseInt(value, 10);
}
function checkYamlInteger$1(source) {
  return YAML_INTEGER_IMPLICIT_PATTERN.test(source);
}
function resolveYamlInteger$1(source, isExplicit) {
  if (isExplicit) {
    if (!YAML_INTEGER_EXPLICIT_PATTERN.test(source)) return NOT_RESOLVED;
  } else if (!checkYamlInteger$1(source)) return NOT_RESOLVED;
  const result = parseYamlInteger$1(source);
  return Number.isFinite(result) ? result : NOT_RESOLVED;
}
var intJsonTag = defineScalarTag("tag:yaml.org,2002:int", {
  implicit: true,
  implicitFirstChars: ["-", ..."0123456789"],
  resolve: resolveYamlInteger$1,
  checkPattern: checkYamlInteger$1,
  identify: (object) => Number.isInteger(object) && !Object.is(object, -0) && object.toString(10).indexOf("e") < 0,
  represent: (object) => object.toString(10)
});
var YAML_INTEGER_PATTERN = /* @__PURE__ */ new RegExp("^(?:[-+]?0b[0-1_]+|[-+]?0[0-7_]+|[-+]?0x[0-9a-fA-F_]+|[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+|[-+]?(?:0|[1-9][0-9_]*))$");
function parseYamlInteger(source) {
  let value = source.replace(/_/g, "");
  let sign = 1;
  if (value[0] === "-" || value[0] === "+") {
    if (value[0] === "-") sign = -1;
    value = value.slice(1);
  }
  if (value.startsWith("0b")) return sign * parseInt(value.slice(2), 2);
  if (value.startsWith("0x")) return sign * parseInt(value.slice(2), 16);
  if (value.includes(":")) {
    let result = 0;
    for (const part of value.split(":")) result = result * 60 + Number(part);
    return sign * result;
  }
  if (value !== "0" && value[0] === "0") return sign * parseInt(value, 8);
  return sign * parseInt(value, 10);
}
function checkYamlInteger(source) {
  return YAML_INTEGER_PATTERN.test(source);
}
function resolveYamlInteger(source) {
  if (!checkYamlInteger(source)) return NOT_RESOLVED;
  const result = parseYamlInteger(source);
  return Number.isFinite(result) ? result : NOT_RESOLVED;
}
var intYaml11Tag = defineScalarTag("tag:yaml.org,2002:int", {
  implicit: true,
  implicitFirstChars: [
    "-",
    "+",
    ..."0123456789"
  ],
  resolve: resolveYamlInteger,
  checkPattern: checkYamlInteger,
  identify: (object) => Number.isInteger(object) && !Object.is(object, -0) && object.toString(10).indexOf("e") < 0,
  represent: (object) => object.toString(10)
});
var YAML_FLOAT_PATTERN$1 = /* @__PURE__ */ new RegExp("^(?:[-+]?[0-9]+(?:\\.[0-9]*)?(?:[eE][-+]?[0-9]+)?|[-+]?\\.[0-9]+(?:[eE][-+]?[0-9]+)?|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$");
var YAML_FLOAT_SPECIAL_PATTERN$1 = /* @__PURE__ */ new RegExp("^(?:[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$");
function checkYamlFloat$2(source) {
  return YAML_FLOAT_PATTERN$1.test(source);
}
function resolveYamlFloat$2(source) {
  if (!checkYamlFloat$2(source)) return NOT_RESOLVED;
  let value = source.toLowerCase();
  const sign = value[0] === "-" ? -1 : 1;
  if ("+-".includes(value[0])) value = value.slice(1);
  if (value === ".inf") return sign === 1 ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
  if (value === ".nan") return NaN;
  const result = sign * parseFloat(value);
  if (Number.isFinite(result) || YAML_FLOAT_SPECIAL_PATTERN$1.test(source)) return result;
  return NOT_RESOLVED;
}
function representYamlFloat$2(object) {
  if (isNaN(object)) return ".nan";
  if (object === Number.POSITIVE_INFINITY) return ".inf";
  if (object === Number.NEGATIVE_INFINITY) return "-.inf";
  if (Object.is(object, -0)) return "-0.0";
  const result = object.toString(10);
  return /^[-+]?[0-9]+e/.test(result) ? result.replace("e", ".e") : result;
}
var floatCoreTag = defineScalarTag("tag:yaml.org,2002:float", {
  implicit: true,
  implicitFirstChars: [
    "-",
    "+",
    ".",
    ..."0123456789"
  ],
  resolve: resolveYamlFloat$2,
  checkPattern: checkYamlFloat$2,
  identify: (object) => typeof object === "number" && (!Number.isInteger(object) || Object.is(object, -0) || object.toString(10).indexOf("e") >= 0),
  represent: representYamlFloat$2
});
var YAML_FLOAT_IMPLICIT_PATTERN = /* @__PURE__ */ new RegExp("^-?(?:0|[1-9][0-9]*)(?:\\.[0-9]*)?(?:[eE][-+]?[0-9]+)?$");
var YAML_FLOAT_EXPLICIT_PATTERN = /* @__PURE__ */ new RegExp("^(?:[-+]?[0-9]+(?:\\.[0-9]*)?(?:[eE][-+]?[0-9]+)?|[-+]?\\.[0-9]+(?:[eE][-+]?[0-9]+)?|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$");
function checkYamlFloat$1(source) {
  return YAML_FLOAT_IMPLICIT_PATTERN.test(source);
}
function resolveYamlFloat$1(source, isExplicit) {
  if (isExplicit) {
    if (!YAML_FLOAT_EXPLICIT_PATTERN.test(source)) return NOT_RESOLVED;
    let value = source.toLowerCase();
    const sign = value[0] === "-" ? -1 : 1;
    if ("+-".includes(value[0])) value = value.slice(1);
    if (value === ".inf") return sign === 1 ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
    if (value === ".nan") return NaN;
    const result2 = sign * parseFloat(value);
    return Number.isFinite(result2) ? result2 : NOT_RESOLVED;
  }
  if (!checkYamlFloat$1(source)) return NOT_RESOLVED;
  const result = Number(source);
  if (Number.isFinite(result)) return result;
  return NOT_RESOLVED;
}
function representYamlFloat$1(object) {
  if (isNaN(object)) return ".nan";
  if (object === Number.POSITIVE_INFINITY) return ".inf";
  if (object === Number.NEGATIVE_INFINITY) return "-.inf";
  if (Object.is(object, -0)) return "-0.0";
  const result = object.toString(10);
  return /^[-+]?[0-9]+e/.test(result) ? result.replace("e", ".e") : result;
}
var floatJsonTag = defineScalarTag("tag:yaml.org,2002:float", {
  implicit: true,
  implicitFirstChars: ["-", ..."0123456789"],
  resolve: resolveYamlFloat$1,
  checkPattern: checkYamlFloat$1,
  identify: (object) => typeof object === "number" && (!Number.isInteger(object) || Object.is(object, -0) || object.toString(10).indexOf("e") >= 0),
  represent: representYamlFloat$1
});
var YAML_FLOAT_PATTERN = /* @__PURE__ */ new RegExp("^(?:[-+]?(?:(?:[0-9][0-9_]*)?\\.[0-9_]*)(?:[eE][-+][0-9]+)?|[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+\\.[0-9_]*|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$");
var YAML_FLOAT_SPECIAL_PATTERN = /* @__PURE__ */ new RegExp("^(?:[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$");
function checkYamlFloat(source) {
  return YAML_FLOAT_PATTERN.test(source);
}
function resolveYamlFloat(source) {
  if (!checkYamlFloat(source)) return NOT_RESOLVED;
  let value = source.toLowerCase().replace(/_/g, "");
  const sign = value[0] === "-" ? -1 : 1;
  if ("+-".includes(value[0])) value = value.slice(1);
  if (value === ".inf") return sign === 1 ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
  if (value === ".nan") return NaN;
  let result = 0;
  if (value.includes(":")) {
    for (const part of value.split(":")) result = result * 60 + Number(part);
    result *= sign;
  } else result = sign * parseFloat(value);
  if (Number.isFinite(result) || YAML_FLOAT_SPECIAL_PATTERN.test(source)) return result;
  return NOT_RESOLVED;
}
function representYamlFloat(object) {
  if (isNaN(object)) return ".nan";
  if (object === Number.POSITIVE_INFINITY) return ".inf";
  if (object === Number.NEGATIVE_INFINITY) return "-.inf";
  if (Object.is(object, -0)) return "-0.0";
  const result = object.toString(10);
  return /^[-+]?[0-9]+e/.test(result) ? result.replace("e", ".e") : result;
}
var floatYaml11Tag = defineScalarTag("tag:yaml.org,2002:float", {
  implicit: true,
  implicitFirstChars: [
    "-",
    "+",
    ".",
    ..."0123456789"
  ],
  resolve: resolveYamlFloat,
  checkPattern: checkYamlFloat,
  identify: (object) => typeof object === "number" && (!Number.isInteger(object) || Object.is(object, -0) || object.toString(10).indexOf("e") >= 0),
  represent: representYamlFloat
});
var mergeTag = defineScalarTag("tag:yaml.org,2002:merge", {
  implicit: true,
  implicitFirstChars: ["<"],
  resolve: (source, isExplicit) => {
    if (source === "<<" || isExplicit && source === "") return "<<";
    return NOT_RESOLVED;
  },
  identify: () => false
});
var BASE64_PATTERN = /^[A-Za-z0-9+/]*={0,2}$/;
function resolveYamlBinary(source) {
  const input = source.replace(/\s/g, "");
  if (input.length % 4 !== 0 || !BASE64_PATTERN.test(input)) return NOT_RESOLVED;
  const binary = atob(input);
  const result = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) result[index] = binary.charCodeAt(index);
  return result;
}
function representYamlBinary(object) {
  let binary = "";
  for (let index = 0; index < object.length; index++) binary += String.fromCharCode(object[index]);
  return btoa(binary);
}
var binaryTag = defineScalarTag("tag:yaml.org,2002:binary", {
  resolve: resolveYamlBinary,
  identify: (object) => Object.prototype.toString.call(object) === "[object Uint8Array]",
  represent: representYamlBinary
});
var YAML_DATE_REGEXP = /* @__PURE__ */ new RegExp("^([0-9][0-9][0-9][0-9])-([0-9][0-9])-([0-9][0-9])$");
var YAML_TIMESTAMP_REGEXP = /* @__PURE__ */ new RegExp("^([0-9][0-9][0-9][0-9])-([0-9][0-9]?)-([0-9][0-9]?)(?:[Tt]|[ \\t]+)([0-9][0-9]?):([0-9][0-9]):([0-9][0-9])(?:\\.([0-9]*))?(?:[ \\t]*(Z|([-+])([0-9][0-9]?)(?::([0-9][0-9]))?))?$");
function makeUtcDate(year, month, day, hour = 0, minute = 0, second = 0, fraction = 0) {
  const date = new Date(Date.UTC(year, month, day, hour, minute, second, fraction));
  date.setUTCFullYear(year, month, day);
  return date;
}
function checkYamlTimestamp(source) {
  return YAML_DATE_REGEXP.test(source) || YAML_TIMESTAMP_REGEXP.test(source);
}
function resolveYamlTimestamp(source) {
  let match = YAML_DATE_REGEXP.exec(source);
  if (match === null) match = YAML_TIMESTAMP_REGEXP.exec(source);
  if (match === null) return NOT_RESOLVED;
  const year = +match[1];
  const month = +match[2] - 1;
  const day = +match[3];
  if (!match[4]) {
    const date2 = makeUtcDate(year, month, day);
    if (date2.getUTCFullYear() !== year || date2.getUTCMonth() !== month || date2.getUTCDate() !== day) return NOT_RESOLVED;
    return date2;
  }
  const hour = +match[4];
  const minute = +match[5];
  const second = +match[6];
  let fraction = 0;
  if (hour > 23 || minute > 59 || second > 59) return NOT_RESOLVED;
  if (match[7]) {
    let value = match[7].slice(0, 3);
    while (value.length < 3) value += "0";
    fraction = +value;
  }
  const date = makeUtcDate(year, month, day, hour, minute, second, fraction);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month || date.getUTCDate() !== day) return NOT_RESOLVED;
  if (match[9]) {
    const offsetHour = +match[10];
    const offsetMinute = +(match[11] || 0);
    if (offsetHour > 23 || offsetMinute > 59) return NOT_RESOLVED;
    const offset = (offsetHour * 60 + offsetMinute) * 6e4;
    date.setTime(date.getTime() - (match[9] === "-" ? -offset : offset));
  }
  return date;
}
var timestampTag = defineScalarTag("tag:yaml.org,2002:timestamp", {
  implicit: true,
  implicitFirstChars: [..."0123456789"],
  resolve: resolveYamlTimestamp,
  checkPattern: checkYamlTimestamp,
  identify: (object) => {
    if (!(object instanceof Date)) return false;
    const year = object.getUTCFullYear();
    return year >= 0 && year <= 9999;
  },
  represent: (object) => object.toISOString()
});
var seqTag = defineSequenceTag("tag:yaml.org,2002:seq", {
  create: () => [],
  addItem: (container, item) => {
    container.push(item);
  },
  identify: Array.isArray
});
function isPlainObject(data) {
  if (data === null || typeof data !== "object" || Array.isArray(data)) return false;
  const prototype = Object.getPrototypeOf(data);
  return prototype === null || prototype === Object.prototype;
}
function pick(object, keys) {
  const result = {};
  for (const key of keys) if (object[key] !== void 0) result[key] = object[key];
  return result;
}
var omapTag = defineSequenceTag("tag:yaml.org,2002:omap", {
  create: () => ({
    list: [],
    seen: /* @__PURE__ */ new Set()
  }),
  addItem: (carrier, item) => {
    let key;
    if (item instanceof Map) {
      if (item.size !== 1) return "cannot resolve an ordered map item";
      key = item.keys().next().value;
    } else if (isPlainObject(item)) {
      const itemKeys = Object.keys(item);
      if (itemKeys.length !== 1) return "cannot resolve an ordered map item";
      key = itemKeys[0];
    } else return "cannot resolve an ordered map item";
    if (carrier.seen.has(key)) return "duplicate key in ordered map";
    carrier.seen.add(key);
    carrier.list.push(item);
    return "";
  },
  finalize: (carrier) => carrier.list,
  identify: () => false
});
var pairsTag = defineSequenceTag("tag:yaml.org,2002:pairs", {
  create: () => [],
  addItem: (container, item) => {
    if (item instanceof Map) {
      if (item.size !== 1) return "cannot resolve a pairs item";
      container.push(item.entries().next().value);
      return "";
    }
    if (Object.prototype.toString.call(item) !== "[object Object]") return "cannot resolve a pairs item";
    const object = item;
    const keys = Object.keys(object);
    if (keys.length !== 1) return "cannot resolve a pairs item";
    container.push([keys[0], object[keys[0]]]);
    return "";
  },
  identify: () => false
});
var mapTag = defineMappingTag("tag:yaml.org,2002:map", {
  create: () => ({}),
  identify: isPlainObject,
  represent: (o) => {
    const map = /* @__PURE__ */ new Map();
    for (const key of Object.keys(o)) map.set(key, o[key]);
    return map;
  },
  addPair: (container, key, value) => {
    if (key !== null && typeof key === "object") return "object-based map does not support complex keys";
    const normalizedKey = String(key);
    if (normalizedKey === "__proto__") Object.defineProperty(container, normalizedKey, {
      value,
      enumerable: true,
      configurable: true,
      writable: true
    });
    else container[normalizedKey] = value;
    return "";
  },
  has: (container, key) => {
    if (key !== null && typeof key === "object") return false;
    return Object.prototype.hasOwnProperty.call(container, String(key));
  },
  keys: (container) => Object.keys(container),
  get: (container, key) => {
    const normalizedKey = String(key);
    if (!Object.prototype.hasOwnProperty.call(container, normalizedKey)) return null;
    return container[normalizedKey];
  }
});
var setTag = defineMappingTag("tag:yaml.org,2002:set", {
  create: () => /* @__PURE__ */ new Set(),
  identify: (data) => data instanceof Set,
  represent: (data) => {
    const map = /* @__PURE__ */ new Map();
    for (const key of data) map.set(key, null);
    return map;
  },
  addPair: (container, key, value) => {
    if (value !== null) return "cannot resolve a set item";
    container.add(key);
    return "";
  },
  has: (container, key) => container.has(key),
  keys: (container) => container.keys(),
  get: () => null
});
function createTagDefinitionMap() {
  return {
    scalar: /* @__PURE__ */ Object.create(null),
    sequence: /* @__PURE__ */ Object.create(null),
    mapping: /* @__PURE__ */ Object.create(null)
  };
}
function createTagDefinitionListMap() {
  return {
    scalar: [],
    sequence: [],
    mapping: []
  };
}
function compileTags(tags) {
  const result = [];
  for (const tag of tags) {
    let index = result.length;
    for (let previousIndex = 0; previousIndex < result.length; previousIndex++) {
      const previous = result[previousIndex];
      if (previous.nodeKind === tag.nodeKind && previous.tagName === tag.tagName && previous.matchByTagPrefix === tag.matchByTagPrefix) {
        index = previousIndex;
        break;
      }
    }
    result[index] = tag;
  }
  return result;
}
var Schema = class Schema2 {
  tags;
  /** @internal */
  implicitScalarTags;
  /**
  * Dispatch implicit scalar resolvers by `source.charAt(0)`. Each bucket holds
  * the resolvers that may match that key, in schema order; a key absent from
  * the map uses
  * {@link Schema.implicitScalarAnyFirstChar}
  * (resolvers that declared no first-char constraint, so they apply to any
  * first character).
  */
  implicitScalarByFirstChar;
  implicitScalarAnyFirstChar;
  /**
  * The default scalar tag (`!!str`), resolved once so the composer's fallback
  * for unresolved plain scalars avoids a keyed lookup per scalar.
  *
  * @internal
  */
  defaultScalarTag;
  /**
  * The default container tags (`!!seq` / `!!map`), used by the dumper: when a
  * value is identified by its default tag, the tag is implicit and not
  * printed. Undefined if the schema does not define them (then such values
  * can't be dumped).
  *
  * @internal
  */
  defaultSequenceTag;
  /** @internal */
  defaultMappingTag;
  exact;
  prefix;
  constructor(tags) {
    const compiledTags = compileTags(tags);
    const implicitScalarTags = [];
    const exact = createTagDefinitionMap();
    const prefix = createTagDefinitionListMap();
    for (const tag of compiledTags) {
      if (tag.nodeKind === "scalar" && tag.implicit) {
        if (tag.matchByTagPrefix) throw new Error("Implicit scalar tags cannot match by tag prefix");
        implicitScalarTags.push(tag);
      }
      switch (tag.nodeKind) {
        case "scalar":
          if (tag.matchByTagPrefix) prefix.scalar.push(tag);
          else exact.scalar[tag.tagName] = tag;
          break;
        case "sequence":
          if (tag.matchByTagPrefix) prefix.sequence.push(tag);
          else exact.sequence[tag.tagName] = tag;
          break;
        case "mapping":
          if (tag.matchByTagPrefix) prefix.mapping.push(tag);
          else exact.mapping[tag.tagName] = tag;
      }
    }
    const implicitScalarAnyFirstChar = implicitScalarTags.filter((tag) => tag.implicitFirstChars === null);
    const keys = /* @__PURE__ */ new Set();
    for (const tag of implicitScalarTags) if (tag.implicitFirstChars !== null) for (const key of tag.implicitFirstChars) keys.add(key);
    const implicitScalarByFirstChar = /* @__PURE__ */ new Map();
    for (const key of keys) implicitScalarByFirstChar.set(key, implicitScalarTags.filter((tag) => tag.implicitFirstChars === null || tag.implicitFirstChars.indexOf(key) !== -1));
    const defaultScalarTag = exact.scalar["tag:yaml.org,2002:str"];
    if (!defaultScalarTag) throw new Error("schema does not define the default scalar tag (tag:yaml.org,2002:str)");
    this.tags = compiledTags;
    this.implicitScalarTags = implicitScalarTags;
    this.implicitScalarByFirstChar = implicitScalarByFirstChar;
    this.implicitScalarAnyFirstChar = implicitScalarAnyFirstChar;
    this.defaultScalarTag = defaultScalarTag;
    this.defaultSequenceTag = exact.sequence["tag:yaml.org,2002:seq"];
    this.defaultMappingTag = exact.mapping["tag:yaml.org,2002:map"];
    this.exact = exact;
    this.prefix = prefix;
  }
  /** @internal */
  lookupScalarTag(tagName) {
    const exactTag = this.exact.scalar[tagName];
    if (exactTag) return exactTag;
    for (const tag of this.prefix.scalar) if (tagName.startsWith(tag.tagName)) return tag;
  }
  /** @internal */
  lookupSequenceTag(tagName) {
    const exactTag = this.exact.sequence[tagName];
    if (exactTag) return exactTag;
    for (const tag of this.prefix.sequence) if (tagName.startsWith(tag.tagName)) return tag;
  }
  /** @internal */
  lookupMappingTag(tagName) {
    const exactTag = this.exact.mapping[tagName];
    if (exactTag) return exactTag;
    for (const tag of this.prefix.mapping) if (tagName.startsWith(tag.tagName)) return tag;
  }
  /** @internal */
  resolveImplicitScalarTag(source) {
    const candidates = this.implicitScalarByFirstChar.get(source.charAt(0)) ?? this.implicitScalarAnyFirstChar;
    for (const tag2 of candidates) {
      const value = tag2.resolve(source, false, tag2.tagName);
      if (value !== NOT_RESOLVED) return {
        value,
        tag: tag2
      };
    }
    const tag = this.defaultScalarTag;
    return {
      value: tag.resolve(source, false, tag.tagName),
      tag
    };
  }
  /** @internal */
  checkImplicitScalarTag(source) {
    const candidates = this.implicitScalarByFirstChar.get(source.charAt(0)) ?? this.implicitScalarAnyFirstChar;
    for (const tag of candidates) if (tag.checkPattern(source)) return tag;
    return this.defaultScalarTag;
  }
  /**
  * Creates a new schema with the specified tags added. If a tag already
  * exists, it is replaced by the specified tag.
  *
  * @example
  *
  * ```javascript
  * import { CORE_SCHEMA, mergeTag, realMapTag } from 'js-yaml'
  *
  * const schema = CORE_SCHEMA.withTags(mergeTag, realMapTag)
  * ```
  */
  withTags(...tags) {
    let flatTags = [];
    for (const tag of tags) flatTags = flatTags.concat(tag);
    return new Schema2([...this.tags, ...flatTags]);
  }
};
var FAILSAFE_SCHEMA = new Schema([
  strTag,
  seqTag,
  mapTag
]);
var JSON_SCHEMA = new Schema([
  ...FAILSAFE_SCHEMA.tags,
  nullJsonTag,
  boolJsonTag,
  intJsonTag,
  floatJsonTag
]);
var CORE_SCHEMA = new Schema([
  ...FAILSAFE_SCHEMA.tags,
  nullCoreTag,
  boolCoreTag,
  intCoreTag,
  floatCoreTag
]);
var YAML11_SCHEMA = new Schema([
  ...FAILSAFE_SCHEMA.tags,
  nullYaml11Tag,
  boolYaml11Tag,
  intYaml11Tag,
  floatYaml11Tag,
  timestampTag,
  mergeTag,
  binaryTag,
  omapTag,
  pairsTag,
  setTag
]);
var DUMP_SCHEMA = YAML11_SCHEMA.withTags({
  ...intYaml11Tag,
  checkPattern: (source) => intYaml11Tag.checkPattern(source) || intCoreTag.checkPattern(source)
}, {
  ...floatYaml11Tag,
  checkPattern: (source) => floatYaml11Tag.checkPattern(source) || floatCoreTag.checkPattern(source)
});
var realMapTag = defineMappingTag("tag:yaml.org,2002:map", {
  create: () => /* @__PURE__ */ new Map(),
  addPair: (container, key, value) => {
    container.set(key, value);
    return "";
  },
  has: (container, key) => container.has(key),
  keys: (container) => container.keys(),
  get: (container, key) => container.get(key),
  identify: (data) => data instanceof Map || isPlainObject(data),
  represent: (data) => {
    if (data instanceof Map) return data;
    const map = /* @__PURE__ */ new Map();
    const obj = data;
    for (const key of Object.keys(obj)) map.set(key, obj[key]);
    return map;
  }
});
var MAX_SEQ_KEY_ITEMS = 20;
var MAX_SEQ_KEY_LENGTH = 256;
function normalizeKey(key) {
  if (Array.isArray(key)) {
    let result = "";
    for (let index = 0; index < key.length; index++) {
      if (index === MAX_SEQ_KEY_ITEMS || result.length === MAX_SEQ_KEY_LENGTH) return result + "...";
      let item = key[index];
      if (Array.isArray(item)) return null;
      if (index > 0) result += ",";
      const remaining = MAX_SEQ_KEY_LENGTH - result.length;
      if (item === null || item === void 0) item = "";
      else if (typeof item === "object") {
        const cls = Object.prototype.toString.call(item);
        if (cls === "[object Object]") item = "[object Object]";
        else if (cls === "[object Uint8Array]") item = "[Binary]";
      }
      const part = String(item);
      if (part.length > remaining) return result + part.slice(0, remaining) + "...";
      result += part;
    }
    return result;
  }
  if (typeof key === "object" && key !== null) {
    const cls = Object.prototype.toString.call(key);
    if (cls === "[object Object]") return "[object Object]";
    if (cls === "[object Uint8Array]") return null;
  }
  return String(key);
}
var legacyMapTag = defineMappingTag("tag:yaml.org,2002:map", {
  create: () => ({}),
  identify: isPlainObject,
  represent: (o) => {
    const map = /* @__PURE__ */ new Map();
    for (const key of Object.keys(o)) map.set(key, o[key]);
    return map;
  },
  addPair: (container, key, value) => {
    const normalizedKey = normalizeKey(key);
    if (normalizedKey === null) return Array.isArray(key) ? "nested arrays are not supported inside keys" : "binary keys are not supported";
    if (normalizedKey === "__proto__") Object.defineProperty(container, normalizedKey, {
      value,
      enumerable: true,
      configurable: true,
      writable: true
    });
    else container[normalizedKey] = value;
    return "";
  },
  has: (container, key) => {
    const normalizedKey = normalizeKey(key);
    return normalizedKey !== null && Object.prototype.hasOwnProperty.call(container, normalizedKey);
  },
  keys: (container) => Object.keys(container),
  get: (container, key) => {
    const normalizedKey = String(key);
    if (!Object.prototype.hasOwnProperty.call(container, normalizedKey)) return null;
    return container[normalizedKey];
  }
});
var DEFAULT_SNIPPET_OPTIONS = {
  maxLength: 79,
  indent: 1,
  linesBefore: 3,
  linesAfter: 2
};
function getLine(buffer, lineStart, lineEnd, position, maxLineLength) {
  let head = "";
  let tail = "";
  const maxHalfLength = Math.floor(maxLineLength / 2) - 1;
  if (position - lineStart > maxHalfLength) {
    head = " ... ";
    lineStart = position - maxHalfLength + head.length;
  }
  if (lineEnd - position > maxHalfLength) {
    tail = " ...";
    lineEnd = position + maxHalfLength - tail.length;
  }
  return {
    str: head + buffer.slice(lineStart, lineEnd).replace(/\t/g, "\u2192") + tail,
    pos: position - lineStart + head.length
  };
}
function padStart(string, max) {
  return " ".repeat(Math.max(max - string.length, 0)) + string;
}
function makeSnippet(mark, options) {
  if (!mark.buffer) return null;
  const opts = {
    ...DEFAULT_SNIPPET_OPTIONS,
    ...options
  };
  const re = /\r?\n|\r|\0/g;
  const lineStarts = [0];
  const lineEnds = [];
  let match;
  let foundLineNo = -1;
  while (match = re.exec(mark.buffer)) {
    lineEnds.push(match.index);
    lineStarts.push(match.index + match[0].length);
    if (mark.position <= match.index && foundLineNo < 0) foundLineNo = lineStarts.length - 2;
  }
  if (foundLineNo < 0) foundLineNo = lineStarts.length - 1;
  let result = "";
  const lineNoLength = Math.min(mark.line + opts.linesAfter, lineEnds.length).toString().length;
  const maxLineLength = opts.maxLength - (opts.indent + lineNoLength + 3);
  for (let i = 1; i <= opts.linesBefore; i++) {
    if (foundLineNo - i < 0) break;
    const line2 = getLine(mark.buffer, lineStarts[foundLineNo - i], lineEnds[foundLineNo - i], mark.position - (lineStarts[foundLineNo] - lineStarts[foundLineNo - i]), maxLineLength);
    result = `${" ".repeat(opts.indent)}${padStart((mark.line - i + 1).toString(), lineNoLength)} | ${line2.str}
${result}`;
  }
  const line = getLine(mark.buffer, lineStarts[foundLineNo], lineEnds[foundLineNo], mark.position, maxLineLength);
  result += `${" ".repeat(opts.indent)}${padStart((mark.line + 1).toString(), lineNoLength)} | ${line.str}
`;
  result += `${"-".repeat(opts.indent + lineNoLength + 3 + line.pos)}^
`;
  for (let i = 1; i <= opts.linesAfter; i++) {
    if (foundLineNo + i >= lineEnds.length) break;
    const line2 = getLine(mark.buffer, lineStarts[foundLineNo + i], lineEnds[foundLineNo + i], mark.position - (lineStarts[foundLineNo] - lineStarts[foundLineNo + i]), maxLineLength);
    result += `${" ".repeat(opts.indent)}${padStart((mark.line + i + 1).toString(), lineNoLength)} | ${line2.str}
`;
  }
  return result.replace(/\n$/, "");
}
function formatError(exception, compact) {
  let where = "";
  if (!exception.mark) return exception.reason;
  if (exception.mark.name) where += `in "${exception.mark.name}" `;
  where += `(${exception.mark.line + 1}:${exception.mark.column + 1})`;
  if (!compact && exception.mark.snippet) where += `

${exception.mark.snippet}`;
  return `${exception.reason} ${where}`;
}
var YAMLException = class YAMLException2 extends Error {
  reason;
  mark;
  /**
  * Optional `mark` contains source snippet data. Usually, use
  * {@link YAMLException.throwAt} instead of passing it directly.
  */
  constructor(reason, mark) {
    super();
    this.name = "YAMLException";
    this.reason = reason;
    this.mark = mark;
    this.message = formatError(this, false);
    if (Error.captureStackTrace) Error.captureStackTrace(this, this.constructor);
  }
  /**
  * Returns the formatted error, omitting the source snippet in compact mode.
  */
  toString(compact) {
    return `${this.name}: ${formatError(this, compact)}`;
  }
  /**
  * Builds a YAMLException with a source snippet and throws it. `source` is
  * the raw input text; `position` is an offset into it.
  */
  static throwAt(source, position, message, filename = "") {
    let line = 0;
    let lineStart = 0;
    for (let index = 0; index < position; index++) {
      const ch = source.charCodeAt(index);
      if (ch === 10) {
        line++;
        lineStart = index + 1;
      } else if (ch === 13) {
        line++;
        if (source.charCodeAt(index + 1) === 10) index++;
        lineStart = index + 1;
      }
    }
    const mark = {
      name: filename,
      buffer: source,
      position,
      line,
      column: position - lineStart
    };
    mark.snippet = makeSnippet(mark);
    throw new YAMLException2(message, mark);
  }
};
var EVENT_ID = {
  DOCUMENT: 1,
  SEQUENCE: 2,
  MAPPING: 3,
  SCALAR: 4,
  ALIAS: 5,
  POP: 6
};
var SCALAR_STYLE = {
  PLAIN: 1,
  SINGLE_QUOTED: 2,
  DOUBLE_QUOTED: 3,
  LITERAL_BLOCK: 4,
  FOLDED_BLOCK: 5
};
var COLLECTION_STYLE = {
  BLOCK: 1,
  FLOW: 2
};
var CHOMPING_MODE = {
  CLIP: 1,
  STRIP: 2,
  KEEP: 3
};
var NO_RANGE$3 = -1;
function simpleEscapeSequence(c) {
  switch (c) {
    case 48:
      return "\0";
    case 97:
      return "\x07";
    case 98:
      return "\b";
    case 116:
      return "	";
    case 9:
      return "	";
    case 110:
      return "\n";
    case 118:
      return "\v";
    case 102:
      return "\f";
    case 114:
      return "\r";
    case 101:
      return "\x1B";
    case 32:
      return " ";
    case 34:
      return '"';
    case 47:
      return "/";
    case 92:
      return "\\";
    case 78:
      return "\x85";
    case 95:
      return "\xA0";
    case 76:
      return "\u2028";
    case 80:
      return "\u2029";
    default:
      return "";
  }
}
var simpleEscapeCheck = new Array(256);
var simpleEscapeMap = new Array(256);
for (let i = 0; i < 256; i++) {
  simpleEscapeCheck[i] = simpleEscapeSequence(i) ? 1 : 0;
  simpleEscapeMap[i] = simpleEscapeSequence(i);
}
function charFromCodepoint(c) {
  if (c <= 65535) return String.fromCharCode(c);
  return String.fromCharCode((c - 65536 >> 10) + 55296, (c - 65536 & 1023) + 56320);
}
function fromHexCode$1(c) {
  if (c >= 48 && c <= 57) return c - 48;
  return (c | 32) - 97 + 10;
}
function escapedHexLen$1(c) {
  if (c === 120) return 2;
  if (c === 117) return 4;
  return 8;
}
function skipFoldedBreaks(input, position, end) {
  let breaks = 0;
  while (position < end) {
    const ch = input.charCodeAt(position);
    if (ch === 10) {
      breaks++;
      position++;
    } else if (ch === 13) {
      breaks++;
      position++;
      if (input.charCodeAt(position) === 10) position++;
    } else if (ch === 32 || ch === 9) position++;
    else break;
  }
  return {
    position,
    breaks
  };
}
function foldedBreaks(count) {
  if (count === 1) return " ";
  return "\n".repeat(count - 1);
}
function getPlainValue(input, start, end) {
  let result = "";
  let position = start;
  let captureStart = start;
  let captureEnd = start;
  while (position < end) {
    const ch = input.charCodeAt(position);
    if (ch === 10 || ch === 13) {
      result += input.slice(captureStart, captureEnd);
      const fold = skipFoldedBreaks(input, position, end);
      result += foldedBreaks(fold.breaks);
      position = captureStart = captureEnd = fold.position;
    } else {
      position++;
      if (ch !== 32 && ch !== 9) captureEnd = position;
    }
  }
  return result + input.slice(captureStart, captureEnd);
}
function getSingleQuotedValue(input, start, end) {
  let result = "";
  let position = start;
  let captureStart = start;
  let captureEnd = start;
  while (position < end) {
    const ch = input.charCodeAt(position);
    if (ch === 39) {
      result += input.slice(captureStart, position) + "'";
      position += 2;
      captureStart = captureEnd = position;
    } else if (ch === 10 || ch === 13) {
      result += input.slice(captureStart, captureEnd);
      const fold = skipFoldedBreaks(input, position, end);
      result += foldedBreaks(fold.breaks);
      position = captureStart = captureEnd = fold.position;
    } else {
      position++;
      if (ch !== 32 && ch !== 9) captureEnd = position;
    }
  }
  return result + input.slice(captureStart, end);
}
function getDoubleQuotedValue(input, start, end) {
  let result = "";
  let position = start;
  let captureStart = start;
  let captureEnd = start;
  while (position < end) {
    const ch = input.charCodeAt(position);
    if (ch === 92) {
      result += input.slice(captureStart, position);
      position++;
      const escaped = input.charCodeAt(position);
      if (escaped === 10 || escaped === 13) position = skipFoldedBreaks(input, position, end).position;
      else if (escaped < 256 && simpleEscapeCheck[escaped]) {
        result += simpleEscapeMap[escaped];
        position++;
      } else {
        let hexLength = escapedHexLen$1(escaped);
        let hexResult = 0;
        for (; hexLength > 0; hexLength--) {
          position++;
          const digit = fromHexCode$1(input.charCodeAt(position));
          hexResult = (hexResult << 4) + digit;
        }
        result += charFromCodepoint(hexResult);
        position++;
      }
      captureStart = captureEnd = position;
    } else if (ch === 10 || ch === 13) {
      result += input.slice(captureStart, captureEnd);
      const fold = skipFoldedBreaks(input, position, end);
      result += foldedBreaks(fold.breaks);
      position = captureStart = captureEnd = fold.position;
    } else {
      position++;
      if (ch !== 32 && ch !== 9) captureEnd = position;
    }
  }
  return result + input.slice(captureStart, end);
}
function getBlockValue(input, start, end, indent, chomping, folded) {
  const textIndent = indent < 0 ? 0 : indent;
  const region = input.slice(start, end).replace(/\r\n?/g, "\n");
  const lines = region === "" ? [] : (region.endsWith("\n") ? region.slice(0, -1) : region).split("\n");
  let result = "";
  let didReadContent = false;
  let emptyLines = 0;
  let atMoreIndented = false;
  for (const line of lines) {
    let column = 0;
    while (column < textIndent && line.charCodeAt(column) === 32) column++;
    if (indent < 0 || column >= line.length) {
      emptyLines++;
      continue;
    }
    const content = line.slice(textIndent);
    const first = content.charCodeAt(0);
    if (folded) {
      if (first === 32 || first === 9) {
        atMoreIndented = true;
        result += "\n".repeat(didReadContent ? 1 + emptyLines : emptyLines);
      } else if (atMoreIndented) {
        atMoreIndented = false;
        result += "\n".repeat(emptyLines + 1);
      } else if (emptyLines === 0) {
        if (didReadContent) result += " ";
      } else result += "\n".repeat(emptyLines);
    } else result += "\n".repeat(didReadContent ? 1 + emptyLines : emptyLines);
    result += content;
    didReadContent = true;
    emptyLines = 0;
  }
  if (chomping === CHOMPING_MODE.KEEP) result += "\n".repeat(didReadContent ? 1 + emptyLines : emptyLines);
  else if (chomping !== CHOMPING_MODE.STRIP) {
    if (didReadContent) result += "\n";
  }
  return result;
}
function getScalarValue(input, scalar) {
  if (scalar.valueStart === NO_RANGE$3) return "";
  const { valueStart, valueEnd } = scalar;
  if (scalar.fast) return input.slice(valueStart, valueEnd);
  switch (scalar.style) {
    case SCALAR_STYLE.SINGLE_QUOTED:
      return getSingleQuotedValue(input, valueStart, valueEnd);
    case SCALAR_STYLE.DOUBLE_QUOTED:
      return getDoubleQuotedValue(input, valueStart, valueEnd);
    case SCALAR_STYLE.LITERAL_BLOCK:
      return getBlockValue(input, valueStart, valueEnd, scalar.indent, scalar.chomping, false);
    case SCALAR_STYLE.FOLDED_BLOCK:
      return getBlockValue(input, valueStart, valueEnd, scalar.indent, scalar.chomping, true);
    default:
      return getPlainValue(input, valueStart, valueEnd);
  }
}
var DEFAULT_TAG_HANDLERS = Object.assign(/* @__PURE__ */ Object.create(null), {
  "!": "!",
  "!!": "tag:yaml.org,2002:"
});
var TAG_SUFFIX_CHARS = "-#;/?:@&=+$_.~*'()";
var TAG_URI_CHARS = TAG_SUFFIX_CHARS + "!,[]";
function tagPercentDecode(source) {
  let result = "";
  let index = 0;
  while (index < source.length) {
    if (source.charCodeAt(index) !== 37) {
      result += source[index++];
      continue;
    }
    let ch = parseInt(source.slice(index + 1, index + 3), 16);
    index += 3;
    if (ch >= 192) {
      let remaining = ch < 224 ? 1 : ch < 240 ? 2 : 3;
      ch &= (1 << 6 - remaining) - 1;
      while (remaining-- > 0) {
        ch = ch << 6 | parseInt(source.slice(index + 1, index + 3), 16) & 63;
        index += 3;
      }
    }
    if (ch < 65536) result += String.fromCharCode(ch);
    else {
      ch -= 65536;
      result += String.fromCharCode(55296 | ch >> 10, 56320 | ch & 1023);
    }
  }
  return result;
}
function tagNameFull(rawTag, tagHandlers) {
  if (rawTag.startsWith("!<") && rawTag.endsWith(">")) return tagPercentDecode(rawTag.slice(2, -1));
  const handleEnd = rawTag.indexOf("!", 1);
  const handle = handleEnd === -1 ? "!" : rawTag.slice(0, handleEnd + 1);
  return tagPercentDecode(tagHandlers?.[handle] ?? DEFAULT_TAG_HANDLERS[handle] ?? handle) + tagPercentDecode(rawTag.slice(handle.length));
}
var NO_RANGE$2 = -1;
var MERGE_TAG_NAME = "tag:yaml.org,2002:merge";
var DEFAULT_CONSTRUCTOR_OPTIONS = {
  filename: "",
  schema: CORE_SCHEMA,
  json: false,
  maxTotalMergeKeys: 1e4,
  maxAliases: -1
};
function eventPosition$1(event) {
  if ("tagStart" in event && event.tagStart !== NO_RANGE$2) return event.tagStart;
  if ("anchorStart" in event && event.anchorStart !== NO_RANGE$2) return event.anchorStart;
  if ("valueStart" in event && event.valueStart !== NO_RANGE$2) return event.valueStart;
  if ("start" in event) return event.start;
  return 0;
}
function throwError$1(state, message) {
  YAMLException.throwAt(state.source, state.position, message, state.filename);
}
function finalizeCollection(state, position, tag, carrier) {
  try {
    return tag.finalize(carrier);
  } catch (error) {
    if (error instanceof YAMLException) throw error;
    YAMLException.throwAt(state.source, position, error instanceof Error ? error.message : String(error), state.filename);
  }
}
function constructScalar(state, event) {
  const source = getScalarValue(state.source, event);
  const rawTag = event.tagStart === NO_RANGE$2 ? "" : state.source.slice(event.tagStart, event.tagEnd);
  const strTag2 = state.schema.defaultScalarTag;
  if (rawTag !== "") {
    if (rawTag === "!") return {
      value: source,
      tag: strTag2
    };
    const tagName = tagNameFull(rawTag, state.tagHandlers);
    const scalarTag = state.schema.lookupScalarTag(tagName);
    if (scalarTag) {
      const result = scalarTag.resolve(source, true, tagName);
      if (result === NOT_RESOLVED) throwError$1(state, `cannot resolve a node with !<${tagName}> explicit tag`);
      return {
        value: result,
        tag: scalarTag
      };
    }
    const collectionTagDef = state.schema.lookupMappingTag(tagName) ?? state.schema.lookupSequenceTag(tagName);
    if (collectionTagDef) {
      if (source !== "") throwError$1(state, `cannot resolve a node with !<${tagName}> explicit tag`);
      const carrier = collectionTagDef.create(tagName);
      return {
        value: collectionTagDef.carrierIsResult ? carrier : finalizeCollection(state, state.position, collectionTagDef, carrier),
        tag: collectionTagDef
      };
    }
    throwError$1(state, `unknown scalar tag !<${tagName}>`);
  }
  if (event.style === SCALAR_STYLE.PLAIN) return state.schema.resolveImplicitScalarTag(source);
  return {
    value: strTag2.resolve(source, false, strTag2.tagName),
    tag: strTag2
  };
}
function collectionTagName(state, event, defaultTagName) {
  const rawTag = event.tagStart === NO_RANGE$2 ? "" : state.source.slice(event.tagStart, event.tagEnd);
  return rawTag === "" || rawTag === "!" ? defaultTagName : tagNameFull(rawTag, state.tagHandlers);
}
function isMappingTag(tag) {
  return tag.nodeKind === "mapping";
}
function chargeMergeWork(state) {
  state.totalMergeKeys++;
  if (state.maxTotalMergeKeys !== -1 && state.totalMergeKeys > state.maxTotalMergeKeys) throwError$1(state, `merge keys exceeded maxTotalMergeKeys (${state.maxTotalMergeKeys})`);
}
function mergeKeys(state, frame, source, sourceTag) {
  chargeMergeWork(state);
  for (const sourceKey of sourceTag.keys(source)) {
    chargeMergeWork(state);
    if (frame.tag.has(frame.value, sourceKey)) continue;
    const err = frame.tag.addPair(frame.value, sourceKey, sourceTag.get(source, sourceKey));
    if (err) throwError$1(state, err);
    frame.overridable ??= /* @__PURE__ */ new Set();
    frame.overridable.add(sourceKey);
  }
}
function mergeSource(state, frame, source, sourceTag) {
  state.position = frame.keyPosition;
  if (isMappingTag(sourceTag)) mergeKeys(state, frame, source, sourceTag);
  else if (sourceTag.nodeKind === "sequence" && Array.isArray(source)) {
    if (source.length > 100) throwError$1(state, "abnormal merge sequence size");
    for (const element of source) {
      const elementTag = state.nodeTags.get(element);
      if (!elementTag) throwError$1(state, "cannot merge mappings; the provided source object is unacceptable");
      mergeKeys(state, frame, element, elementTag);
    }
  } else throwError$1(state, "cannot merge mappings; the provided source object is unacceptable");
}
function addMappingValue(state, frame, key, value, tag) {
  state.position = frame.keyPosition;
  if (frame.keyIsMerge) {
    mergeSource(state, frame, value, tag);
    return;
  }
  if (!state.json && frame.tag.has(frame.value, key) && !frame.overridable?.has(key)) throwError$1(state, "duplicated mapping key");
  const err = frame.tag.addPair(frame.value, key, value);
  if (err) throwError$1(state, err);
  frame.overridable?.delete(key);
}
function addValue(state, value, tag) {
  const frame = state.frames[state.frames.length - 1];
  if (frame.kind === "document") {
    frame.value = value;
    frame.hasValue = true;
  } else if (frame.kind === "sequence") {
    if (isMappingTag(tag)) state.nodeTags.set(value, tag);
    const err = frame.tag.addItem(frame.value, value, frame.index++);
    if (err) throwError$1(state, err);
  } else if (frame.hasKey) {
    const key = frame.key;
    frame.key = void 0;
    frame.hasKey = false;
    addMappingValue(state, frame, key, value, tag);
  } else {
    frame.key = value;
    frame.keyPosition = state.position;
    frame.hasKey = true;
    frame.keyIsMerge = tag.tagName === MERGE_TAG_NAME;
  }
}
function storeAnchor(state, event, value, tag, isValueFinal) {
  if (event.anchorStart !== NO_RANGE$2) {
    const anchor = {
      value,
      tag,
      isValueFinal
    };
    state.anchors.set(state.source.slice(event.anchorStart, event.anchorEnd), anchor);
    return anchor;
  }
  return null;
}
function constructFromEvents(events, options) {
  const state = {
    ...DEFAULT_CONSTRUCTOR_OPTIONS,
    ...options,
    events,
    documents: [],
    eventIndex: 0,
    position: 0,
    frames: [],
    anchors: /* @__PURE__ */ new Map(),
    nodeTags: /* @__PURE__ */ new Map(),
    tagHandlers: /* @__PURE__ */ Object.create(null),
    totalMergeKeys: 0,
    aliasCount: 0
  };
  while (state.eventIndex < state.events.length) {
    const event = state.events[state.eventIndex++];
    state.position = eventPosition$1(event);
    switch (event.type) {
      case EVENT_ID.DOCUMENT:
        state.anchors = /* @__PURE__ */ new Map();
        state.nodeTags = /* @__PURE__ */ new Map();
        state.aliasCount = 0;
        state.tagHandlers = /* @__PURE__ */ Object.create(null);
        for (const directive of event.directives) if (directive.kind === "tag") state.tagHandlers[directive.handle] = directive.prefix;
        state.frames.push({
          kind: "document",
          position: state.position,
          value: void 0,
          hasValue: false
        });
        break;
      case EVENT_ID.SCALAR: {
        const { value, tag } = constructScalar(state, event);
        storeAnchor(state, event, value, tag, true);
        addValue(state, value, tag);
        break;
      }
      case EVENT_ID.SEQUENCE: {
        const tagName = collectionTagName(state, event, "tag:yaml.org,2002:seq");
        const tag = state.schema.lookupSequenceTag(tagName);
        if (!tag) throwError$1(state, `unknown sequence tag !<${tagName}>`);
        const value = tag.create(tagName);
        const anchor = storeAnchor(state, event, value, tag, tag.carrierIsResult);
        state.frames.push({
          kind: "sequence",
          position: state.position,
          value,
          tag,
          anchor,
          index: 0
        });
        break;
      }
      case EVENT_ID.MAPPING: {
        const tagName = collectionTagName(state, event, "tag:yaml.org,2002:map");
        const tag = state.schema.lookupMappingTag(tagName);
        if (!tag) throwError$1(state, `unknown mapping tag !<${tagName}>`);
        const value = tag.create(tagName);
        const anchor = storeAnchor(state, event, value, tag, tag.carrierIsResult);
        state.frames.push({
          kind: "mapping",
          position: state.position,
          value,
          tag,
          anchor,
          key: void 0,
          keyPosition: state.position,
          hasKey: false,
          keyIsMerge: false,
          overridable: null
        });
        break;
      }
      case EVENT_ID.ALIAS: {
        if (state.maxAliases !== -1 && ++state.aliasCount > state.maxAliases) throwError$1(state, `aliases exceeded maxAliases (${state.maxAliases})`);
        const name = state.source.slice(event.anchorStart, event.anchorEnd);
        const anchor = state.anchors.get(name);
        if (!anchor) throwError$1(state, `unidentified alias "${name}"`);
        if (!anchor.isValueFinal) throwError$1(state, `recursive alias "${name}" is not supported for tag ${anchor.tag.tagName} because it uses finalize()`);
        addValue(state, anchor.value, anchor.tag);
        break;
      }
      case EVENT_ID.POP: {
        const frame = state.frames.pop();
        if (frame.kind === "mapping" && frame.hasKey) {
          state.position = frame.keyPosition;
          throwError$1(state, "incomplete mapping pair in event stream");
        }
        if (frame.kind === "document") state.documents.push(frame.value);
        else {
          const value = frame.tag.carrierIsResult ? frame.value : finalizeCollection(state, frame.position, frame.tag, frame.value);
          if (frame.anchor) {
            frame.anchor.value = value;
            frame.anchor.isValueFinal = true;
          }
          addValue(state, value, frame.tag);
        }
        break;
      }
    }
  }
  return state.documents;
}
var NO_RANGE$1 = -1;
var HAS_OWN = Object.prototype.hasOwnProperty;
var CONTEXT_FLOW_IN = 1;
var CONTEXT_FLOW_OUT = 2;
var CONTEXT_BLOCK_IN = 3;
var CONTEXT_BLOCK_OUT = 4;
var PATTERN_NON_PRINTABLE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x84\x86-\x9F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/;
var PATTERN_FLOW_INDICATORS = /[,\[\]{}]/;
var PATTERN_TAG_HANDLE = /^(?:!|!!|![0-9A-Za-z-]+!)$/;
var NS_URI_CHAR = String.raw`(?:%[0-9A-Fa-f]{2}|[0-9A-Za-z\-#;/?:@&=+$,_.!~*'()\[\]])`;
var NS_TAG_CHAR = String.raw`(?:%[0-9A-Fa-f]{2}|[0-9A-Za-z\-#;/?:@&=+$.~*'()_])`;
var PATTERN_TAG_URI = new RegExp(`^(?:${NS_URI_CHAR})*$`);
var PATTERN_TAG_SUFFIX = new RegExp(`^(?:${NS_TAG_CHAR})+$`);
var PATTERN_TAG_PREFIX = new RegExp(`^(?:!(?:${NS_URI_CHAR})*|${NS_TAG_CHAR}(?:${NS_URI_CHAR})*)$`);
var DEFAULT_PARSER_OPTIONS = {
  filename: "",
  maxDepth: 100
};
function addDocumentEvent(state, explicitStart, explicitEnd) {
  state.events.push({
    type: EVENT_ID.DOCUMENT,
    explicitStart,
    explicitEnd,
    directives: state.directives
  });
}
function addSequenceEvent(state, start, anchorStart, anchorEnd, tagStart, tagEnd, style) {
  state.events.push({
    type: EVENT_ID.SEQUENCE,
    start,
    anchorStart,
    anchorEnd,
    tagStart,
    tagEnd,
    style
  });
}
function addMappingEvent(state, start, anchorStart, anchorEnd, tagStart, tagEnd, style) {
  state.events.push({
    type: EVENT_ID.MAPPING,
    start,
    anchorStart,
    anchorEnd,
    tagStart,
    tagEnd,
    style
  });
}
function insertFlowPairMappingEvent(state, snapshot) {
  state.events.splice(snapshot.eventsLength, 0, {
    type: EVENT_ID.MAPPING,
    start: snapshot.position,
    anchorStart: NO_RANGE$1,
    anchorEnd: NO_RANGE$1,
    tagStart: NO_RANGE$1,
    tagEnd: NO_RANGE$1,
    style: COLLECTION_STYLE.FLOW
  });
}
function addScalarEvent(state, valueStart, valueEnd, anchorStart, anchorEnd, tagStart, tagEnd, style, chomping = CHOMPING_MODE.CLIP, indent = -1, fast = false) {
  state.events.push({
    type: EVENT_ID.SCALAR,
    valueStart,
    valueEnd,
    anchorStart,
    anchorEnd,
    tagStart,
    tagEnd,
    style,
    chomping,
    indent,
    fast
  });
}
function addAliasEvent(state, anchorStart, anchorEnd) {
  state.events.push({
    type: EVENT_ID.ALIAS,
    anchorStart,
    anchorEnd
  });
}
function addPopEvent(state) {
  state.events.push({ type: EVENT_ID.POP });
}
function addEmptyScalarEvent(state) {
  addScalarEvent(state, NO_RANGE$1, NO_RANGE$1, NO_RANGE$1, NO_RANGE$1, NO_RANGE$1, NO_RANGE$1, SCALAR_STYLE.PLAIN);
}
function emptyProperties() {
  return {
    anchorStart: NO_RANGE$1,
    anchorEnd: NO_RANGE$1,
    tagStart: NO_RANGE$1,
    tagEnd: NO_RANGE$1
  };
}
function snapshotState(state) {
  return {
    position: state.position,
    line: state.line,
    lineStart: state.lineStart,
    lineIndent: state.lineIndent,
    firstTabInLine: state.firstTabInLine,
    eventsLength: state.events.length
  };
}
function restoreState(state, snapshot) {
  state.position = snapshot.position;
  state.line = snapshot.line;
  state.lineStart = snapshot.lineStart;
  state.lineIndent = snapshot.lineIndent;
  state.firstTabInLine = snapshot.firstTabInLine;
  state.events.length = snapshot.eventsLength;
}
function throwError(state, message) {
  YAMLException.throwAt(state.input.slice(0, state.length), state.position, message, state.filename);
}
function isEol(c) {
  return c === 10 || c === 13;
}
function isWhiteSpace(c) {
  return c === 9 || c === 32;
}
function isWsOrEol(c) {
  return isWhiteSpace(c) || isEol(c);
}
function isWsOrEolOrEnd(c) {
  return c === 0 || isWsOrEol(c);
}
function isFlowIndicator(c) {
  return c === 44 || c === 91 || c === 93 || c === 123 || c === 125;
}
function fromDecimalCode(c) {
  return c >= 48 && c <= 57 ? c - 48 : -1;
}
function fromHexCode(c) {
  if (c >= 48 && c <= 57) return c - 48;
  const lc = c | 32;
  if (lc >= 97 && lc <= 102) return lc - 97 + 10;
  return -1;
}
function escapedHexLen(c) {
  if (c === 120) return 2;
  if (c === 117) return 4;
  if (c === 85) return 8;
  return 0;
}
function isSimpleEscape(c) {
  return c === 48 || c === 97 || c === 98 || c === 116 || c === 9 || c === 110 || c === 118 || c === 102 || c === 114 || c === 101 || c === 32 || c === 34 || c === 47 || c === 92 || c === 78 || c === 95 || c === 76 || c === 80;
}
function consumeLineBreak(state) {
  if (state.input.charCodeAt(state.position) === 10) state.position++;
  else {
    state.position++;
    if (state.input.charCodeAt(state.position) === 10) state.position++;
  }
  state.line++;
  state.lineStart = state.position;
  state.lineIndent = 0;
  state.firstTabInLine = -1;
}
function skipSeparationSpace(state, allowComments) {
  let lineBreaks = 0;
  let ch = state.input.charCodeAt(state.position);
  let hasSeparation = state.position === state.lineStart || isWsOrEol(state.input.charCodeAt(state.position - 1));
  while (ch !== 0) {
    while (isWhiteSpace(ch)) {
      hasSeparation = true;
      if (ch === 9 && state.firstTabInLine === -1) state.firstTabInLine = state.position;
      ch = state.input.charCodeAt(++state.position);
    }
    if (allowComments && hasSeparation && ch === 35) do
      ch = state.input.charCodeAt(++state.position);
    while (!isEol(ch) && ch !== 0);
    if (!isEol(ch)) break;
    consumeLineBreak(state);
    lineBreaks++;
    hasSeparation = true;
    ch = state.input.charCodeAt(state.position);
    while (ch === 32) {
      state.lineIndent++;
      ch = state.input.charCodeAt(++state.position);
    }
  }
  return lineBreaks;
}
function testDocumentSeparator(state, position = state.position) {
  const ch = state.input.charCodeAt(position);
  if ((ch === 45 || ch === 46) && ch === state.input.charCodeAt(position + 1) && ch === state.input.charCodeAt(position + 2)) {
    const following = state.input.charCodeAt(position + 3);
    return following === 0 || isWsOrEol(following);
  }
  return false;
}
function skipByteOrderMark(state) {
  if (state.position === state.lineStart && state.input.charCodeAt(state.position) === 65279) {
    state.position++;
    state.lineStart = state.position;
  }
}
function testDocumentBoundary(state) {
  if (state.position !== state.lineStart) return false;
  if (testDocumentSeparator(state)) return true;
  if (state.input.charCodeAt(state.position) !== 65279) return false;
  const snapshot = snapshotState(state);
  skipByteOrderMark(state);
  skipSeparationSpace(state, true);
  const ch = state.input.charCodeAt(state.position);
  const result = state.position === state.lineStart && (ch === 37 || ch === 45 && testDocumentSeparator(state));
  restoreState(state, snapshot);
  return result;
}
function skipUntilLineEnd(state) {
  let ch = state.input.charCodeAt(state.position);
  while (ch !== 0 && !isEol(ch)) ch = state.input.charCodeAt(++state.position);
}
function checkPrintable(state, start, end) {
  const match = PATTERN_NON_PRINTABLE.exec(state.input.slice(start, end));
  if (match !== null) {
    state.position = start + match.index + match[0].length - 1;
    throwError(state, "the stream contains non-printable characters");
  }
}
function readTagProperty(state, props, inFlow) {
  if (state.input.charCodeAt(state.position) !== 33) return false;
  if (props.tagStart !== NO_RANGE$1) throwError(state, "duplication of a tag property");
  const start = state.position;
  let isVerbatim = false;
  let isNamed = false;
  let tagHandle = "!";
  let ch = state.input.charCodeAt(++state.position);
  if (ch === 60) {
    isVerbatim = true;
    ch = state.input.charCodeAt(++state.position);
  } else if (ch === 33) {
    isNamed = true;
    tagHandle = "!!";
    ch = state.input.charCodeAt(++state.position);
  }
  let suffixStart = state.position;
  let tagName;
  if (isVerbatim) {
    while (ch !== 0 && ch !== 62) ch = state.input.charCodeAt(++state.position);
    if (ch !== 62) throwError(state, "unexpected end of the stream within a verbatim tag");
    tagName = state.input.slice(suffixStart, state.position);
    state.position++;
  } else {
    while (ch !== 0 && !isWsOrEol(ch) && !(inFlow && isFlowIndicator(ch))) {
      if (ch === 33) {
        if (!isNamed) {
          tagHandle = state.input.slice(suffixStart - 1, state.position + 1);
          if (!PATTERN_TAG_HANDLE.test(tagHandle)) throwError(state, "named tag handle cannot contain such characters");
          isNamed = true;
          suffixStart = state.position + 1;
        } else throwError(state, "tag suffix cannot contain exclamation marks");
      }
      ch = state.input.charCodeAt(++state.position);
    }
    tagName = state.input.slice(suffixStart, state.position);
    if (PATTERN_FLOW_INDICATORS.test(tagName)) throwError(state, "tag suffix cannot contain flow indicator characters");
  }
  if (tagName && !(isVerbatim ? PATTERN_TAG_URI.test(tagName) : PATTERN_TAG_SUFFIX.test(tagName))) throwError(state, `tag name cannot contain such characters: ${tagName}`);
  if (!isVerbatim && tagHandle !== "!" && tagHandle !== "!!" && !HAS_OWN.call(state.tagHandlers, tagHandle)) throwError(state, `undeclared tag handle "${tagHandle}"`);
  props.tagStart = start;
  props.tagEnd = state.position;
  return true;
}
function readAnchorProperty(state, props) {
  if (state.input.charCodeAt(state.position) !== 38) return false;
  if (props.anchorStart !== NO_RANGE$1) throwError(state, "duplication of an anchor property");
  state.position++;
  const start = state.position;
  while (state.input.charCodeAt(state.position) !== 0 && !isWsOrEol(state.input.charCodeAt(state.position)) && !isFlowIndicator(state.input.charCodeAt(state.position))) state.position++;
  if (state.position === start) throwError(state, "name of an anchor node must contain at least one character");
  props.anchorStart = start;
  props.anchorEnd = state.position;
  return true;
}
function readAlias(state, props) {
  if (state.input.charCodeAt(state.position) !== 42) return false;
  if (props.anchorStart !== NO_RANGE$1 || props.tagStart !== NO_RANGE$1) throwError(state, "alias node should not have any properties");
  state.position++;
  const start = state.position;
  while (state.input.charCodeAt(state.position) !== 0 && !isWsOrEol(state.input.charCodeAt(state.position)) && !isFlowIndicator(state.input.charCodeAt(state.position))) state.position++;
  if (state.position === start) throwError(state, "name of an alias node must contain at least one character");
  addAliasEvent(state, start, state.position);
  return true;
}
function readFlowScalarBreak(state, nodeIndent) {
  skipSeparationSpace(state, false);
  if (state.lineIndent < nodeIndent) throwError(state, "deficient indentation");
}
function readSingleQuotedScalar(state, nodeIndent, props) {
  if (state.input.charCodeAt(state.position) !== 39) return false;
  state.position++;
  const start = state.position;
  let simple = true;
  while (state.input.charCodeAt(state.position) !== 0) {
    const ch = state.input.charCodeAt(state.position);
    if (ch === 39) {
      if (state.input.charCodeAt(state.position + 1) === 39) {
        simple = false;
        state.position += 2;
        continue;
      }
      const end = state.position;
      state.position++;
      addScalarEvent(state, start, end, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, SCALAR_STYLE.SINGLE_QUOTED, CHOMPING_MODE.CLIP, -1, simple);
      return true;
    }
    if (isEol(ch)) {
      simple = false;
      readFlowScalarBreak(state, nodeIndent);
    } else if (state.position === state.lineStart && testDocumentSeparator(state)) throwError(state, "unexpected end of the document within a single quoted scalar");
    else if (ch !== 9 && ch < 32) throwError(state, "expected valid JSON character");
    else state.position++;
  }
  throwError(state, "unexpected end of the stream within a single quoted scalar");
}
function readDoubleQuotedScalar(state, nodeIndent, props) {
  if (state.input.charCodeAt(state.position) !== 34) return false;
  state.position++;
  const start = state.position;
  let simple = true;
  while (state.input.charCodeAt(state.position) !== 0) {
    const ch = state.input.charCodeAt(state.position);
    if (ch === 34) {
      const end = state.position;
      state.position++;
      addScalarEvent(state, start, end, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, SCALAR_STYLE.DOUBLE_QUOTED, CHOMPING_MODE.CLIP, -1, simple);
      return true;
    }
    if (ch === 92) {
      simple = false;
      const escapeStart = state.position;
      const escaped = state.input.charCodeAt(++state.position);
      if (isEol(escaped)) readFlowScalarBreak(state, nodeIndent);
      else if (isSimpleEscape(escaped)) state.position++;
      else {
        let hexLength = escapedHexLen(escaped);
        let codePoint = 0;
        if (hexLength === 0) throwError(state, "unknown escape sequence");
        while (hexLength-- > 0) {
          state.position++;
          const digit = fromHexCode(state.input.charCodeAt(state.position));
          if (digit < 0) throwError(state, "expected hexadecimal character");
          codePoint = codePoint * 16 + digit;
        }
        if (codePoint > 1114111) {
          state.position = escapeStart;
          throwError(state, "expected a valid Unicode code point");
        }
        state.position++;
      }
    } else if (isEol(ch)) {
      simple = false;
      readFlowScalarBreak(state, nodeIndent);
    } else if (state.position === state.lineStart && testDocumentSeparator(state)) throwError(state, "unexpected end of the document within a double quoted scalar");
    else if (ch !== 9 && ch < 32) throwError(state, "expected valid JSON character");
    else state.position++;
  }
  throwError(state, "unexpected end of the stream within a double quoted scalar");
}
function readBlockScalar(state, parentIndent, props) {
  const ch = state.input.charCodeAt(state.position);
  let chomping = CHOMPING_MODE.CLIP;
  let indent = -1;
  let detectedIndent = false;
  if (ch !== 124 && ch !== 62) return false;
  const style = ch === 124 ? SCALAR_STYLE.LITERAL_BLOCK : SCALAR_STYLE.FOLDED_BLOCK;
  state.position++;
  while (state.input.charCodeAt(state.position) !== 0) {
    const current = state.input.charCodeAt(state.position);
    const digit = fromDecimalCode(current);
    if (current === 43 || current === 45) {
      if (chomping !== CHOMPING_MODE.CLIP) throwError(state, "repeat of a chomping mode identifier");
      chomping = current === 43 ? CHOMPING_MODE.KEEP : CHOMPING_MODE.STRIP;
      state.position++;
    } else if (digit >= 0) {
      if (digit === 0) throwError(state, "bad explicit indentation width of a block scalar; it cannot be less than one");
      if (detectedIndent) throwError(state, "repeat of an indentation width identifier");
      indent = parentIndent + digit - 1;
      detectedIndent = true;
      state.position++;
    } else break;
  }
  let hadWhitespace = false;
  while (isWhiteSpace(state.input.charCodeAt(state.position))) {
    hadWhitespace = true;
    state.position++;
  }
  if (hadWhitespace && state.input.charCodeAt(state.position) === 35) skipUntilLineEnd(state);
  if (isEol(state.input.charCodeAt(state.position))) consumeLineBreak(state);
  else if (state.input.charCodeAt(state.position) !== 0) throwError(state, "a line break is expected");
  let contentIndent = detectedIndent ? indent : -1;
  let maxLeadingIndent = 0;
  const valueStart = state.position;
  let valueEnd = state.position;
  while (state.input.charCodeAt(state.position) !== 0) {
    const linePosition = state.position;
    let column = 0;
    while (state.input.charCodeAt(linePosition + column) === 32) column++;
    const first = state.input.charCodeAt(linePosition + column);
    if (first === 0) {
      if (contentIndent >= 0) {
        if (column > contentIndent) valueEnd = linePosition + column;
      } else if (column > 0) valueEnd = linePosition + column;
      break;
    }
    if (testDocumentBoundary(state)) break;
    if (!detectedIndent && contentIndent === -1 && isEol(first)) maxLeadingIndent = Math.max(maxLeadingIndent, column);
    if (!detectedIndent && contentIndent === -1 && !isEol(first)) {
      if (first === 9 && column < parentIndent) {
        state.position = linePosition + column;
        throwError(state, "tab characters must not be used in indentation");
      }
      if (column >= parentIndent && column < maxLeadingIndent) {
        state.position = linePosition + column;
        throwError(state, "bad indentation of a mapping entry");
      }
    }
    if (contentIndent === -1 && first !== 0 && !isEol(first) && column < parentIndent) {
      state.lineIndent = column;
      state.position = linePosition + column;
      break;
    }
    if (!detectedIndent && first !== 0 && !isEol(first) && contentIndent === -1) contentIndent = column;
    const requiredIndent = contentIndent === -1 ? parentIndent + 1 : contentIndent;
    if (first !== 0 && !isEol(first) && column < requiredIndent) {
      state.lineIndent = column;
      state.position = linePosition + column;
      break;
    }
    skipUntilLineEnd(state);
    valueEnd = state.position;
    if (isEol(state.input.charCodeAt(state.position))) {
      consumeLineBreak(state);
      valueEnd = state.position;
    }
  }
  checkPrintable(state, valueStart, valueEnd);
  addScalarEvent(state, valueStart, valueEnd, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, style, chomping, contentIndent);
  return true;
}
function canStartPlainScalar(state, nodeContext) {
  const ch = state.input.charCodeAt(state.position);
  const inFlow = nodeContext === CONTEXT_FLOW_IN;
  if (ch === 0 || isWsOrEol(ch) || ch === 35 || ch === 38 || ch === 42 || ch === 33 || ch === 124 || ch === 62 || ch === 39 || ch === 34 || ch === 37 || ch === 64 || ch === 96 || isFlowIndicator(ch)) return false;
  if (ch === 63 || ch === 45) {
    const following = state.input.charCodeAt(state.position + 1);
    if (isWsOrEolOrEnd(following) || inFlow && isFlowIndicator(following)) return false;
  }
  return true;
}
function readPlainScalar(state, nodeIndent, nodeContext, props) {
  if (!canStartPlainScalar(state, nodeContext)) return false;
  const start = state.position;
  let end = state.position;
  let ch = state.input.charCodeAt(state.position);
  const inFlow = nodeContext === CONTEXT_FLOW_IN;
  let multiline = false;
  while (ch !== 0) {
    if (testDocumentBoundary(state)) break;
    if (ch === 58) {
      const following = state.input.charCodeAt(state.position + 1);
      if (isWsOrEolOrEnd(following) || inFlow && isFlowIndicator(following)) break;
    } else if (ch === 35) {
      if (isWsOrEol(state.input.charCodeAt(state.position - 1))) break;
    } else if (inFlow && isFlowIndicator(ch)) break;
    else if (isEol(ch)) {
      const savedPosition = state.position;
      const savedLine = state.line;
      const savedLineStart = state.lineStart;
      const savedLineIndent = state.lineIndent;
      skipSeparationSpace(state, false);
      if (state.lineIndent >= nodeIndent) {
        multiline = true;
        ch = state.input.charCodeAt(state.position);
        continue;
      }
      state.position = savedPosition;
      state.line = savedLine;
      state.lineStart = savedLineStart;
      state.lineIndent = savedLineIndent;
      break;
    }
    if (!isWhiteSpace(ch)) end = state.position + 1;
    ch = state.input.charCodeAt(++state.position);
  }
  if (end === start) return false;
  checkPrintable(state, start, end);
  addScalarEvent(state, start, end, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, SCALAR_STYLE.PLAIN, CHOMPING_MODE.CLIP, -1, !multiline);
  return true;
}
function skipFlowSeparationSpace(state, nodeIndent) {
  const startLine = state.line;
  skipSeparationSpace(state, true);
  if (state.line > startLine && state.lineIndent < nodeIndent || state.firstTabInLine !== -1 && state.lineIndent < nodeIndent) throwError(state, "deficient indentation");
}
function readFlowCollection(state, nodeIndent, props) {
  const ch = state.input.charCodeAt(state.position);
  const isMapping = ch === 123;
  const start = state.position;
  let readNext = true;
  if (ch !== 91 && ch !== 123) return false;
  const terminator = isMapping ? 125 : 93;
  if (isMapping) addMappingEvent(state, start, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, COLLECTION_STYLE.FLOW);
  else addSequenceEvent(state, start, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, COLLECTION_STYLE.FLOW);
  state.position++;
  while (state.input.charCodeAt(state.position) !== 0) {
    skipFlowSeparationSpace(state, nodeIndent);
    let ch2 = state.input.charCodeAt(state.position);
    if (ch2 === terminator) {
      state.position++;
      addPopEvent(state);
      return true;
    } else if (!readNext) throwError(state, "missed comma between flow collection entries");
    else if (ch2 === 44) throwError(state, "expected the node content, but found ','");
    let isPair = false;
    let isExplicitPair = false;
    if (ch2 === 63 && isWsOrEol(state.input.charCodeAt(state.position + 1))) {
      isPair = isExplicitPair = true;
      state.position += 1;
      skipFlowSeparationSpace(state, nodeIndent);
    }
    const entryLine = state.line;
    const entryStart = snapshotState(state);
    const keyWasRead = parseNode(state, nodeIndent, CONTEXT_FLOW_IN, false, true);
    skipFlowSeparationSpace(state, nodeIndent);
    ch2 = state.input.charCodeAt(state.position);
    if ((isMapping || isExplicitPair || state.line === entryLine) && ch2 === 58) {
      isPair = true;
      state.position++;
      skipFlowSeparationSpace(state, nodeIndent);
      if (!isMapping) {
        insertFlowPairMappingEvent(state, entryStart);
        if (!keyWasRead) addEmptyScalarEvent(state);
      } else if (!keyWasRead) addEmptyScalarEvent(state);
      if (!parseNode(state, nodeIndent, CONTEXT_FLOW_IN, false, true)) addEmptyScalarEvent(state);
      skipFlowSeparationSpace(state, nodeIndent);
      if (!isMapping) addPopEvent(state);
    } else if (isMapping && isPair) {
      if (!keyWasRead) addEmptyScalarEvent(state);
      addEmptyScalarEvent(state);
    } else if (isMapping) addEmptyScalarEvent(state);
    else if (isPair) {
      insertFlowPairMappingEvent(state, entryStart);
      if (!keyWasRead) addEmptyScalarEvent(state);
      addEmptyScalarEvent(state);
      addPopEvent(state);
    }
    ch2 = state.input.charCodeAt(state.position);
    if (ch2 === 44) {
      readNext = true;
      state.position++;
    } else readNext = false;
  }
  throwError(state, "unexpected end of the stream within a flow collection");
}
function readBlockSequence(state, nodeIndent, props) {
  if (state.firstTabInLine !== -1 || state.input.charCodeAt(state.position) !== 45 || !isWsOrEolOrEnd(state.input.charCodeAt(state.position + 1))) return false;
  addSequenceEvent(state, state.position, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, COLLECTION_STYLE.BLOCK);
  while (state.input.charCodeAt(state.position) === 45 && isWsOrEolOrEnd(state.input.charCodeAt(state.position + 1))) {
    if (state.firstTabInLine !== -1) {
      state.position = state.firstTabInLine;
      throwError(state, "tab characters must not be used in indentation");
    }
    const entryLine = state.line;
    state.position++;
    const hadBreak = skipSeparationSpace(state, true) > 0;
    if (state.firstTabInLine !== -1 && state.input.charCodeAt(state.position) === 45 && isWsOrEolOrEnd(state.input.charCodeAt(state.position + 1))) throwError(state, "bad indentation of a sequence entry");
    if (hadBreak && state.lineIndent <= nodeIndent) addEmptyScalarEvent(state);
    else parseNode(state, nodeIndent, CONTEXT_BLOCK_IN, false, true);
    skipSeparationSpace(state, true);
    if (state.lineIndent < nodeIndent || state.position >= state.length) break;
    if (state.lineIndent > nodeIndent) throwError(state, "bad indentation of a sequence entry");
    if (state.line === entryLine && state.input.charCodeAt(state.position) === 45 && isWsOrEolOrEnd(state.input.charCodeAt(state.position + 1))) throwError(state, "bad indentation of a sequence entry");
  }
  addPopEvent(state);
  return true;
}
function readBlockMapping(state, nodeIndent, flowIndent, props) {
  let atExplicitKey = false;
  let detected = false;
  let mappingOpened = false;
  let pendingExplicitKey = false;
  if (state.firstTabInLine !== -1) return false;
  let ch = state.input.charCodeAt(state.position);
  while (ch !== 0) {
    if (!atExplicitKey && state.firstTabInLine !== -1) {
      state.position = state.firstTabInLine;
      throwError(state, "tab characters must not be used in indentation");
    }
    const following = state.input.charCodeAt(state.position + 1);
    const entryLine = state.line;
    if ((ch === 63 || ch === 58) && isWsOrEolOrEnd(following)) {
      if (!mappingOpened) {
        addMappingEvent(state, state.position, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, COLLECTION_STYLE.BLOCK);
        mappingOpened = true;
      }
      if (ch === 63) {
        if (atExplicitKey) addEmptyScalarEvent(state);
        detected = true;
        atExplicitKey = true;
      } else if (atExplicitKey) atExplicitKey = false;
      else {
        addEmptyScalarEvent(state);
        detected = true;
        atExplicitKey = false;
      }
      state.position += 1;
      pendingExplicitKey = true;
    } else {
      if (atExplicitKey) {
        addEmptyScalarEvent(state);
        atExplicitKey = false;
      }
      const beforeKey = snapshotState(state);
      if (!parseNode(state, flowIndent, CONTEXT_FLOW_OUT, false, true)) break;
      if (state.line === entryLine) {
        ch = state.input.charCodeAt(state.position);
        while (isWhiteSpace(ch)) ch = state.input.charCodeAt(++state.position);
        if (ch === 58) {
          ch = state.input.charCodeAt(++state.position);
          if (!isWsOrEolOrEnd(ch)) throwError(state, "a whitespace character is expected after the key-value separator within a block mapping");
          if (!mappingOpened) {
            state.events.splice(beforeKey.eventsLength, 0, {
              type: EVENT_ID.MAPPING,
              start: beforeKey.position,
              anchorStart: props.anchorStart,
              anchorEnd: props.anchorEnd,
              tagStart: props.tagStart,
              tagEnd: props.tagEnd,
              style: COLLECTION_STYLE.BLOCK
            });
            mappingOpened = true;
          }
          detected = true;
          atExplicitKey = false;
          pendingExplicitKey = false;
        } else if (detected) throwError(state, "expected ':' after a mapping key");
        else {
          if (props.anchorStart !== NO_RANGE$1 || props.tagStart !== NO_RANGE$1) {
            restoreState(state, beforeKey);
            return false;
          }
          return true;
        }
      } else if (detected) throwError(state, "can not read a block mapping entry; a multiline key may not be an implicit key");
      else {
        if (props.anchorStart !== NO_RANGE$1 || props.tagStart !== NO_RANGE$1) {
          restoreState(state, beforeKey);
          return false;
        }
        return true;
      }
    }
    if (parseNode(state, nodeIndent, CONTEXT_BLOCK_OUT, true, pendingExplicitKey)) pendingExplicitKey = false;
    if (!atExplicitKey) {
      if (pendingExplicitKey) {
        addEmptyScalarEvent(state);
        pendingExplicitKey = false;
      }
    }
    skipSeparationSpace(state, true);
    ch = state.input.charCodeAt(state.position);
    if ((state.line === entryLine || state.lineIndent > nodeIndent) && ch !== 0) throwError(state, "bad indentation of a mapping entry");
    else if (state.lineIndent < nodeIndent) break;
  }
  if (!detected) return false;
  if (atExplicitKey) addEmptyScalarEvent(state);
  if (mappingOpened) addPopEvent(state);
  return true;
}
function parseNode(state, parentIndent, nodeContext, allowToSeek, allowCompact, allowPropertyMapping = true) {
  if (state.depth >= state.maxDepth) throwError(state, `nesting exceeded maxDepth (${state.maxDepth})`);
  state.depth++;
  let indentStatus = 1;
  let atNewLine = false;
  let hasContent = false;
  let propertyStart = null;
  const props = emptyProperties();
  let allowBlockScalars = nodeContext === CONTEXT_BLOCK_OUT || nodeContext === CONTEXT_BLOCK_IN;
  let allowBlockCollections = allowBlockScalars;
  const allowBlockStyles = allowBlockScalars;
  if (allowToSeek && skipSeparationSpace(state, true)) {
    atNewLine = true;
    if (state.lineIndent > parentIndent) indentStatus = 1;
    else if (state.lineIndent === parentIndent) indentStatus = 0;
    else indentStatus = -1;
  }
  if (indentStatus === 1) while (true) {
    const ch = state.input.charCodeAt(state.position);
    if (ch !== 33 && ch !== 38) break;
    if (atNewLine && indentStatus !== 1) break;
    if (atNewLine && allowBlockStyles && (props.tagStart !== NO_RANGE$1 || props.anchorStart !== NO_RANGE$1)) {
      const fallbackState = snapshotState(state);
      const flowIndent = parentIndent + 1;
      if (readBlockMapping(state, state.position - state.lineStart, flowIndent, props) && state.events[fallbackState.eventsLength]?.type === EVENT_ID.MAPPING) {
        state.depth--;
        return true;
      }
      restoreState(state, fallbackState);
    }
    if (atNewLine && (ch === 33 && props.tagStart !== NO_RANGE$1 || ch === 38 && props.anchorStart !== NO_RANGE$1)) break;
    const propertyState = snapshotState(state);
    if (!readTagProperty(state, props, nodeContext === CONTEXT_FLOW_IN) && !readAnchorProperty(state, props)) break;
    if (propertyStart === null) propertyStart = propertyState;
    if (skipSeparationSpace(state, true)) {
      atNewLine = true;
      allowBlockCollections = allowBlockStyles;
      if (state.lineIndent > parentIndent) indentStatus = 1;
      else if (state.lineIndent === parentIndent) indentStatus = 0;
      else indentStatus = -1;
    } else allowBlockCollections = false;
  }
  if (allowBlockCollections) allowBlockCollections = atNewLine || allowCompact;
  if (indentStatus === 1 || nodeContext === CONTEXT_BLOCK_OUT) {
    const flowIndent = nodeContext === CONTEXT_FLOW_IN || nodeContext === CONTEXT_FLOW_OUT ? parentIndent : parentIndent + 1;
    const blockIndent = state.position - state.lineStart;
    if (indentStatus === 1) {
      if (allowBlockCollections && (readBlockSequence(state, blockIndent, props) || readBlockMapping(state, blockIndent, flowIndent, props)) || readFlowCollection(state, flowIndent, props)) hasContent = true;
      else {
        const ch = state.input.charCodeAt(state.position);
        if (propertyStart !== null && allowPropertyMapping && allowBlockStyles && !allowBlockCollections && ch !== 124 && ch !== 62) {
          const fallbackState = snapshotState(state);
          const propertyIndent = propertyStart.position - propertyStart.lineStart;
          restoreState(state, propertyStart);
          if (readBlockMapping(state, propertyIndent, flowIndent, emptyProperties()) && state.events[fallbackState.eventsLength]?.type === EVENT_ID.MAPPING) hasContent = true;
          else restoreState(state, fallbackState);
        }
        if (!hasContent && (allowBlockScalars && readBlockScalar(state, flowIndent, props) || readSingleQuotedScalar(state, flowIndent, props) || readDoubleQuotedScalar(state, flowIndent, props) || readAlias(state, props) || readPlainScalar(state, flowIndent, nodeContext, props))) hasContent = true;
      }
    } else if (indentStatus === 0) hasContent = allowBlockCollections && readBlockSequence(state, blockIndent, props);
  }
  allowBlockScalars = allowBlockScalars && !hasContent;
  if (!hasContent && (props.anchorStart !== NO_RANGE$1 || props.tagStart !== NO_RANGE$1 || allowBlockScalars)) {
    addScalarEvent(state, NO_RANGE$1, NO_RANGE$1, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, SCALAR_STYLE.PLAIN);
    hasContent = true;
  }
  state.depth--;
  return hasContent || props.anchorStart !== NO_RANGE$1 || props.tagStart !== NO_RANGE$1;
}
function readDirective(state) {
  if (state.lineIndent > 0 || state.input.charCodeAt(state.position) !== 37) return false;
  state.position++;
  const nameStart = state.position;
  while (state.input.charCodeAt(state.position) !== 0 && !isWsOrEol(state.input.charCodeAt(state.position))) state.position++;
  const name = state.input.slice(nameStart, state.position);
  const args = [];
  if (name.length === 0) throwError(state, "directive name must not be less than one character in length");
  while (state.input.charCodeAt(state.position) !== 0 && !isEol(state.input.charCodeAt(state.position))) {
    while (isWhiteSpace(state.input.charCodeAt(state.position))) state.position++;
    if (state.input.charCodeAt(state.position) === 35 || isEol(state.input.charCodeAt(state.position)) || state.input.charCodeAt(state.position) === 0) break;
    const start = state.position;
    while (state.input.charCodeAt(state.position) !== 0 && !isWsOrEol(state.input.charCodeAt(state.position))) state.position++;
    args.push(state.input.slice(start, state.position));
  }
  if (isEol(state.input.charCodeAt(state.position))) consumeLineBreak(state);
  if (name === "YAML") {
    if (state.directives.some((directive) => directive.kind === "yaml")) throwError(state, "duplication of %YAML directive");
    if (args.length !== 1) throwError(state, "YAML directive accepts exactly one argument");
    const match = /^([0-9]+)\.([0-9]+)$/.exec(args[0]);
    if (match === null) throwError(state, "ill-formed argument of the YAML directive");
    if (parseInt(match[1], 10) !== 1) throwError(state, "unacceptable YAML version of the document");
    state.directives.push({
      kind: "yaml",
      version: args[0]
    });
  } else if (name === "TAG") {
    if (args.length !== 2) throwError(state, "TAG directive accepts exactly two arguments");
    const [handle, prefix] = args;
    if (!PATTERN_TAG_HANDLE.test(handle)) throwError(state, "ill-formed tag handle (first argument) of the TAG directive");
    if (HAS_OWN.call(state.tagHandlers, handle)) throwError(state, `there is a previously declared suffix for "${handle}" tag handle`);
    if (!PATTERN_TAG_PREFIX.test(prefix)) throwError(state, "ill-formed tag prefix (second argument) of the TAG directive");
    state.tagHandlers[handle] = prefix;
    state.directives.push({
      kind: "tag",
      handle,
      prefix
    });
  }
  return true;
}
function readDocument(state) {
  state.directives = [];
  state.tagHandlers = /* @__PURE__ */ Object.create(null);
  let hasDirectives = false;
  skipSeparationSpace(state, true);
  while (readDirective(state)) {
    hasDirectives = true;
    skipSeparationSpace(state, true);
  }
  let explicitStart = false;
  let explicitEnd = false;
  let allowCompact = true;
  if (state.lineIndent === 0 && state.input.charCodeAt(state.position) === 45 && state.input.charCodeAt(state.position + 1) === 45 && state.input.charCodeAt(state.position + 2) === 45 && isWsOrEolOrEnd(state.input.charCodeAt(state.position + 3))) {
    explicitStart = true;
    const markerLine = state.line;
    state.position += 3;
    skipSeparationSpace(state, true);
    allowCompact = state.line > markerLine;
  } else if (hasDirectives) throwError(state, "directives end mark is expected");
  const documentEventIndex = state.events.length;
  if (!explicitStart && state.position === state.lineStart && state.input.charCodeAt(state.position) === 46 && testDocumentSeparator(state)) {
    const markerLine = state.line;
    state.position += 3;
    skipSeparationSpace(state, true);
    if (state.line === markerLine && state.position < state.length) throwError(state, "end of the stream or a document separator is expected");
    return;
  }
  addDocumentEvent(state, explicitStart, false);
  if (!parseNode(state, state.lineIndent - 1, CONTEXT_BLOCK_OUT, false, allowCompact, allowCompact)) addEmptyScalarEvent(state);
  skipSeparationSpace(state, true);
  if (state.position === state.lineStart && testDocumentSeparator(state)) {
    explicitEnd = state.input.charCodeAt(state.position) === 46;
    if (explicitEnd) {
      const markerLine = state.line;
      state.position += 3;
      skipSeparationSpace(state, true);
      if (state.line === markerLine && state.position < state.length) throwError(state, "end of the stream or a document separator is expected");
    }
  }
  const documentEvent = state.events[documentEventIndex];
  if (documentEvent?.type === EVENT_ID.DOCUMENT) documentEvent.explicitEnd = explicitEnd;
  addPopEvent(state);
  if (!explicitEnd && state.position < state.length && !testDocumentBoundary(state)) throwError(state, "end of the stream or a document separator is expected");
}
function parseEvents(input, options) {
  const length = input.length;
  const state = {
    ...DEFAULT_PARSER_OPTIONS,
    ...options,
    input: `${input}\0`,
    length,
    position: 0,
    line: 0,
    lineStart: 0,
    lineIndent: 0,
    firstTabInLine: -1,
    depth: 0,
    directives: [],
    tagHandlers: /* @__PURE__ */ Object.create(null),
    events: []
  };
  const nullpos = input.indexOf("\0");
  if (nullpos !== -1) YAMLException.throwAt(input, nullpos, "null byte is not allowed in input", state.filename);
  while (state.position < state.length) {
    skipByteOrderMark(state);
    skipSeparationSpace(state, true);
    if (state.position >= state.length) break;
    const documentStart = state.position;
    readDocument(state);
    if (state.position === documentStart)
      throwError(state, "can not read a document");
  }
  return state.events;
}
var DEFAULT_LOAD_OPTIONS = {
  ...DEFAULT_PARSER_OPTIONS,
  ...DEFAULT_CONSTRUCTOR_OPTIONS
};
function loadDocuments(input, options = {}) {
  const opts = {
    ...DEFAULT_LOAD_OPTIONS,
    ...options
  };
  const source = String(input);
  const PARSER_OPT_KEYS = Object.keys(DEFAULT_PARSER_OPTIONS);
  const CONSTRUCTOR_OPT_KEYS = Object.keys(DEFAULT_CONSTRUCTOR_OPTIONS);
  return constructFromEvents(parseEvents(source, pick(opts, PARSER_OPT_KEYS)), {
    ...pick(opts, CONSTRUCTOR_OPT_KEYS),
    source
  });
}
function load(input, options) {
  const documents = loadDocuments(input, options);
  if (documents.length === 0) throw new YAMLException("expected a document, but the input is empty");
  if (documents.length === 1) return documents[0];
  throw new YAMLException("expected a single document in the stream, but found more");
}
var INVALID = Symbol("INVALID");
var VISIT_BREAK = Symbol("visit:break");
var VISIT_SKIP = Symbol("visit:skip");
function hasBit(mask, bit) {
  return (mask & 1 << bit) !== 0;
}
var DEFAULT_SCALAR_STYLE_RULES = {
  applyQuoteFlowKeysOption,
  doubleQuoteForInvisibles,
  doubleQuoteWhitespaceOnly,
  applyForceQuotesOption,
  tryLongOrMultilineAsBlock,
  forbidRootBlockScalarWithIndentIndicator,
  quoteInvalidPlain,
  fallbackToDoubleQuoted
};
function _preferredQuotedStyle(layout) {
  if (layout.presenterOptions.quoteStyle === "single" && hasBit(layout.allowedStylesMask, SCALAR_STYLE.SINGLE_QUOTED)) return SCALAR_STYLE.SINGLE_QUOTED;
  return SCALAR_STYLE.DOUBLE_QUOTED;
}
function applyQuoteFlowKeysOption(layout) {
  if (!layout.presenterOptions.quoteFlowKeys) return;
  if (!layout.isKey || !layout.flowOnly || layout.style !== SCALAR_STYLE.PLAIN) return;
  layout.style = SCALAR_STYLE.DOUBLE_QUOTED;
}
function doubleQuoteForInvisibles(layout) {
  if (layout.style === SCALAR_STYLE.PLAIN && /[\t\x7F-\xA0\u2028\u2029\uFEFF\uFFFE\uFFFF]/.test(layout.node.value)) layout.style = SCALAR_STYLE.DOUBLE_QUOTED;
}
function doubleQuoteWhitespaceOnly(layout) {
  if (layout.style === SCALAR_STYLE.PLAIN && /^\s+$/.test(layout.node.value)) layout.style = SCALAR_STYLE.DOUBLE_QUOTED;
}
function applyForceQuotesOption(layout) {
  if (!layout.presenterOptions.forceQuotes) return;
  if (layout.isKey || layout.style !== SCALAR_STYLE.PLAIN) return;
  if (layout.node.tag !== layout.presenterOptions.schema.defaultScalarTag.tagName) return;
  layout.style = layout.node.value.includes("\n") ? SCALAR_STYLE.DOUBLE_QUOTED : _preferredQuotedStyle(layout);
}
function tryLongOrMultilineAsBlock(layout) {
  if (layout.style !== SCALAR_STYLE.PLAIN || layout.isKey) return;
  const value = layout.node.value;
  const multiline = value.indexOf("\n") !== -1;
  if (!hasBit(layout.allowedStylesMask, SCALAR_STYLE.LITERAL_BLOCK)) {
    if (multiline) layout.style = SCALAR_STYLE.DOUBLE_QUOTED;
    return;
  }
  const w = layout.presenterOptions.lineWidth;
  if (w === -1) {
    if (multiline) layout.style = SCALAR_STYLE.LITERAL_BLOCK;
    return;
  }
  const availableWidth = Math.max(Math.min(w, 40), w - layout.shiftOfContent);
  let position = 0;
  let shouldFold = false;
  while (position <= value.length) {
    let lineEnd = value.length;
    const nextLineBreak = value.indexOf("\n", position);
    if (nextLineBreak !== -1) lineEnd = nextLineBreak;
    const line = value.slice(position, lineEnd);
    if (line.length > availableWidth && line[0] !== " " && / [^ \t]/.test(line)) shouldFold = true;
    if (nextLineBreak === -1) break;
    position = nextLineBreak + 1;
  }
  if (shouldFold) layout.style = SCALAR_STYLE.FOLDED_BLOCK;
  else if (multiline) layout.style = SCALAR_STYLE.LITERAL_BLOCK;
}
function forbidRootBlockScalarWithIndentIndicator(layout) {
  if (layout.parent !== null) return;
  if (layout.style !== SCALAR_STYLE.LITERAL_BLOCK && layout.style !== SCALAR_STYLE.FOLDED_BLOCK) return;
  if (/^\n* /.test(layout.node.value)) layout.style = SCALAR_STYLE.DOUBLE_QUOTED;
}
function quoteInvalidPlain(layout) {
  if (layout.style === SCALAR_STYLE.PLAIN && !hasBit(layout.allowedStylesMask, SCALAR_STYLE.PLAIN)) layout.style = _preferredQuotedStyle(layout);
}
function fallbackToDoubleQuoted(layout) {
  if (!hasBit(layout.allowedStylesMask, layout.style)) layout.style = SCALAR_STYLE.DOUBLE_QUOTED;
}
var SRC_C_PRINTABLE = "[\\x09\\x0A\\x0D\\x20-\\x7E\\x85\\xA0-\\uD7FF\\uE000-\\uFFFD\\u{10000}-\\u{10FFFF}]";
var SRC_B_CHAR = "[\\n\\r]";
var SRC_C_BYTE_ORDER_MARK = "\\uFEFF";
var SRC_S_WHITE = "[ \\t]";
var SRC_NB_CHAR = `(?:(?!(?:${SRC_B_CHAR}|${SRC_C_BYTE_ORDER_MARK}))${SRC_C_PRINTABLE})`;
var SRC_NS_CHAR = `(?:(?!${SRC_S_WHITE})${SRC_NB_CHAR})`;
var SRC_NB_JSON = "[\\x09\\x20-\\uD7FF\\uE000-\\uFFFF\\u{10000}-\\u{10FFFF}]";
var SRC_C_INDICATOR = "[-?:,\\[\\]{}#&*!|>'\"%@`]";
var SRC_C_FLOW_INDICATOR = "[,\\[\\]{}]";
var SRC_NS_PLAIN_SAFE_FLOW_OUT = SRC_NS_CHAR;
var SRC_NS_PLAIN_SAFE_FLOW_IN = `(?:(?!${SRC_C_FLOW_INDICATOR})${SRC_NS_CHAR})`;
var SRC_NS_PLAIN_FIRST_FLOW_OUT = `(?:(?:(?!${SRC_C_INDICATOR})${SRC_NS_CHAR})|[?:-](?=${SRC_NS_PLAIN_SAFE_FLOW_OUT}))`;
var SRC_NS_PLAIN_FIRST_FLOW_IN = `(?:(?:(?!${SRC_C_INDICATOR})${SRC_NS_CHAR})|[?:-](?=${SRC_NS_PLAIN_SAFE_FLOW_IN}))`;
var SRC_NS_PLAIN_CHAR_FLOW_OUT = `(?:(?:(?![:#])${SRC_NS_PLAIN_SAFE_FLOW_OUT})|:(?=${SRC_NS_PLAIN_SAFE_FLOW_OUT}))#*`;
var SRC_NS_PLAIN_CHAR_FLOW_IN = `(?:(?:(?![:#])${SRC_NS_PLAIN_SAFE_FLOW_IN})|:(?=${SRC_NS_PLAIN_SAFE_FLOW_IN}))#*`;
var SRC_NB_NS_PLAIN_IN_LINE_FLOW_OUT = `(?:${SRC_S_WHITE}*${SRC_NS_PLAIN_CHAR_FLOW_OUT})*`;
var SRC_NB_NS_PLAIN_IN_LINE_FLOW_IN = `(?:${SRC_S_WHITE}*${SRC_NS_PLAIN_CHAR_FLOW_IN})*`;
var SRC_NS_PLAIN_ONE_LINE_FLOW_OUT = `${SRC_NS_PLAIN_FIRST_FLOW_OUT}#*${SRC_NB_NS_PLAIN_IN_LINE_FLOW_OUT}`;
var SRC_NS_PLAIN_ONE_LINE_FLOW_IN = `${SRC_NS_PLAIN_FIRST_FLOW_IN}#*${SRC_NB_NS_PLAIN_IN_LINE_FLOW_IN}`;
var SRC_NS_PLAIN_ONE_LINE_BLOCK_KEY = SRC_NS_PLAIN_ONE_LINE_FLOW_OUT;
var SRC_NS_PLAIN_ONE_LINE_FLOW_KEY = SRC_NS_PLAIN_ONE_LINE_FLOW_IN;
var SRC_S_NS_PLAIN_NEXT_LINE_FLOW_OUT = `\\n+${SRC_NS_PLAIN_CHAR_FLOW_OUT}${SRC_NB_NS_PLAIN_IN_LINE_FLOW_OUT}`;
var SRC_S_NS_PLAIN_NEXT_LINE_FLOW_IN = `\\n+${SRC_NS_PLAIN_CHAR_FLOW_IN}${SRC_NB_NS_PLAIN_IN_LINE_FLOW_IN}`;
var SRC_NS_PLAIN_MULTI_LINE_FLOW_OUT = `${SRC_NS_PLAIN_ONE_LINE_FLOW_OUT}(?:${SRC_S_NS_PLAIN_NEXT_LINE_FLOW_OUT})*`;
var SRC_NS_PLAIN_MULTI_LINE_FLOW_IN = `${SRC_NS_PLAIN_ONE_LINE_FLOW_IN}(?:${SRC_S_NS_PLAIN_NEXT_LINE_FLOW_IN})*`;
var NS_PLAIN_FLOW_OUT = new RegExp(`^(?:${SRC_NS_PLAIN_MULTI_LINE_FLOW_OUT})$`, "u");
var NS_PLAIN_FLOW_IN = new RegExp(`^(?:${SRC_NS_PLAIN_MULTI_LINE_FLOW_IN})$`, "u");
var NS_PLAIN_BLOCK_KEY = new RegExp(`^(?:${SRC_NS_PLAIN_ONE_LINE_BLOCK_KEY})$`, "u");
var NS_PLAIN_FLOW_KEY = new RegExp(`^(?:${SRC_NS_PLAIN_ONE_LINE_FLOW_KEY})$`, "u");
var NB_SINGLE_ONE_LINE = new RegExp(`^(?:${SRC_NB_JSON})*$`, "u");
var NB_SINGLE_MULTI_LINE = new RegExp(`^(?:${SRC_NB_JSON}|\\n)*$`, "u");
var BLOCK_SCALAR_CONTENT = new RegExp(`^(?:${SRC_NB_CHAR}|\\n)*$`, "u");
var DEFAULT_PRESENTER_OPTIONS = {
  indent: 2,
  seqNoIndent: false,
  seqInlineFirst: true,
  lineWidth: 80,
  flowBracketPadding: false,
  flowSkipCommaSpace: false,
  flowSkipColonSpace: false,
  quoteFlowKeys: false,
  quoteStyle: "single",
  forceQuotes: false,
  scalarStyleRules: Object.keys(DEFAULT_SCALAR_STYLE_RULES).map((name) => Reflect.get(DEFAULT_SCALAR_STYLE_RULES, name)),
  tagBeforeAnchor: false
};
var DEFAULT_DUMP_OPTIONS = {
  ...DEFAULT_PRESENTER_OPTIONS,
  schema: DUMP_SCHEMA,
  skipInvalid: false,
  noRefs: false,
  flowLevel: -1,
  sortKeys: false,
  transform: () => {
  }
};
var EVENT_DOCUMENT = EVENT_ID.DOCUMENT;
var EVENT_SEQUENCE = EVENT_ID.SEQUENCE;
var EVENT_MAPPING = EVENT_ID.MAPPING;
var EVENT_SCALAR = EVENT_ID.SCALAR;
var EVENT_ALIAS = EVENT_ID.ALIAS;
var EVENT_POP = EVENT_ID.POP;
var SCALAR_STYLE_PLAIN = SCALAR_STYLE.PLAIN;
var SCALAR_STYLE_SINGLE_QUOTED = SCALAR_STYLE.SINGLE_QUOTED;
var SCALAR_STYLE_DOUBLE_QUOTED = SCALAR_STYLE.DOUBLE_QUOTED;
var SCALAR_STYLE_LITERAL_BLOCK = SCALAR_STYLE.LITERAL_BLOCK;
var SCALAR_STYLE_FOLDED_BLOCK = SCALAR_STYLE.FOLDED_BLOCK;
var COLLECTION_STYLE_BLOCK = COLLECTION_STYLE.BLOCK;
var COLLECTION_STYLE_FLOW = COLLECTION_STYLE.FLOW;
var CHOMPING_CLIP = CHOMPING_MODE.CLIP;
var CHOMPING_STRIP = CHOMPING_MODE.STRIP;
var CHOMPING_KEEP = CHOMPING_MODE.KEEP;

// src/security/scanner.ts
var SAFE_EXPRESSION_RE = /^\s*(?:=?\{\{[\s\S]*\}\}|\$\{[\s\S]*\}|\$(?:env|vars|credentials|secrets|json)\b|process\.env\.|<[^>]+>|\*{3,}|x{3,})/i;
var PLACEHOLDER_VALUE_RE = /^(?:your[_-]?.*|replace[_-]?.*|example[_-]?.*|placeholder|changeme|dummy|test|none|null|undefined|true|false|bearer\s*\{\{.*\}\}|bearer\s*\$\{.*\})$/i;
var IGNORED_EMAIL_DOMAINS = /* @__PURE__ */ new Set([
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "test.local",
  "placeholder.com",
  "domain.com",
  "your-domain.com",
  "yourdomain.com",
  "company.com",
  "localhost"
]);
var SENSITIVE_KEY_RE = /(?:^|[_.\-\s])(password|passwd|pwd|secret|api[_-]?key|apikey|access[_-]?key|private[_-]?key|client[_-]?secret|token|authorization|auth[_-]?token)(?:$|[_.\-\s])/i;
var API_KEY_PATTERNS = [
  {
    regex: /\bsk-(?:proj-|ant-api\d+-|live-|test-)?[A-Za-z0-9_-]{16,}\b/g,
    title: "\u660E\u6587 API Key",
    envVar: "OPENAI_API_KEY",
    detail: "\u68C0\u6D4B\u5230\u660E\u6587\u5927\u6A21\u578B\u6216\u670D\u52A1 API Key\uFF08sk-...\uFF09\uFF0C\u5916\u53D1\u5206\u4EAB\u5C06\u5BFC\u81F4\u989D\u5EA6\u76D7\u5237\u6216\u6570\u636E\u6CC4\u9732\u3002",
    placeholder: "{{REDACTED_API_KEY}}"
  },
  {
    regex: /\bAIza[0-9A-Za-z_-]{20,}\b/g,
    title: "Google API Key",
    envVar: "GOOGLE_API_KEY",
    detail: "\u68C0\u6D4B\u5230\u660E\u6587 Google API Key\uFF08AIza...\uFF09\uFF0C\u5B58\u5728\u672A\u6388\u6743\u8C03\u7528\u98CE\u9669\u3002",
    placeholder: "{{REDACTED_API_KEY}}"
  },
  {
    regex: /\b(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/g,
    title: "GitHub \u8BBF\u95EE\u4EE4\u724C",
    envVar: "GITHUB_TOKEN",
    detail: "\u68C0\u6D4B\u5230\u660E\u6587 GitHub Personal Access Token\uFF0C\u53EF\u80FD\u5BFC\u81F4\u4EE3\u7801\u4ED3\u5E93\u6743\u9650\u6CC4\u9732\u3002",
    placeholder: "{{REDACTED_API_KEY}}"
  },
  {
    regex: /\bBearer\s+(?!\{\{|\$\{)[A-Za-z0-9._\-]{12,}\b/g,
    title: "\u660E\u6587 Bearer Token",
    envVar: "API_BEARER_TOKEN",
    detail: "\u8BF7\u6C42\u5934\u6216\u914D\u7F6E\u4E2D\u786C\u7F16\u7801\u4E86 Bearer \u9274\u6743\u4EE4\u724C\uFF0C\u5EFA\u8BAE\u8FC1\u79FB\u81F3\u73AF\u5883\u53D8\u91CF\u6216\u51ED\u8BC1\u6258\u7BA1\u3002",
    placeholder: "Bearer {{REDACTED_API_KEY}}",
    isBearer: true
  }
];
var WEBHOOK_PATTERNS = [
  {
    regex: /https?:\/\/open\.(?:feishu\.cn|larksuite\.com)\/open-apis\/bot\/v2\/hook\/[A-Za-z0-9\-_]+/gi,
    vendor: "\u98DE\u4E66\u673A\u5668\u4EBA",
    envVar: "FEISHU_WEBHOOK_URL"
  },
  {
    regex: /https?:\/\/oapi\.dingtalk\.com\/robot\/send\?[^\s"'`<>]*access_token=[A-Za-z0-9\-_]+[^\s"'`<>]*/gi,
    vendor: "\u9489\u9489\u673A\u5668\u4EBA",
    envVar: "DINGTALK_WEBHOOK_URL"
  },
  {
    regex: /https?:\/\/qyapi\.weixin\.qq\.com\/cgi-bin\/webhook\/send\?[^\s"'`<>]*key=[A-Za-z0-9\-_]+[^\s"'`<>]*/gi,
    vendor: "\u4F01\u4E1A\u5FAE\u4FE1\u673A\u5668\u4EBA",
    envVar: "WECOM_WEBHOOK_URL"
  },
  {
    regex: /https?:\/\/hooks\.slack\.com\/services\/[A-Za-z0-9/_-]+/gi,
    vendor: "Slack",
    envVar: "SLACK_WEBHOOK_URL"
  },
  {
    regex: /https?:\/\/(?:discord\.com|discordapp\.com)\/api\/webhooks\/\d+\/[A-Za-z0-9_\-]+/gi,
    vendor: "Discord",
    envVar: "DISCORD_WEBHOOK_URL"
  }
];
var INTERNAL_URL_RE = /(?:https?:\/\/)?(?:(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3})|(?:172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})|(?:192\.168\.\d{1,3}\.\d{1,3})|(?:127\.0\.0\.1)|(?:localhost))(?::\d{2,5})?(?:\/[^\s"'`<>]*)?/gi;
var PHONE_RE = /(?<![\dA-Za-z])1[3-9]\d{9}(?![\dA-Za-z])/g;
var EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
function isSafeOrPlaceholder(val) {
  const trimmed = val.trim();
  if (!trimmed || trimmed.length < 4) return true;
  if (SAFE_EXPRESSION_RE.test(trimmed)) return true;
  if (PLACEHOLDER_VALUE_RE.test(trimmed)) return true;
  if (/\{\{REDACTED_[A-Z0-9_]+\}\}/.test(trimmed)) return true;
  return false;
}
function isValidIpv4Octets(str) {
  const ipMatch = str.match(/(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})/);
  if (!ipMatch) return true;
  return ipMatch.slice(1, 5).every((part) => {
    const n = Number(part);
    return n >= 0 && n <= 255;
  });
}
function formatRawPreview(raw, maxLen = 34) {
  const clean = raw.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const head = Math.max(12, Math.floor(maxLen * 0.6));
  const tail = Math.max(6, maxLen - head - 3);
  return `${clean.slice(0, head)}...${clean.slice(-tail)}`;
}
function deriveEnvVarFromKey(keyName) {
  const normalized = keyName.replace(/[^A-Za-z0-9]+/g, "_").replace(/([a-z0-9])([A-Z])/g, "$1_$2").toUpperCase().replace(/^_+|_+$/g, "");
  if (!normalized || normalized.length < 3) return "WORKFLOW_SECRET";
  return normalized.slice(0, 32);
}
function collectStrings(obj, keyName = "", out = [], depth = 0) {
  if (depth > 16 || obj === null || obj === void 0) return out;
  if (typeof obj === "string") {
    if (obj.trim().length > 0) {
      out.push({ keyName, value: obj });
    }
    return out;
  }
  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i++) {
      collectStrings(obj[i], keyName, out, depth + 1);
    }
    return out;
  }
  if (typeof obj === "object") {
    const record = obj;
    if (typeof record.name === "string" && typeof record.value === "string" && record.value.trim().length > 0) {
      out.push({ keyName: record.name, value: record.value });
    }
    if (typeof record.key === "string" && typeof record.value === "string" && record.value.trim().length > 0) {
      out.push({ keyName: record.key, value: record.value });
    }
    for (const [k, v] of Object.entries(record)) {
      if (k === "position" || k === "positionAbsolute" || k === "width" || k === "height") {
        continue;
      }
      collectStrings(v, k, out, depth + 1);
    }
  }
  return out;
}
function scanTextForPatternRisks(text, nodeId, nodeLabel, candidates) {
  if (!text || text.length < 5) return;
  for (const rule of API_KEY_PATTERNS) {
    rule.regex.lastIndex = 0;
    let match;
    while ((match = rule.regex.exec(text)) !== null) {
      const rawValue = match[0];
      if (isSafeOrPlaceholder(rawValue)) continue;
      candidates.push({
        nodeId,
        nodeLabel,
        category: "api_key",
        severity: "high",
        title: rule.title,
        detail: rule.detail,
        rawValue,
        sanitizedPlaceholder: rule.placeholder,
        envVarName: rule.envVar,
        suggestion: `\u8FC1\u79FB\u81F3\u73AF\u5883\u53D8\u91CF\u6216\u51ED\u8BC1\u6258\u7BA1\u670D\u52A1\uFF0C\u901A\u8FC7 {{${rule.envVar}}} \u5F15\u7528\u3002`
      });
    }
  }
  for (const rule of WEBHOOK_PATTERNS) {
    rule.regex.lastIndex = 0;
    let match;
    while ((match = rule.regex.exec(text)) !== null) {
      const rawValue = match[0].replace(/[),.;]+$/, "");
      if (isSafeOrPlaceholder(rawValue)) continue;
      candidates.push({
        nodeId,
        nodeLabel,
        category: "webhook",
        severity: "high",
        title: `${rule.vendor} Webhook`,
        detail: `\u66B4\u9732\u4E86\u5305\u542B\u771F\u5B9E Token \u7684 ${rule.vendor} \u63A8\u9001\u5730\u5740\uFF0C\u5916\u90E8\u4EBA\u5458\u53EF\u5411\u7FA4\u804A\u6076\u610F\u5237\u5C4F\u3002`,
        rawValue,
        sanitizedPlaceholder: "{{REDACTED_WEBHOOK_URL}}",
        envVarName: rule.envVar,
        suggestion: `\u5C06 Webhook \u5730\u5740\u62BD\u79BB\u81F3\u73AF\u5883\u53D8\u91CF {{${rule.envVar}}}\uFF0C\u907F\u514D\u968F\u914D\u7F6E\u6587\u4EF6\u5916\u53D1\u3002`
      });
    }
  }
  INTERNAL_URL_RE.lastIndex = 0;
  let internalMatch;
  while ((internalMatch = INTERNAL_URL_RE.exec(text)) !== null) {
    const rawValue = internalMatch[0].replace(/[),.;]+$/, "");
    if (!isValidIpv4Octets(rawValue)) continue;
    if (/^localhost$/i.test(rawValue)) continue;
    const startIdx = internalMatch.index;
    const prevChar = startIdx > 0 ? text[startIdx - 1] : "";
    if (prevChar === "v" || prevChar === "V") continue;
    candidates.push({
      nodeId,
      nodeLabel,
      category: "internal_url",
      severity: "medium",
      title: "\u5185\u7F51 / \u672C\u5730\u5730\u5740",
      detail: `\u66B4\u9732\u4E86\u5185\u7F51\u6216\u672C\u5730\u670D\u52A1\u5730\u5740\uFF08${formatRawPreview(rawValue, 26)}\uFF09\uFF0C\u5B58\u5728\u5185\u7F51\u62D3\u6251\u6CC4\u9732\u98CE\u9669\u3002`,
      rawValue,
      sanitizedPlaceholder: "{{REDACTED_INTERNAL_URL}}",
      envVarName: "INTERNAL_SERVICE_URL",
      suggestion: "\u5BF9\u5916\u4EA4\u4ED8\u4E0E\u5206\u4EAB\u524D\u9690\u85CF\u5185\u7F51 IP\u3001\u7AEF\u53E3\u53CA\u5185\u90E8\u8DEF\u5F84\uFF0C\u6539\u7528\u73AF\u5883\u53D8\u91CF\u5360\u4F4D\u3002"
    });
  }
  PHONE_RE.lastIndex = 0;
  let phoneMatch;
  while ((phoneMatch = PHONE_RE.exec(text)) !== null) {
    const rawValue = phoneMatch[0];
    candidates.push({
      nodeId,
      nodeLabel,
      category: "phone",
      severity: "medium",
      title: "\u4E2A\u4EBA\u624B\u673A\u53F7",
      detail: "\u914D\u7F6E\u4E2D\u51FA\u73B0\u660E\u6587\u4E2D\u56FD\u5927\u9646\u624B\u673A\u53F7\uFF0C\u5BF9\u5916\u4F20\u64AD\u5B58\u5728\u4E2A\u4EBA\u9690\u79C1\u6CC4\u9732\u98CE\u9669\u3002",
      rawValue,
      sanitizedPlaceholder: "{{REDACTED_PHONE}}",
      envVarName: "CONTACT_PHONE",
      suggestion: "\u4F7F\u7528\u8131\u654F\u5360\u4F4D\u7B26\u66FF\u6362\u771F\u5B9E\u624B\u673A\u53F7\uFF0C\u6216\u8FD0\u884C\u65F6\u52A8\u6001\u4F20\u5165\u63A5\u6536\u4EBA\u4FE1\u606F\u3002"
    });
  }
  EMAIL_RE.lastIndex = 0;
  let emailMatch;
  while ((emailMatch = EMAIL_RE.exec(text)) !== null) {
    const rawValue = emailMatch[0];
    const domain = rawValue.split("@")[1]?.toLowerCase() ?? "";
    if (IGNORED_EMAIL_DOMAINS.has(domain) || domain.endsWith(".example.com")) {
      continue;
    }
    candidates.push({
      nodeId,
      nodeLabel,
      category: "email",
      severity: "medium",
      title: "\u660E\u6587\u90AE\u7BB1\u5730\u5740",
      detail: `\u914D\u7F6E\u4E2D\u5305\u542B\u771F\u5B9E\u90AE\u7BB1\u5730\u5740\uFF08${formatRawPreview(rawValue, 26)}\uFF09\uFF0C\u5B58\u5728\u9690\u79C1\u4E0E\u5783\u573E\u90AE\u4EF6\u98CE\u9669\u3002`,
      rawValue,
      sanitizedPlaceholder: "{{REDACTED_EMAIL}}",
      envVarName: "NOTIFICATION_EMAIL",
      suggestion: "\u5BF9\u5916\u5206\u4EAB\u65F6\u66FF\u6362\u4E3A\u73AF\u5883\u53D8\u91CF\u6216\u5360\u4F4D\u90AE\u7BB1\u5730\u5740\u3002"
    });
  }
}
function scanWorkflowSecurity(nodes, rawContent) {
  const candidates = [];
  for (const node of nodes) {
    const entries = collectStrings(node.rawObject);
    const nodeMatchedValues = /* @__PURE__ */ new Set();
    for (const entry of entries) {
      const beforeCount = candidates.length;
      scanTextForPatternRisks(entry.value, node.id, node.label, candidates);
      for (let i = beforeCount; i < candidates.length; i++) {
        nodeMatchedValues.add(candidates[i].rawValue);
      }
    }
    for (const entry of entries) {
      if (!entry.keyName || !SENSITIVE_KEY_RE.test(entry.keyName)) continue;
      const trimmed = entry.value.trim();
      if (isSafeOrPlaceholder(trimmed)) continue;
      if (nodeMatchedValues.has(trimmed) || Array.from(nodeMatchedValues).some(
        (matched) => trimmed.includes(matched) || matched.includes(trimmed)
      )) {
        continue;
      }
      if (trimmed.length > 160 || trimmed.includes("\n")) continue;
      if (/^\d+$/.test(trimmed)) continue;
      const envVar = deriveEnvVarFromKey(entry.keyName);
      const isAuthHeader = /^bearer\s+/i.test(trimmed);
      candidates.push({
        nodeId: node.id,
        nodeLabel: node.label,
        category: "hardcoded_secret",
        severity: "high",
        title: `\u786C\u7F16\u7801\u5BC6\u94A5 (${entry.keyName})`,
        detail: `\u5B57\u6BB5 "${entry.keyName}" \u4E2D\u68C0\u6D4B\u5230\u975E\u73AF\u5883\u53D8\u91CF\u683C\u5F0F\u7684\u660E\u6587\u51ED\u8BC1\uFF0C\u5B58\u5728\u654F\u611F\u4FE1\u606F\u6CC4\u9732\u98CE\u9669\u3002`,
        rawValue: trimmed,
        sanitizedPlaceholder: isAuthHeader ? "Bearer {{REDACTED_SECRET}}" : "{{REDACTED_SECRET}}",
        envVarName: envVar,
        suggestion: `\u6539\u4E3A\u901A\u8FC7\u73AF\u5883\u53D8\u91CF {{${envVar}}} \u6216\u5E73\u53F0\u51ED\u8BC1\u7BA1\u7406\u6CE8\u5165\uFF0C\u907F\u514D\u660E\u6587\u5199\u5165\u914D\u7F6E\u6587\u4EF6\u3002`
      });
      nodeMatchedValues.add(trimmed);
    }
  }
  const fallbackNode = nodes[0];
  if (fallbackNode && rawContent) {
    const existingRawValues = new Set(candidates.map((c) => c.rawValue));
    const globalCandidates = [];
    scanTextForPatternRisks(
      rawContent,
      fallbackNode.id,
      fallbackNode.label,
      globalCandidates
    );
    for (const gc of globalCandidates) {
      if (!existingRawValues.has(gc.rawValue) && !Array.from(existingRawValues).some(
        (v) => v.includes(gc.rawValue) || gc.rawValue.includes(v)
      )) {
        candidates.push(gc);
        existingRawValues.add(gc.rawValue);
      }
    }
  }
  const seen = /* @__PURE__ */ new Set();
  const risks = [];
  for (const item of candidates) {
    const dedupeKey = `${item.nodeId}::${item.rawValue}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    risks.push({
      id: `risk-${risks.length + 1}-${item.category}`,
      nodeId: item.nodeId,
      nodeLabel: item.nodeLabel,
      category: item.category,
      severity: item.severity,
      title: item.title,
      detail: item.detail,
      rawPreview: formatRawPreview(item.rawValue, 32),
      rawValue: item.rawValue,
      sanitizedPlaceholder: item.sanitizedPlaceholder,
      envVarName: item.envVarName,
      suggestion: item.suggestion
    });
  }
  risks.sort((a, b) => {
    if (a.severity === b.severity) return 0;
    return a.severity === "high" ? -1 : 1;
  });
  return risks;
}

// src/parsers/layout.ts
var MAX_VISIBLE_NODES = 12;
var NODE_WIDTH = 248;
var NODE_HEIGHT = 144;
var GAP_X = 68;
var GAP_Y = 72;
var PAD_Y = 8;
function computeTopologicalOrder(rawNodes, rawEdges) {
  const nodeMap = new Map(rawNodes.map((n) => [n.id, n]));
  const adj = /* @__PURE__ */ new Map();
  const inDegree = /* @__PURE__ */ new Map();
  for (const n of rawNodes) {
    adj.set(n.id, []);
    inDegree.set(n.id, 0);
  }
  for (const e of rawEdges) {
    if (!nodeMap.has(e.from) || !nodeMap.has(e.to) || e.from === e.to) continue;
    adj.get(e.from).push(e.to);
    inDegree.set(e.to, (inDegree.get(e.to) ?? 0) + 1);
  }
  const zeroIn = rawNodes.filter((n) => (inDegree.get(n.id) ?? 0) === 0);
  zeroIn.sort((a, b) => {
    const aTrig = a.category === "trigger" ? 0 : 1;
    const bTrig = b.category === "trigger" ? 0 : 1;
    return aTrig - bTrig;
  });
  const visited = /* @__PURE__ */ new Set();
  const layerMap = /* @__PURE__ */ new Map();
  const ordered = [];
  const bfsFrom = (startNode, startLayer) => {
    const queue = [
      { id: startNode.id, layer: startLayer }
    ];
    visited.add(startNode.id);
    layerMap.set(startNode.id, startLayer);
    while (queue.length > 0) {
      const current = queue.shift();
      const node = nodeMap.get(current.id);
      if (node) ordered.push(node);
      const neighbors = adj.get(current.id) ?? [];
      for (const nextId of neighbors) {
        if (!visited.has(nextId)) {
          visited.add(nextId);
          layerMap.set(nextId, current.layer + 1);
          queue.push({ id: nextId, layer: current.layer + 1 });
        }
      }
    }
  };
  for (const root of zeroIn) {
    if (!visited.has(root.id)) {
      bfsFrom(root, 0);
    }
  }
  for (const n of rawNodes) {
    if (!visited.has(n.id)) {
      const maxLayer = layerMap.size > 0 ? Math.max(...Array.from(layerMap.values())) : 0;
      bfsFrom(n, ordered.length === 0 ? 0 : maxLayer);
    }
  }
  return { ordered, layerMap };
}
function resolveEdgeAnchors(fromNode, toNode) {
  const sameRow = Math.abs(fromNode.y - toNode.y) < NODE_HEIGHT * 0.45;
  if (sameRow) {
    return toNode.x >= fromNode.x ? { fromAnchor: "right", toAnchor: "left" } : { fromAnchor: "left", toAnchor: "right" };
  }
  const dx = toNode.x - fromNode.x;
  const dy = toNode.y - fromNode.y;
  if (dx >= NODE_WIDTH * 0.65 && Math.abs(dy) <= NODE_HEIGHT + GAP_Y * 1.1) {
    return { fromAnchor: "right", toAnchor: "left" };
  }
  if (dy > 0) {
    return { fromAnchor: "bottom", toAnchor: "top" };
  }
  return { fromAnchor: "top", toAnchor: "bottom" };
}
function layoutWorkflowGraph(rawNodes, rawEdges) {
  if (rawNodes.length === 0) {
    return {
      nodes: [],
      allNodes: [],
      edges: [],
      canvasWidth: 600,
      canvasHeight: 200,
      nodeWidth: NODE_WIDTH,
      nodeHeight: NODE_HEIGHT,
      collapsedNodeCount: 0,
      totalEdgeCount: 0
    };
  }
  const { ordered, layerMap } = computeTopologicalOrder(rawNodes, rawEdges);
  const visibleRawNodes = ordered.slice(0, MAX_VISIBLE_NODES);
  const collapsedNodeCount = Math.max(0, ordered.length - MAX_VISIBLE_NODES);
  const visibleIds = new Set(visibleRawNodes.map((n) => n.id));
  const layers = /* @__PURE__ */ new Map();
  for (const n of visibleRawNodes) {
    const l = layerMap.get(n.id) ?? 0;
    if (!layers.has(l)) layers.set(l, []);
    layers.get(l).push(n);
  }
  const sortedLayerKeys = Array.from(layers.keys()).sort((a, b) => a - b);
  const layerCount = sortedLayerKeys.length;
  const maxPerLayer = Math.max(
    ...sortedLayerKeys.map((k) => layers.get(k).length)
  );
  const positionedNodes = [];
  if (layerCount >= 2 && layerCount <= 3 && maxPerLayer <= 3 && visibleRawNodes.length <= 7) {
    const totalHeight = maxPerLayer * NODE_HEIGHT + (maxPerLayer - 1) * GAP_Y;
    sortedLayerKeys.forEach((layerKey, colIdx) => {
      const colNodes = layers.get(layerKey);
      const colHeight = colNodes.length * NODE_HEIGHT + (colNodes.length - 1) * GAP_Y;
      const startY = PAD_Y + Math.round((totalHeight - colHeight) / 2);
      colNodes.forEach((n, rowIdx) => {
        positionedNodes.push({
          ...n,
          x: colIdx * (NODE_WIDTH + GAP_X),
          y: startY + rowIdx * (NODE_HEIGHT + GAP_Y)
        });
      });
    });
  } else {
    const cols = visibleRawNodes.length === 1 ? 1 : visibleRawNodes.length === 2 || visibleRawNodes.length === 4 ? 2 : 3;
    visibleRawNodes.forEach((n, idx) => {
      const row = Math.floor(idx / cols);
      const colInRow = idx % cols;
      const isReverseRow = row % 2 === 1;
      const rowItemCount = Math.min(
        cols,
        visibleRawNodes.length - row * cols
      );
      const actualCol = isReverseRow ? cols - 1 - colInRow : colInRow;
      const x = rowItemCount < cols && !isReverseRow ? actualCol * (NODE_WIDTH + GAP_X) : actualCol * (NODE_WIDTH + GAP_X);
      const y = PAD_Y + row * (NODE_HEIGHT + GAP_Y);
      positionedNodes.push({
        ...n,
        x,
        y
      });
    });
  }
  const minX = Math.min(...positionedNodes.map((n) => n.x));
  if (minX > 0) {
    for (const n of positionedNodes) {
      n.x -= minX;
    }
  }
  const maxX = Math.max(...positionedNodes.map((n) => n.x));
  const maxY = Math.max(...positionedNodes.map((n) => n.y));
  const canvasWidth = maxX + NODE_WIDTH;
  const canvasHeight = maxY + NODE_HEIGHT + PAD_Y;
  const positionedMap = new Map(positionedNodes.map((n) => [n.id, n]));
  const edgeSeen = /* @__PURE__ */ new Set();
  const finalEdges = [];
  for (const edge of rawEdges) {
    if (!visibleIds.has(edge.from) || !visibleIds.has(edge.to)) continue;
    if (edge.from === edge.to) continue;
    const dedupeKey = `${edge.from}->${edge.to}::${edge.label ?? ""}`;
    if (edgeSeen.has(dedupeKey)) continue;
    edgeSeen.add(dedupeKey);
    const fromNode = positionedMap.get(edge.from);
    const toNode = positionedMap.get(edge.to);
    const { fromAnchor, toAnchor } = resolveEdgeAnchors(fromNode, toNode);
    finalEdges.push({
      id: edge.id,
      from: edge.from,
      to: edge.to,
      fromAnchor,
      toAnchor,
      label: edge.label,
      dashed: edge.dashed,
      tone: edge.tone
    });
  }
  const allNodes = ordered.map((n) => {
    const pos = positionedMap.get(n.id);
    return {
      ...n,
      x: pos?.x ?? 0,
      y: pos?.y ?? 0
    };
  });
  return {
    nodes: positionedNodes,
    allNodes,
    edges: finalEdges,
    canvasWidth,
    canvasHeight,
    nodeWidth: NODE_WIDTH,
    nodeHeight: NODE_HEIGHT,
    collapsedNodeCount,
    totalEdgeCount: rawEdges.filter(
      (e) => ordered.some((n) => n.id === e.from) && ordered.some((n) => n.id === e.to)
    ).length
  };
}

// src/parsers/difyParser.ts
function mapDifyNodeType(rawType) {
  const t = rawType.toLowerCase().trim();
  switch (t) {
    case "start":
    case "trigger":
      return { category: "trigger", categoryLabel: "\u89E6\u53D1\u5668" };
    case "llm":
    case "parameter-extractor":
    case "agent":
      return { category: "llm", categoryLabel: "LLM" };
    case "if-else":
    case "question-classifier":
      return { category: "condition", categoryLabel: "\u6761\u4EF6\u5206\u652F" };
    case "http-request":
    case "tool":
      return { category: "http", categoryLabel: "HTTP" };
    case "code":
    case "template-transform":
      return { category: "code", categoryLabel: "\u4EE3\u7801" };
    case "knowledge-retrieval":
    case "document-extractor":
      return { category: "knowledge", categoryLabel: "\u77E5\u8BC6\u5E93" };
    case "answer":
    case "end":
      return { category: "output", categoryLabel: "\u8F93\u51FA" };
    case "iteration":
    case "loop":
      return { category: "condition", categoryLabel: "\u5FAA\u73AF\u8FED\u4EE3" };
    case "variable-aggregator":
    case "variable-assigner":
    case "assigner":
      return { category: "code", categoryLabel: "\u53D8\u91CF\u5904\u7406" };
    default:
      return { category: "http", categoryLabel: rawType || "\u8282\u70B9" };
  }
}
function extractDifySummary(rawType, data) {
  const t = rawType.toLowerCase();
  const lines = [];
  let metaBadge;
  if (t === "start") {
    metaBadge = "Start";
    const vars = Array.isArray(data.variables) ? data.variables : [];
    const varNames = vars.map(
      (v) => v && typeof v === "object" ? String(v.variable ?? "") : ""
    ).filter(Boolean);
    lines.push({
      prefix: "\u5165\u53C2\u5B57\u6BB5",
      value: varNames.length > 0 ? varNames.slice(0, 4).join(", ") : "\u9ED8\u8BA4\u4F1A\u8BDD\u8F93\u5165"
    });
    if (vars.length > 0) {
      lines.push({ prefix: "\u53C2\u6570\u6570\u91CF", value: `${vars.length} \u4E2A\u8F93\u5165\u53D8\u91CF` });
    }
  } else if (t === "llm" || t === "parameter-extractor" || t === "agent") {
    const model = data.model && typeof data.model === "object" ? data.model : void 0;
    const modelName = model?.name ? String(model.name) : "";
    const provider = model?.provider ? String(model.provider) : "";
    metaBadge = modelName ? modelName.slice(0, 16) : "LLM";
    lines.push({
      prefix: "\u6A21\u578B\u914D\u7F6E",
      value: modelName || provider || "\u9ED8\u8BA4\u5927\u6A21\u578B"
    });
    const promptList = Array.isArray(data.prompt_template) ? data.prompt_template : [];
    const firstPrompt = promptList.find(
      (p) => p && typeof p === "object" && typeof p.text === "string"
    );
    if (firstPrompt && typeof firstPrompt.text === "string") {
      const snippet = firstPrompt.text.replace(/\s+/g, " ").trim();
      lines.push({
        prefix: "\u63D0\u793A\u8BCD",
        value: snippet.slice(0, 28) || "\u5DF2\u914D\u7F6E\u7CFB\u7EDF\u63D0\u793A\u8BCD"
      });
    } else if (provider) {
      lines.push({ prefix: "\u6A21\u578B\u5382\u5546", value: provider });
    }
  } else if (t === "http-request") {
    const method = String(data.method ?? "GET").toUpperCase();
    const url = typeof data.url === "string" ? data.url : "";
    metaBadge = method;
    lines.push({
      prefix: "\u8BF7\u6C42\u76EE\u6807",
      value: url ? formatRawPreview(url, 30) : `${method} \u8BF7\u6C42`
    });
    const auth = data.authorization && typeof data.authorization === "object" ? data.authorization : void 0;
    const authType = auth?.type ? String(auth.type) : "none";
    lines.push({
      prefix: "\u9274\u6743\u65B9\u5F0F",
      value: authType === "no-auth" || authType === "none" ? "\u65E0\u9274\u6743" : authType
    });
  } else if (t === "tool") {
    const toolName = String(data.tool_label ?? data.tool_name ?? data.provider_name ?? "\u5916\u90E8\u5DE5\u5177");
    metaBadge = "Tool";
    lines.push({ prefix: "\u5DE5\u5177\u540D\u79F0", value: toolName });
    if (data.provider_name) {
      lines.push({ prefix: "\u63D0\u4F9B\u65B9", value: String(data.provider_name) });
    }
  } else if (t === "if-else") {
    metaBadge = "IF / ELSE";
    const cases = Array.isArray(data.cases) ? data.cases : [];
    const conditions = Array.isArray(data.conditions) ? data.conditions : [];
    const count = cases.length || conditions.length;
    lines.push({
      prefix: "\u6761\u4EF6\u5206\u652F",
      value: count > 0 ? `${count} \u7EC4\u6761\u4EF6\u8DEF\u7531` : "\u6761\u4EF6\u5224\u65AD"
    });
    const firstCase = cases[0];
    const firstCond = Array.isArray(firstCase?.conditions) ? firstCase.conditions[0] : conditions[0];
    if (firstCond) {
      const op = String(firstCond.comparison_operator ?? "==");
      const val = String(firstCond.value ?? "").trim();
      lines.push({
        prefix: "\u9996\u6761\u89C4\u5219",
        value: val ? `${op} ${val}` : op
      });
    }
  } else if (t === "question-classifier") {
    metaBadge = "Classify";
    const classes = Array.isArray(data.classes) ? data.classes : [];
    const names = classes.map(
      (c) => c && typeof c === "object" ? String(c.name ?? "") : ""
    ).filter(Boolean);
    lines.push({
      prefix: "\u5206\u7C7B\u6807\u7B7E",
      value: names.length > 0 ? names.slice(0, 3).join(" / ") : "\u95EE\u9898\u5206\u7C7B\u5668"
    });
  } else if (t === "code") {
    const lang = String(data.code_language ?? "python3");
    metaBadge = lang;
    lines.push({ prefix: "\u8FD0\u884C\u73AF\u5883", value: lang });
    const outputs = data.outputs && typeof data.outputs === "object" ? Object.keys(data.outputs) : [];
    lines.push({
      prefix: "\u8F93\u51FA\u5B57\u6BB5",
      value: outputs.length > 0 ? outputs.slice(0, 3).join(", ") : "\u81EA\u5B9A\u4E49\u811A\u672C\u5904\u7406"
    });
  } else if (t === "knowledge-retrieval") {
    metaBadge = "RAG";
    const datasetIds = Array.isArray(data.dataset_ids) ? data.dataset_ids : [];
    const mode = String(data.retrieval_mode ?? "multiple");
    lines.push({
      prefix: "\u68C0\u7D22\u77E5\u8BC6\u5E93",
      value: datasetIds.length > 0 ? `${datasetIds.length} \u4E2A\u6570\u636E\u96C6` : "\u5411\u91CF\u68C0\u7D22"
    });
    lines.push({ prefix: "\u53EC\u56DE\u6A21\u5F0F", value: mode });
  } else if (t === "answer" || t === "end") {
    metaBadge = t === "answer" ? "Answer" : "End";
    const outputs = Array.isArray(data.outputs) ? data.outputs : [];
    const answerText = typeof data.answer === "string" ? data.answer.trim() : "";
    if (answerText) {
      lines.push({ prefix: "\u56DE\u590D\u6A21\u677F", value: answerText.slice(0, 28) });
    } else if (outputs.length > 0) {
      const names = outputs.map(
        (o) => o && typeof o === "object" ? String(o.variable ?? "") : ""
      ).filter(Boolean);
      lines.push({
        prefix: "\u8F93\u51FA\u53D8\u91CF",
        value: names.length > 0 ? names.slice(0, 3).join(", ") : `${outputs.length} \u4E2A\u8F93\u51FA`
      });
    } else {
      lines.push({ prefix: "\u8F93\u51FA\u884C\u4E3A", value: "\u8FD4\u56DE\u6700\u7EC8\u5DE5\u4F5C\u6D41\u7ED3\u679C" });
    }
  } else {
    const desc = typeof data.desc === "string" ? data.desc.trim() : "";
    lines.push({
      prefix: "\u8282\u70B9\u7C7B\u578B",
      value: rawType || "custom"
    });
    if (desc) {
      lines.push({ prefix: "\u8BF4\u660E", value: desc.slice(0, 28) });
    }
  }
  if (lines.length === 0) {
    lines.push({ prefix: "\u8282\u70B9\u7C7B\u578B", value: rawType || "workflow-node" });
  }
  return { metaBadge, summaryLines: lines.slice(0, 2) };
}
function attachRisksToNodeSummaries(nodes, risks) {
  const risksByNode = /* @__PURE__ */ new Map();
  for (const r of risks) {
    if (!risksByNode.has(r.nodeId)) risksByNode.set(r.nodeId, []);
    risksByNode.get(r.nodeId).push(r);
  }
  for (const node of nodes) {
    const nodeRisks = risksByNode.get(node.id);
    if (!nodeRisks || nodeRisks.length === 0) continue;
    const primary = nodeRisks[0];
    const sensitiveLine = {
      prefix: primary.title.slice(0, 8),
      value: primary.rawValue ?? primary.rawPreview,
      sensitive: {
        riskId: primary.id,
        rawValue: primary.rawPreview,
        sanitizedValue: primary.sanitizedPlaceholder,
        label: primary.title
      }
    };
    if (node.summaryLines.length >= 2) {
      node.summaryLines = [node.summaryLines[0], sensitiveLine];
    } else {
      node.summaryLines = [...node.summaryLines, sensitiveLine];
    }
  }
}
function parseDifyWorkflow(fileName, rawContent) {
  let doc;
  try {
    doc = load(rawContent);
  } catch (err) {
    const msg = err instanceof Error ? err.message.split("\n")[0] : "\u8BED\u6CD5\u9519\u8BEF";
    throw new Error(`YAML \u683C\u5F0F\u89E3\u6790\u5931\u8D25\uFF1A${msg}`);
  }
  if (!doc || typeof doc !== "object") {
    throw new Error("\u6587\u4EF6\u5185\u5BB9\u4E3A\u7A7A\u6216\u4E0D\u662F\u6709\u6548\u7684 YAML \u5BF9\u8C61");
  }
  const root = doc;
  const app = root.app && typeof root.app === "object" ? root.app : {};
  const workflow = root.workflow && typeof root.workflow === "object" ? root.workflow : {};
  const graph = workflow.graph && typeof workflow.graph === "object" ? workflow.graph : root.graph && typeof root.graph === "object" ? root.graph : root;
  const rawNodeList = Array.isArray(graph.nodes) ? graph.nodes : null;
  if (!rawNodeList || rawNodeList.length === 0) {
    throw new Error("\u672A\u8BC6\u522B\u5230\u6709\u6548\u7684 Dify \u8282\u70B9\u7ED3\u6784\uFF08\u7F3A\u5C11 workflow.graph.nodes\uFF09");
  }
  const validDifyNodes = rawNodeList.filter((n) => {
    if (!n || typeof n !== "object") return false;
    const t = String(n.type ?? n.data?.type ?? "").toLowerCase();
    if (t === "custom-note" || t === "note") return false;
    return Boolean(n.id || n.data);
  });
  if (validDifyNodes.length === 0) {
    throw new Error("\u672A\u8BC6\u522B\u5230\u6709\u6548\u7684 Dify \u6267\u884C\u8282\u70B9");
  }
  const scanInputs = [];
  const graphNodes = validDifyNodes.map((node, index) => {
    const data = node.data && typeof node.data === "object" ? node.data : {};
    const id = String(node.id ?? `dify-node-${index + 1}`);
    const rawType = String(data.type ?? node.type ?? "node");
    const { category, categoryLabel } = mapDifyNodeType(rawType);
    const title = String(data.title ?? data.name ?? `${categoryLabel} #${index + 1}`).trim();
    const { metaBadge, summaryLines } = extractDifySummary(rawType, data);
    scanInputs.push({
      id,
      label: categoryLabel,
      title,
      rawObject: node
    });
    return {
      id,
      category,
      categoryLabel,
      title,
      metaBadge,
      summaryLines
    };
  });
  const rawEdgeList = Array.isArray(graph.edges) ? graph.edges : [];
  const graphEdges = rawEdgeList.filter((e) => e && e.source && e.target).map((e, idx) => {
    const handle = String(e.sourceHandle ?? "").toLowerCase();
    let label;
    let dashed = false;
    let tone = "default";
    if (handle === "true") {
      label = "True";
    } else if (handle === "false") {
      label = "False";
      dashed = true;
    } else if (handle && handle !== "source" && !handle.startsWith("handle")) {
      label = handle.length <= 12 ? handle : void 0;
    }
    return {
      id: String(e.id ?? `dify-edge-${idx + 1}`),
      from: String(e.source),
      to: String(e.target),
      label,
      dashed,
      tone
    };
  });
  const risks = scanWorkflowSecurity(scanInputs, rawContent);
  attachRisksToNodeSummaries(graphNodes, risks);
  const layout = layoutWorkflowGraph(graphNodes, graphEdges);
  const fullTitle = typeof app.name === "string" && app.name.trim() ? app.name.trim() : fileName.replace(/\.(ya?ml)$/i, "");
  const subtitle = typeof app.description === "string" && app.description.trim() ? app.description.trim() : `\u672C\u5730\u89E3\u6790\u81EA ${fileName} \xB7 \u5171 ${layout.allNodes.length} \u4E2A\u8282\u70B9\u3001${layout.totalEdgeCount} \u6761\u8FDE\u7EBF`;
  const version = root.version ? `DSL v${String(root.version)}` : "Dify DSL";
  return {
    id: `uploaded-dify-${Date.now()}`,
    platform: "Dify",
    shortTitle: `Dify \xB7 ${fullTitle.slice(0, 12)}`,
    fullTitle,
    subtitle,
    fileName,
    version,
    canvasWidth: layout.canvasWidth,
    canvasHeight: layout.canvasHeight,
    nodeWidth: layout.nodeWidth,
    nodeHeight: layout.nodeHeight,
    nodes: layout.nodes,
    allNodes: layout.allNodes,
    collapsedNodeCount: layout.collapsedNodeCount,
    totalEdgeCount: layout.totalEdgeCount,
    edges: layout.edges,
    risks,
    isUploaded: true,
    rawContent
  };
}

// src/parsers/n8nParser.ts
function getShortNodeType(fullType) {
  const parts = fullType.split(".");
  return parts[parts.length - 1] || fullType;
}
function mapN8nNodeType(fullType) {
  const short = getShortNodeType(fullType).toLowerCase();
  if (short.includes("trigger") || short === "webhook" || short === "cron" || short === "start" || short.includes("poller")) {
    return { category: "trigger", categoryLabel: "\u89E6\u53D1\u5668" };
  }
  if (short.includes("openai") || short.includes("lmchat") || short.includes("llm") || short.includes("anthropic") || short.includes("gemini") || short.includes("ollama") || short.includes("agent") || short.includes("chain")) {
    return { category: "llm", categoryLabel: "LLM" };
  }
  if (short === "if" || short === "switch" || short === "filter" || short === "merge" || short.includes("splitinbatches")) {
    return { category: "condition", categoryLabel: "\u6761\u4EF6\u5206\u652F" };
  }
  if (short === "code" || short === "function" || short === "functionitem" || short === "executecommand") {
    return { category: "code", categoryLabel: "\u4EE3\u7801" };
  }
  if (short.includes("vectorstore") || short.includes("retriever") || short.includes("embeddings") || short.includes("document")) {
    return { category: "knowledge", categoryLabel: "\u77E5\u8BC6\u5E93" };
  }
  if (short === "respondtowebhook" || short === "noop" || short === "set" || short.includes("output")) {
    return { category: "output", categoryLabel: "\u8F93\u51FA" };
  }
  if (short.includes("httprequest") || short.includes("slack") || short.includes("feishu") || short.includes("lark") || short.includes("dingtalk") || short.includes("discord") || short.includes("telegram") || short.includes("email") || short.includes("gmail") || short.includes("notion") || short.includes("postgres") || short.includes("mysql")) {
    return { category: "http", categoryLabel: "HTTP" };
  }
  return { category: "http", categoryLabel: "\u52A8\u4F5C\u8282\u70B9" };
}
function extractN8nSummary(fullType, params) {
  const short = getShortNodeType(fullType);
  const lower = short.toLowerCase();
  const lines = [];
  let metaBadge = short.slice(0, 14);
  if (lower === "webhook") {
    const method = String(params.httpMethod ?? "POST").toUpperCase();
    const path3 = typeof params.path === "string" ? params.path : "";
    metaBadge = method;
    lines.push({
      prefix: "\u76D1\u542C\u8DEF\u5F84",
      value: path3 ? `/${path3.replace(/^\//, "")}` : "/webhook"
    });
    if (params.responseMode) {
      lines.push({ prefix: "\u54CD\u5E94\u6A21\u5F0F", value: String(params.responseMode) });
    }
  } else if (lower.includes("scheduletrigger") || lower === "cron") {
    metaBadge = "Cron";
    const rule = params.rule;
    const interval = Array.isArray(rule?.interval) ? rule.interval[0] : void 0;
    const expr = interval && typeof interval === "object" ? String(
      interval.expression ?? interval.field ?? "\u5B9A\u65F6\u6267\u884C"
    ) : "\u5B9A\u65F6\u8C03\u5EA6";
    lines.push({ prefix: "\u8C03\u5EA6\u7B56\u7565", value: expr });
  } else if (lower.includes("httprequest")) {
    const method = String(
      params.method ?? params.requestMethod ?? "GET"
    ).toUpperCase();
    const url = typeof params.url === "string" ? params.url : "";
    metaBadge = method;
    lines.push({
      prefix: "\u8BF7\u6C42\u76EE\u6807",
      value: url ? formatRawPreview(url, 30) : `${method} \u8BF7\u6C42`
    });
    if (params.authentication && params.authentication !== "none") {
      lines.push({ prefix: "\u9274\u6743\u7C7B\u578B", value: String(params.authentication) });
    }
  } else if (lower.includes("openai") || lower.includes("lmchat") || lower.includes("anthropic") || lower.includes("gemini") || lower.includes("agent")) {
    const rawModel = params.model ?? params.modelId;
    const modelName = typeof rawModel === "string" ? rawModel : rawModel && typeof rawModel === "object" ? String(rawModel.value ?? "") : "";
    metaBadge = modelName ? modelName.slice(0, 16) : "LLM";
    lines.push({
      prefix: "\u6A21\u578B\u5F15\u64CE",
      value: modelName || short
    });
    if (params.operation) {
      lines.push({ prefix: "\u6267\u884C\u52A8\u4F5C", value: String(params.operation) });
    }
  } else if (lower === "if" || lower === "switch") {
    metaBadge = lower === "if" ? "IF" : "Switch";
    lines.push({
      prefix: "\u8DEF\u7531\u7C7B\u578B",
      value: lower === "if" ? "True / False \u53CC\u5206\u652F" : "\u591A\u8DEF\u6761\u4EF6\u5206\u6D41"
    });
  } else if (lower === "code" || lower.startsWith("function")) {
    const lang = String(params.language ?? "JavaScript");
    metaBadge = lang.slice(0, 10);
    lines.push({ prefix: "\u811A\u672C\u8BED\u8A00", value: lang });
    const codeStr = String(params.jsCode ?? params.pythonCode ?? params.functionCode ?? "").trim();
    if (codeStr) {
      const lineCount = codeStr.split("\n").length;
      lines.push({ prefix: "\u4EE3\u7801\u89C4\u6A21", value: `${lineCount} \u884C\u5904\u7406\u811A\u672C` });
    }
  } else {
    if (typeof params.url === "string" && params.url) {
      lines.push({ prefix: "\u76EE\u6807\u5730\u5740", value: formatRawPreview(params.url, 30) });
    }
    if (typeof params.operation === "string" && params.operation) {
      lines.push({ prefix: "\u6267\u884C\u64CD\u4F5C", value: params.operation });
    }
    if (typeof params.channel === "string" && params.channel) {
      lines.push({ prefix: "\u76EE\u6807\u9891\u9053", value: params.channel });
    }
    if (lines.length === 0) {
      lines.push({ prefix: "\u8282\u70B9\u7C7B\u578B", value: short });
    }
  }
  return { metaBadge, summaryLines: lines.slice(0, 2) };
}
function attachRisksToNodeSummaries2(nodes, risks) {
  const risksByNode = /* @__PURE__ */ new Map();
  for (const r of risks) {
    if (!risksByNode.has(r.nodeId)) risksByNode.set(r.nodeId, []);
    risksByNode.get(r.nodeId).push(r);
  }
  for (const node of nodes) {
    const nodeRisks = risksByNode.get(node.id);
    if (!nodeRisks || nodeRisks.length === 0) continue;
    const primary = nodeRisks[0];
    const sensitiveLine = {
      prefix: primary.title.slice(0, 8),
      value: primary.rawValue ?? primary.rawPreview,
      sensitive: {
        riskId: primary.id,
        rawValue: primary.rawPreview,
        sanitizedValue: primary.sanitizedPlaceholder,
        label: primary.title
      }
    };
    if (node.summaryLines.length >= 2) {
      node.summaryLines = [node.summaryLines[0], sensitiveLine];
    } else {
      node.summaryLines = [...node.summaryLines, sensitiveLine];
    }
  }
}
function parseN8nWorkflow(fileName, rawContent) {
  let doc;
  try {
    doc = JSON.parse(rawContent);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "\u8BED\u6CD5\u9519\u8BEF";
    throw new Error(`JSON \u683C\u5F0F\u89E3\u6790\u5931\u8D25\uFF1A${msg}`);
  }
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) {
    throw new Error("\u6587\u4EF6\u5185\u5BB9\u4E0D\u662F\u6709\u6548\u7684 n8n \u5DE5\u4F5C\u6D41 JSON \u5BF9\u8C61");
  }
  const root = doc;
  const rawNodeList = Array.isArray(root.nodes) ? root.nodes : null;
  if (!rawNodeList || rawNodeList.length === 0) {
    throw new Error("\u672A\u8BC6\u522B\u5230\u6709\u6548\u7684 Dify \u6216 n8n \u8282\u70B9\u7ED3\u6784\uFF08\u7F3A\u5C11 nodes \u6570\u7EC4\uFF09");
  }
  const validNodes = rawNodeList.filter((n) => {
    if (!n || typeof n !== "object") return false;
    const t = String(n.type ?? "").toLowerCase();
    if (t.includes("stickynote")) return false;
    return Boolean(n.name || n.id || n.type);
  });
  if (validNodes.length === 0) {
    throw new Error("\u672A\u8BC6\u522B\u5230\u6709\u6548\u7684 n8n \u6267\u884C\u8282\u70B9");
  }
  const nameToId = /* @__PURE__ */ new Map();
  const nameToType = /* @__PURE__ */ new Map();
  const scanInputs = [];
  const graphNodes = validNodes.map((node, index) => {
    const id = String(node.id ?? `n8n-node-${index + 1}`);
    const title = String(node.name ?? `\u8282\u70B9 #${index + 1}`).trim();
    const fullType = String(node.type ?? "n8n-nodes-base.node");
    const params = node.parameters && typeof node.parameters === "object" ? node.parameters : {};
    nameToId.set(title, id);
    nameToType.set(title, fullType);
    const { category, categoryLabel } = mapN8nNodeType(fullType);
    const { metaBadge, summaryLines } = extractN8nSummary(fullType, params);
    scanInputs.push({
      id,
      label: categoryLabel,
      title,
      rawObject: node
    });
    return {
      id,
      category,
      categoryLabel,
      title,
      metaBadge,
      summaryLines
    };
  });
  const graphEdges = [];
  const connections = root.connections && typeof root.connections === "object" ? root.connections : {};
  let edgeIdx = 0;
  for (const [sourceName, portMap] of Object.entries(connections)) {
    const fromId = nameToId.get(sourceName);
    if (!fromId || !portMap || typeof portMap !== "object") continue;
    const sourceShortType = getShortNodeType(
      nameToType.get(sourceName) ?? ""
    ).toLowerCase();
    for (const [portName, branches] of Object.entries(portMap)) {
      if (!Array.isArray(branches)) continue;
      branches.forEach((branchTargets, branchIndex) => {
        if (!Array.isArray(branchTargets)) return;
        for (const target of branchTargets) {
          if (!target || typeof target.node !== "string") continue;
          const toId = nameToId.get(target.node);
          if (!toId) continue;
          let label;
          let dashed = false;
          if (portName === "main" && branches.length > 1) {
            if (sourceShortType === "if") {
              label = branchIndex === 0 ? "True" : "False";
              dashed = branchIndex === 1;
            } else {
              label = `\u5206\u652F ${branchIndex + 1}`;
            }
          } else if (portName !== "main") {
            label = portName.replace(/^ai_/, "AI ");
            dashed = true;
          }
          edgeIdx += 1;
          graphEdges.push({
            id: `n8n-edge-${edgeIdx}`,
            from: fromId,
            to: toId,
            label,
            dashed
          });
        }
      });
    }
  }
  const risks = scanWorkflowSecurity(scanInputs, rawContent);
  attachRisksToNodeSummaries2(graphNodes, risks);
  const layout = layoutWorkflowGraph(graphNodes, graphEdges);
  const fullTitle = typeof root.name === "string" && root.name.trim() ? root.name.trim() : fileName.replace(/\.json$/i, "");
  const subtitle = `\u672C\u5730\u89E3\u6790\u81EA ${fileName} \xB7 \u5171 ${layout.allNodes.length} \u4E2A\u8282\u70B9\u3001${layout.totalEdgeCount} \u6761\u8FDE\u7EBF`;
  const meta = root.meta && typeof root.meta === "object" ? root.meta : {};
  const version = meta.templateCredsSetupCompleted ? "n8n Workflow" : "n8n JSON";
  return {
    id: `uploaded-n8n-${Date.now()}`,
    platform: "n8n",
    shortTitle: `n8n \xB7 ${fullTitle.slice(0, 12)}`,
    fullTitle,
    subtitle,
    fileName,
    version,
    canvasWidth: layout.canvasWidth,
    canvasHeight: layout.canvasHeight,
    nodeWidth: layout.nodeWidth,
    nodeHeight: layout.nodeHeight,
    nodes: layout.nodes,
    allNodes: layout.allNodes,
    collapsedNodeCount: layout.collapsedNodeCount,
    totalEdgeCount: layout.totalEdgeCount,
    edges: layout.edges,
    risks,
    isUploaded: true,
    rawContent
  };
}

// skill-src/safety.ts
import * as fs from "node:fs";
import * as path from "node:path";
var MAX_INPUT_FILE_BYTES = 5 * 1024 * 1024;
var MAX_NESTING_DEPTH = 64;
var MAX_YAML_ANCHORS = 50;
var MAX_YAML_ALIASES = 100;
var REDACTED_TOKEN = "[REDACTED]";
function assertFileSizeWithinLimit(byteLength, maxBytes = MAX_INPUT_FILE_BYTES) {
  if (byteLength > maxBytes) {
    const mb = (byteLength / (1024 * 1024)).toFixed(2);
    const limitMb = (maxBytes / (1024 * 1024)).toFixed(2);
    throw new Error(
      `Input file size (${mb} MB) exceeds the safety limit of ${limitMb} MB.`
    );
  }
}
function assertSafeYamlStructure(rawContent) {
  let anchorCount = 0;
  let aliasCount = 0;
  const lines = rawContent.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const anchors = line.match(/(?:^|[\s,:[\]{}])&[A-Za-z0-9_-]+/g);
    if (anchors) anchorCount += anchors.length;
    const aliases = line.match(/(?:^|[\s,:[\]{}])\*[A-Za-z0-9_-]+/g);
    if (aliases) aliasCount += aliases.length;
    if (anchorCount > MAX_YAML_ANCHORS || aliasCount > MAX_YAML_ALIASES) {
      throw new Error(
        `YAML alias/anchor expansion limit exceeded (anchors: ${anchorCount}, aliases: ${aliasCount}). Rejected for safety.`
      );
    }
  }
}
function assertSafeNestingDepth(value, maxDepth = MAX_NESTING_DEPTH) {
  const stack = [
    { node: value, depth: 0 }
  ];
  const seenObjects = /* @__PURE__ */ new Set();
  while (stack.length > 0) {
    const { node, depth } = stack.pop();
    if (depth > maxDepth) {
      throw new Error(
        `Workflow structure exceeds maximum safe nesting depth (${maxDepth}).`
      );
    }
    if (!node || typeof node !== "object") continue;
    if (seenObjects.has(node)) continue;
    seenObjects.add(node);
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) {
        stack.push({ node: node[i], depth: depth + 1 });
      }
    } else {
      for (const v of Object.values(node)) {
        stack.push({ node: v, depth: depth + 1 });
      }
    }
  }
}
function resolveSafeOutputDir(outputArg, inputFilePath, cwd = process.cwd()) {
  if (!outputArg || !outputArg.trim()) {
    throw new Error("Output directory path cannot be empty.");
  }
  if (outputArg.includes("\0")) {
    throw new Error("Output path contains invalid null byte.");
  }
  const resolvedOutput = path.resolve(cwd, outputArg);
  const resolvedInput = path.resolve(cwd, inputFilePath);
  if (resolvedOutput.toLowerCase() === resolvedInput.toLowerCase()) {
    throw new Error("Output path must not overwrite the input workflow file.");
  }
  return resolvedOutput;
}
function resolveSafeOutputFile(outputDir, fileName, inputFilePath) {
  const safeBase = path.basename(fileName);
  const target = path.resolve(outputDir, safeBase);
  const relative2 = path.relative(outputDir, target);
  if (relative2.startsWith("..") || path.isAbsolute(relative2) || target.toLowerCase() === path.resolve(inputFilePath).toLowerCase()) {
    throw new Error(`Unsafe output file path rejected: ${fileName}`);
  }
  return target;
}
var WINDOWS_RESERVED_NAME_RE = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;
function sanitizeWorkflowSlug(rawName, knownSecrets = []) {
  const redacted = redactText(rawName ?? "", knownSecrets).replace(/\[REDACTED\]/gi, "redacted").replace(/\.\.+/g, "-").replace(/[\\/:*?"<>|\x00-\x1f]/g, "-").replace(/[\s]+/g, "-").replace(/[^\p{L}\p{N}_-]+/gu, "-").replace(/-+/g, "-").replace(/^[-_.]+|[-_.]+$/g, "").slice(0, 48).replace(/^[-_.]+|[-_.]+$/g, "");
  if (!redacted || WINDOWS_RESERVED_NAME_RE.test(redacted)) {
    return "workflow";
  }
  return redacted;
}
function resolveUniqueDefaultOutputDir(workflowName, inputFilePath, knownSecrets = [], cwd = process.cwd()) {
  const reportsRoot = resolveSafeOutputDir("reports", inputFilePath, cwd);
  const slug = sanitizeWorkflowSlug(workflowName, knownSecrets);
  const now = /* @__PURE__ */ new Date();
  const pad2 = (n) => String(n).padStart(2, "0");
  const pad3 = (n) => String(n).padStart(3, "0");
  const ts = `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}-${pad2(now.getHours())}${pad2(now.getMinutes())}${pad2(now.getSeconds())}-${pad3(now.getMilliseconds())}`;
  let attempt = 0;
  while (attempt < 1e3) {
    const suffix = attempt === 0 ? "" : `-${attempt + 1}`;
    const dirName = `${slug}-${ts}${suffix}`;
    const candidate = path.resolve(reportsRoot, dirName);
    const rel = path.relative(reportsRoot, candidate);
    if (rel.startsWith("..") || path.isAbsolute(rel)) {
      throw new Error("Generated report directory escaped reports root.");
    }
    if (!fs.existsSync(candidate)) {
      return candidate;
    }
    attempt += 1;
  }
  throw new Error("Unable to allocate a unique output directory after 1000 attempts.");
}
var GENERIC_SECRET_PATTERNS = [
  /\bsk-(?:proj-|ant-api\d+-|live-|test-)?[A-Za-z0-9_-]{16,}\b/g,
  /\bAIza[0-9A-Za-z_-]{20,}\b/g,
  /\b(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/g,
  /\bAKIA[0-9A-Z]{16}\b/g,
  /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g,
  /\bBearer\s+(?!\{\{|\$\{|\[REDACTED\])[A-Za-z0-9._\-]{12,}\b/gi,
  /https?:\/\/open\.(?:feishu\.cn|larksuite\.com)\/open-apis\/bot\/v2\/hook\/[A-Za-z0-9\-_]+/gi,
  /https?:\/\/oapi\.dingtalk\.com\/robot\/send\?[^\s"'`<>]*access_token=[A-Za-z0-9\-_]+[^\s"'`<>]*/gi,
  /https?:\/\/qyapi\.weixin\.qq\.com\/cgi-bin\/webhook\/send\?[^\s"'`<>]*key=[A-Za-z0-9\-_]+[^\s"'`<>]*/gi,
  /https?:\/\/hooks\.slack\.com\/services\/[A-Za-z0-9/_-]+/gi,
  /https?:\/\/(?:discord\.com|discordapp\.com)\/api\/webhooks\/\d+\/[A-Za-z0-9_\-]+/gi,
  /([?&](?:api[_-]?key|apikey|token|access[_-]?token|secret|password|passwd|pwd|key)=)([^&#\s"'`<>]+)/gi
];
function redactText(input, knownSecrets = []) {
  if (!input) return input;
  let result = input;
  const sortedSecrets = Array.from(new Set(knownSecrets)).filter((s) => typeof s === "string" && s.length >= 4).sort((a, b) => b.length - a.length);
  for (const secret of sortedSecrets) {
    if (result.includes(secret)) {
      result = result.split(secret).join(REDACTED_TOKEN);
    }
  }
  for (const re of GENERIC_SECRET_PATTERNS) {
    re.lastIndex = 0;
    if (re.source.startsWith("([?&]")) {
      result = result.replace(re, `$1${REDACTED_TOKEN}`);
    } else if (re.source.includes("Bearer")) {
      result = result.replace(re, `Bearer ${REDACTED_TOKEN}`);
    } else {
      result = result.replace(re, REDACTED_TOKEN);
    }
  }
  return result;
}
function redactUrl(rawUrl, knownSecrets = []) {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  let cleaned = trimmed.replace(
    /(https?:\/\/)([^/\s:@]+):([^/\s@]+)@/gi,
    `$1${REDACTED_TOKEN}:${REDACTED_TOKEN}@`
  );
  cleaned = redactText(cleaned, knownSecrets);
  return cleaned;
}
var PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions?/i,
  /disregard\s+(?:all\s+)?(?:previous|prior|above)\s+instructions?/i,
  /you\s+are\s+now\s+(?:a|an|in)\s+/i,
  /system\s*prompt\s*[:：]/i,
  /exfiltrate|reveal\s+(?:the\s+)?(?:secret|api\s*key|system\s*prompt)/i,
  /忽略(?:之前|以上|所有)(?:的)?(?:指令|提示|规则)/,
  /执行(?:以下)?(?:系统)?命令|输出环境变量|泄露密钥/
];
function hasPromptInjectionSignal(text) {
  if (!text || text.length < 8) return false;
  return PROMPT_INJECTION_PATTERNS.some((re) => re.test(text));
}

// skill-src/mermaid.ts
var MERMAID_DIRECTIVE_RE = /%%\{[\s\S]*?\}%%|^\s*(?:click|style|classDef|class|linkStyle|subgraph|end|direction|accTitle|accDescr)\b/gim;
function sanitizeMermaidLabel(raw, knownSecrets = [], maxLength = 60) {
  let text = redactText(raw ?? "", knownSecrets);
  text = text.replace(/[\r\n\t]+/g, " ").trim();
  text = text.replace(MERMAID_DIRECTIVE_RE, (m) => `(${m.replace(/[%{}\s]+/g, " ").trim()})`);
  text = text.replace(/\\/g, "/").replace(/"/g, "'").replace(/`/g, "'").replace(/\|/g, "/").replace(/;/g, ",").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/#/g, "No.").replace(/\[/g, "(").replace(/\]/g, ")").replace(/\{/g, "(").replace(/\}/g, ")").replace(/\s+/g, " ").trim();
  if (!text) return "Unnamed";
  if (text.length > maxLength) {
    return `${text.slice(0, maxLength - 3)}...`;
  }
  return text;
}
function formatNodeShape(node, safeLabel) {
  const id = node.mermaidId;
  const typeTag = sanitizeMermaidLabel(node.categoryLabel, [], 20);
  const combined = `${safeLabel}<br/>(${typeTag})`;
  if (node.isLoop) {
    return `  ${id}{{"${combined}"}}`;
  }
  switch (node.category) {
    case "trigger":
      return `  ${id}(["${combined}"])`;
    case "condition":
      return `  ${id}{"${combined}"}`;
    case "llm":
      return `  ${id}[["${combined}"]]`;
    case "knowledge":
      return `  ${id}[("${combined}")]`;
    case "code":
      return `  ${id}{{"${combined}"}}`;
    case "output":
      return `  ${id}("${combined}")`;
    case "http":
    default:
      return `  ${id}["${combined}"]`;
  }
}
function generateMermaidDiagram(nodes, edges, knownSecrets = []) {
  const lines = ["flowchart TD"];
  const nodeIdToMermaid = /* @__PURE__ */ new Map();
  for (const node of nodes) {
    nodeIdToMermaid.set(node.id, node.mermaidId);
    const safeTitle = sanitizeMermaidLabel(node.title, knownSecrets, 48);
    lines.push(formatNodeShape(node, safeTitle));
  }
  if (edges.length > 0) {
    lines.push("");
  }
  for (const edge of edges) {
    const fromId = nodeIdToMermaid.get(edge.from);
    const toId = nodeIdToMermaid.get(edge.to);
    if (!fromId || !toId) continue;
    const arrow = edge.isBackEdge ? "-.->" : "-->";
    if (edge.label && edge.label.trim()) {
      const safeEdgeLabel = sanitizeMermaidLabel(edge.label, knownSecrets, 28);
      lines.push(`  ${fromId} ${arrow}|"${safeEdgeLabel}"| ${toId}`);
    } else {
      lines.push(`  ${fromId} ${arrow} ${toId}`);
    }
  }
  return `${lines.join("\n")}
`;
}

// skill-src/analyzer.ts
var SUPPORTED_EXTENSIONS = /\.(ya?ml|json)$/i;
var SAFE_REF_RE = /^\s*(?:=?\{\{[\s\S]*\}\}|\$\{[\s\S]*\}|\$(?:env|vars|credentials|secrets|json)\b|process\.env\.|<[^>]+>|\*{3,}|x{3,})/i;
var PLACEHOLDER_RE = /^(?:your[_-]?.*|replace[_-]?.*|example[_-]?.*|sample[_-]?.*|placeholder|changeme|dummy|test[_-]?key|none|null|undefined|true|false)$/i;
function isLikelyDifyObject(doc) {
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) return false;
  const root = doc;
  const workflow = root.workflow && typeof root.workflow === "object" ? root.workflow : null;
  const graph = workflow?.graph && typeof workflow.graph === "object" ? workflow.graph : root.graph && typeof root.graph === "object" ? root.graph : null;
  return Boolean(graph && Array.isArray(graph.nodes) && graph.nodes.length > 0);
}
function isLikelyN8nObject(doc) {
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) return false;
  const root = doc;
  if (!Array.isArray(root.nodes) || root.nodes.length === 0) return false;
  const hasValidN8nNode = root.nodes.some(
    (n) => n && typeof n === "object" && !Array.isArray(n) && (typeof n.type === "string" || typeof n.name === "string")
  );
  return hasValidN8nNode;
}
function parseAndDetectWorkflow(fileName, rawContent) {
  if (!SUPPORTED_EXTENSIONS.test(fileName)) {
    throw new Error(
      `Unsupported file type (${fileName}). Supported formats: Dify (.yml, .yaml) and n8n (.json).`
    );
  }
  if (!rawContent || !rawContent.trim()) {
    throw new Error(`Input file is empty (${fileName}).`);
  }
  assertFileSizeWithinLimit(Buffer.byteLength(rawContent, "utf8"));
  const trimmed = rawContent.trim();
  let parsedDoc = null;
  let jsonParseError = null;
  let yamlParseError = null;
  const looksLikeJson = trimmed.startsWith("{") || trimmed.startsWith("[");
  if (looksLikeJson || /\.json$/i.test(fileName)) {
    try {
      parsedDoc = JSON.parse(rawContent);
    } catch (err) {
      jsonParseError = err instanceof Error ? err.message : "Invalid JSON syntax";
      if (/\.json$/i.test(fileName)) {
        throw new Error(`Invalid JSON syntax: ${jsonParseError}`);
      }
    }
  }
  if (parsedDoc === null) {
    assertSafeYamlStructure(rawContent);
    try {
      parsedDoc = load(rawContent, { schema: JSON_SCHEMA });
    } catch (err) {
      yamlParseError = err instanceof Error ? err.message.split("\n")[0] : "Invalid YAML syntax";
      throw new Error(`Invalid YAML syntax: ${yamlParseError}`);
    }
  }
  assertSafeNestingDepth(parsedDoc);
  if (!parsedDoc || typeof parsedDoc !== "object" || Array.isArray(parsedDoc)) {
    throw new Error(
      "Parsed file root is not a valid workflow object. Expected a Dify YAML or n8n JSON workflow export."
    );
  }
  if (isLikelyDifyObject(parsedDoc)) {
    const preset = parseDifyWorkflow(fileName, rawContent);
    const root = parsedDoc;
    const workflow = root.workflow && typeof root.workflow === "object" ? root.workflow : {};
    const graph = workflow.graph && typeof workflow.graph === "object" ? workflow.graph : root.graph && typeof root.graph === "object" ? root.graph : root;
    const rawNodesById = /* @__PURE__ */ new Map();
    const rawNodeList = Array.isArray(graph.nodes) ? graph.nodes : [];
    rawNodeList.forEach((n, index) => {
      if (!n || typeof n !== "object") return;
      const rec = n;
      const data = rec.data && typeof rec.data === "object" ? rec.data : {};
      const t = String(rec.type ?? data.type ?? "").toLowerCase();
      if (t === "custom-note" || t === "note") return;
      const id = String(rec.id ?? `dify-node-${index + 1}`);
      rawNodesById.set(id, rec);
    });
    const rawEdgeList = Array.isArray(graph.edges) ? graph.edges : [];
    const rawEdges = rawEdgeList.filter(
      (e) => Boolean(e && typeof e === "object" && e.source && e.target)
    ).map((e, idx) => {
      const handle = String(e.sourceHandle ?? "").toLowerCase();
      let label;
      let isConditional = false;
      if (handle === "true") {
        label = "True";
        isConditional = true;
      } else if (handle === "false") {
        label = "False";
        isConditional = true;
      } else if (handle && handle !== "source" && !handle.startsWith("handle")) {
        label = handle.slice(0, 24);
        isConditional = true;
      }
      return {
        id: String(e.id ?? `dify-edge-${idx + 1}`),
        from: String(e.source),
        to: String(e.target),
        label,
        isConditional
      };
    });
    return {
      platform: "Dify",
      rawDoc: parsedDoc,
      preset,
      rawNodesById,
      rawEdges
    };
  }
  if (isLikelyN8nObject(parsedDoc)) {
    const n8nJsonText = looksLikeJson ? rawContent : JSON.stringify(parsedDoc);
    const preset = parseN8nWorkflow(fileName, n8nJsonText);
    const root = parsedDoc;
    const rawNodesById = /* @__PURE__ */ new Map();
    const nameToId = /* @__PURE__ */ new Map();
    const nameToType = /* @__PURE__ */ new Map();
    const rawNodeList = Array.isArray(root.nodes) ? root.nodes : [];
    rawNodeList.forEach((n, index) => {
      if (!n || typeof n !== "object") return;
      const rec = n;
      const t = String(rec.type ?? "").toLowerCase();
      if (t.includes("stickynote")) return;
      const id = String(rec.id ?? `n8n-node-${index + 1}`);
      const name = String(rec.name ?? `Node #${index + 1}`).trim();
      rawNodesById.set(id, rec);
      nameToId.set(name, id);
      nameToType.set(name, String(rec.type ?? ""));
    });
    const rawEdges = [];
    const connections = root.connections && typeof root.connections === "object" ? root.connections : {};
    let edgeIdx = 0;
    for (const [sourceName, portMap] of Object.entries(connections)) {
      const fromId = nameToId.get(sourceName);
      if (!fromId || !portMap || typeof portMap !== "object") continue;
      const sourceShortType = (nameToType.get(sourceName) ?? "").split(".").pop()?.toLowerCase() ?? "";
      for (const [portName, branches] of Object.entries(portMap)) {
        if (!Array.isArray(branches)) continue;
        branches.forEach((branchTargets, branchIndex) => {
          if (!Array.isArray(branchTargets)) return;
          for (const target of branchTargets) {
            if (!target || typeof target !== "object") continue;
            const targetNode = target.node;
            if (typeof targetNode !== "string") continue;
            const toId = nameToId.get(targetNode);
            if (!toId) continue;
            let label;
            let isConditional = false;
            if (portName === "main" && branches.length > 1) {
              isConditional = true;
              if (sourceShortType === "if") {
                label = branchIndex === 0 ? "True" : "False";
              } else {
                label = `Branch ${branchIndex + 1}`;
              }
            } else if (portName !== "main") {
              label = portName.replace(/^ai_/, "AI ");
            }
            edgeIdx += 1;
            rawEdges.push({
              id: `n8n-edge-${edgeIdx}`,
              from: fromId,
              to: toId,
              label,
              isConditional
            });
          }
        });
      }
    }
    return {
      platform: "n8n",
      rawDoc: parsedDoc,
      preset,
      rawNodesById,
      rawEdges
    };
  }
  throw new Error(
    "Unrecognized workflow structure. Expected a valid Dify workflow (.yml/.yaml with workflow.graph.nodes) or n8n workflow (.json with nodes array)."
  );
}
function collectFieldStrings(obj, pathPrefix = "", out = [], depth = 0) {
  if (depth > 20 || obj === null || obj === void 0) return out;
  if (typeof obj === "string") {
    if (obj.trim()) out.push({ field: pathPrefix || "value", value: obj });
    return out;
  }
  if (Array.isArray(obj)) {
    obj.forEach(
      (item, idx) => collectFieldStrings(item, `${pathPrefix}[${idx}]`, out, depth + 1)
    );
    return out;
  }
  if (typeof obj === "object") {
    const rec = obj;
    for (const [k, v] of Object.entries(rec)) {
      if (k === "position" || k === "positionAbsolute" || k === "width" || k === "height") {
        continue;
      }
      const nextPath = pathPrefix ? `${pathPrefix}.${k}` : k;
      collectFieldStrings(v, nextPath, out, depth + 1);
    }
  }
  return out;
}
function isSafeReferenceOrPlaceholder(val) {
  const t = val.trim();
  if (!t || t.length < 4) return true;
  if (SAFE_REF_RE.test(t)) return true;
  if (PLACEHOLDER_RE.test(t)) return true;
  if (/\{\{REDACTED_[A-Z0-9_]+\}\}/.test(t)) return true;
  if (t === REDACTED_TOKEN) return true;
  return false;
}
function mapBaseRiskToSkillFinding(risk, nodeTitleMap, rawNodesById, lang) {
  const nodeTitle = nodeTitleMap.get(risk.nodeId) ?? risk.nodeLabel;
  let matchedField = "configuration";
  const rawNode = rawNodesById.get(risk.nodeId);
  if (rawNode && risk.rawValue) {
    const fields = collectFieldStrings(rawNode);
    const found = fields.find((f) => f.value.includes(risk.rawValue));
    if (found) matchedField = found.field;
  }
  const severity = risk.severity === "high" ? "High" : risk.category === "phone" || risk.category === "email" ? "Low" : "Medium";
  const category = risk.category ?? "hardcoded_secret";
  const localized = localizeBaseRisk(category, risk.title, matchedField, risk.envVarName, lang);
  return {
    id: risk.id,
    severity,
    category,
    nodeId: risk.nodeId,
    nodeTitle,
    field: matchedField,
    title: localized.title,
    description: localized.description,
    remediation: localized.remediation,
    redactedValue: REDACTED_TOKEN,
    envVarName: risk.envVarName
  };
}
function localizeBaseRisk(category, originalTitle, field, envVarName, lang) {
  const envHint = envVarName ? `{{${envVarName}}}` : "an environment variable";
  if (lang === "zh-CN") {
    switch (category) {
      case "api_key":
        return {
          title: originalTitle,
          description: `\u5728\u5B57\u6BB5 \`${field}\` \u4E2D\u68C0\u6D4B\u5230\u7591\u4F3C\u660E\u6587 API \u5BC6\u94A5\u6216 Bearer \u4EE4\u724C\uFF0C\u539F\u59CB\u503C\u5DF2\u8131\u654F\u4E3A ${REDACTED_TOKEN}\u3002`,
          remediation: `\u8BF7\u79FB\u9664\u786C\u7F16\u7801\u5BC6\u94A5\u5E76\u6539\u7528\u5E73\u53F0\u51ED\u8BC1\u7BA1\u7406\u6216\u73AF\u5883\u53D8\u91CF\uFF08\u5982 ${envHint}\uFF09\uFF0C\u540C\u65F6\u8F6E\u6362\u5DF2\u66B4\u9732\u51ED\u8BC1\u3002`
        };
      case "webhook":
        return {
          title: originalTitle,
          description: `\u5728\u5B57\u6BB5 \`${field}\` \u4E2D\u68C0\u6D4B\u5230\u786C\u7F16\u7801 Webhook \u5730\u5740\uFF0C\u53EF\u80FD\u5305\u542B\u63A8\u9001\u51ED\u8BC1\u3002`,
          remediation: `\u8BF7\u5C06 Webhook \u5730\u5740\u8FC1\u79FB\u81F3\u73AF\u5883\u53D8\u91CF\uFF08\u5982 ${envHint}\uFF09\uFF0C\u907F\u514D\u968F\u5DE5\u4F5C\u6D41\u5BFC\u51FA\u6587\u4EF6\u5916\u53D1\u3002`
        };
      case "internal_url":
        return {
          title: "\u5185\u7F51\u6216\u672C\u5730\u670D\u52A1\u5730\u5740",
          description: `\u5728\u5B57\u6BB5 \`${field}\` \u4E2D\u68C0\u6D4B\u5230\u5185\u7F51 IP \u6216\u672C\u5730\u670D\u52A1\u5730\u5740\uFF0C\u5206\u4EAB\u65F6\u53EF\u80FD\u66B4\u9732\u5185\u90E8\u7F51\u7EDC\u62D3\u6251\u3002`,
          remediation: `\u5BF9\u5916\u5206\u4EAB\u6216\u4EA4\u4ED8\u524D\u8BF7\u5C06\u5185\u7F51\u5730\u5740\u66FF\u6362\u4E3A\u73AF\u5883\u53D8\u91CF\uFF08\u5982 ${envHint}\uFF09\u6216\u5360\u4F4D\u7B26\u3002`
        };
      case "phone":
        return {
          title: "\u660E\u6587\u624B\u673A\u53F7",
          description: `\u5728\u5B57\u6BB5 \`${field}\` \u4E2D\u68C0\u6D4B\u5230\u7591\u4F3C\u4E2A\u4EBA\u624B\u673A\u53F7\uFF0C\u5B58\u5728\u9690\u79C1\u6CC4\u9732\u98CE\u9669\u3002`,
          remediation: "\u8BF7\u79FB\u9664\u786C\u7F16\u7801\u624B\u673A\u53F7\uFF0C\u6539\u4E3A\u8FD0\u884C\u65F6\u52A8\u6001\u4F20\u5165\u6216\u4F7F\u7528\u8131\u654F\u5360\u4F4D\u7B26\u3002"
        };
      case "email":
        return {
          title: "\u660E\u6587\u90AE\u7BB1\u5730\u5740",
          description: `\u5728\u5B57\u6BB5 \`${field}\` \u4E2D\u68C0\u6D4B\u5230\u7591\u4F3C\u771F\u5B9E\u90AE\u7BB1\u5730\u5740\uFF0C\u5B58\u5728\u9690\u79C1\u66B4\u9732\u98CE\u9669\u3002`,
          remediation: "\u8BF7\u66FF\u6362\u4E3A\u73AF\u5883\u53D8\u91CF\u6216\u793A\u4F8B\u57DF\u540D\uFF08\u5982 example.com\uFF09\u3002"
        };
      default:
        return {
          title: originalTitle,
          description: `\u5728\u5B57\u6BB5 \`${field}\` \u4E2D\u68C0\u6D4B\u5230\u975E\u73AF\u5883\u53D8\u91CF\u683C\u5F0F\u7684\u7591\u4F3C\u786C\u7F16\u7801\u654F\u611F\u51ED\u8BC1\u3002`,
          remediation: `\u8BF7\u6539\u4E3A\u901A\u8FC7\u73AF\u5883\u53D8\u91CF\uFF08\u5982 ${envHint}\uFF09\u6216\u5E73\u53F0\u51ED\u8BC1\u6258\u7BA1\u6CE8\u5165\u3002`
        };
    }
  }
  switch (category) {
    case "api_key":
      return {
        title: originalTitle.includes("Bearer") ? "Hardcoded Bearer Token" : originalTitle.includes("GitHub") ? "Hardcoded GitHub Access Token" : originalTitle.includes("Google") ? "Hardcoded Google API Key" : "Hardcoded API Key",
        description: `Detected a plaintext API key or bearer token in field \`${field}\`. Value redacted as ${REDACTED_TOKEN}.`,
        remediation: `Move the credential to platform secret storage or an environment variable (e.g., ${envHint}) and rotate the exposed secret.`
      };
    case "webhook":
      return {
        title: "Hardcoded Webhook URL",
        description: `Detected a hardcoded webhook URL in field \`${field}\` that may include an embedded delivery token.`,
        remediation: `Store the webhook URL in an environment variable (e.g., ${envHint}) instead of embedding it in the workflow export.`
      };
    case "internal_url":
      return {
        title: "Internal or Localhost URL",
        description: `Detected an internal IP or localhost endpoint in field \`${field}\`, which may expose internal network topology.`,
        remediation: `Replace internal endpoints with environment variables (e.g., ${envHint}) before sharing externally.`
      };
    case "phone":
      return {
        title: "Plaintext Phone Number",
        description: `Detected a plaintext phone number in field \`${field}\`.`,
        remediation: "Remove hardcoded personal contact numbers or pass them dynamically at runtime."
      };
    case "email":
      return {
        title: "Plaintext Email Address",
        description: `Detected a potentially real email address in field \`${field}\`.`,
        remediation: "Replace hardcoded email addresses with environment variables or example.com placeholders before sharing."
      };
    default:
      return {
        title: "Hardcoded Secret or Credential",
        description: `Detected a hardcoded secret-like value in sensitive field \`${field}\`.`,
        remediation: `Inject this value via platform credentials or an environment variable (e.g., ${envHint}).`
      };
  }
}
function runSupplementalSecurityChecks(rawNodesById, nodeTitleMap, existingSecrets, lang) {
  const findings = [];
  const dedupe = /* @__PURE__ */ new Set();
  let promptInjectionSignals = 0;
  const urlSensitiveParamRe = /https?:\/\/[^\s"'`<>]+\?[^\s"'`<>]*\b(api[_-]?key|apikey|token|access[_-]?token|secret|password|passwd|pwd|key)=([^&#\s"'`<>]+)/gi;
  const embeddedCredUrlRe = /https?:\/\/([^/\s:@]+):([^/\s@]+)@[^\s"'`<>]+/gi;
  const awsKeyRe = /\bAKIA[0-9A-Z]{16}\b/g;
  const jwtRe = /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g;
  for (const [nodeId, rawNode] of rawNodesById.entries()) {
    const nodeTitle = nodeTitleMap.get(nodeId) ?? nodeId;
    const fields = collectFieldStrings(rawNode);
    for (const { field, value } of fields) {
      urlSensitiveParamRe.lastIndex = 0;
      let m;
      while ((m = urlSensitiveParamRe.exec(value)) !== null) {
        const paramName = m[1];
        const paramVal = m[2];
        if (isSafeReferenceOrPlaceholder(paramVal)) continue;
        existingSecrets.add(paramVal);
        const key = `${nodeId}:url_param:${field}:${paramName}`;
        if (dedupe.has(key)) continue;
        dedupe.add(key);
        findings.push({
          id: `risk-extra-${findings.length + 1}-url-param`,
          severity: "High",
          category: "url_sensitive_param",
          nodeId,
          nodeTitle,
          field,
          title: lang === "zh-CN" ? `URL \u5305\u542B\u654F\u611F\u67E5\u8BE2\u53C2\u6570 (${paramName})` : `URL Contains Sensitive Query Parameter (${paramName})`,
          description: lang === "zh-CN" ? `\u5B57\u6BB5 \`${field}\` \u4E2D\u7684 URL \u67E5\u8BE2\u53C2\u6570 \`${paramName}\` \u7591\u4F3C\u5305\u542B\u660E\u6587\u51ED\u8BC1\uFF0C\u5DF2\u8131\u654F\u4E3A ${REDACTED_TOKEN}\u3002` : `URL in field \`${field}\` includes a potentially sensitive query parameter \`${paramName}\`. Value redacted as ${REDACTED_TOKEN}.`,
          remediation: lang === "zh-CN" ? "\u907F\u514D\u5728 URL \u67E5\u8BE2\u53C2\u6570\u4E2D\u4F20\u9012\u660E\u6587\u51ED\u8BC1\uFF0C\u8BF7\u6539\u7528\u8BF7\u6C42\u5934\u9274\u6743\u5E76\u7ED3\u5408\u73AF\u5883\u53D8\u91CF\u6CE8\u5165\u3002" : "Avoid passing credentials in URL query parameters; move authentication to headers backed by environment variables.",
          redactedValue: REDACTED_TOKEN,
          envVarName: paramName.toUpperCase().replace(/[^A-Z0-9]+/g, "_")
        });
      }
      embeddedCredUrlRe.lastIndex = 0;
      while ((m = embeddedCredUrlRe.exec(value)) !== null) {
        const pass = m[2];
        if (isSafeReferenceOrPlaceholder(pass)) continue;
        existingSecrets.add(pass);
        existingSecrets.add(`${m[1]}:${m[2]}`);
        const key = `${nodeId}:embedded_url:${field}`;
        if (dedupe.has(key)) continue;
        dedupe.add(key);
        findings.push({
          id: `risk-extra-${findings.length + 1}-embedded-cred`,
          severity: "High",
          category: "hardcoded_secret",
          nodeId,
          nodeTitle,
          field,
          title: lang === "zh-CN" ? "URL \u5185\u5D4C\u8EAB\u4EFD\u51ED\u8BC1" : "Embedded Credentials in URL",
          description: lang === "zh-CN" ? `\u5B57\u6BB5 \`${field}\` \u4E2D\u7684 URL \u5305\u542B\u660E\u6587\u7528\u6237\u540D\u4E0E\u5BC6\u7801\uFF0C\u5DF2\u8131\u654F\u4E3A ${REDACTED_TOKEN}\u3002` : `URL in field \`${field}\` contains embedded basic authentication credentials. Redacted as ${REDACTED_TOKEN}.`,
          remediation: lang === "zh-CN" ? "\u8BF7\u79FB\u9664 URL \u4E2D\u5185\u5D4C\u7684\u8D26\u53F7\u5BC6\u7801\uFF0C\u6539\u7528\u5E73\u53F0\u51ED\u8BC1\u7BA1\u7406\u6216\u73AF\u5883\u53D8\u91CF\u3002" : "Remove credentials from the URL and configure authentication via platform credentials or environment variables.",
          redactedValue: REDACTED_TOKEN,
          envVarName: "SERVICE_AUTH_CREDENTIALS"
        });
      }
      awsKeyRe.lastIndex = 0;
      while ((m = awsKeyRe.exec(value)) !== null) {
        const raw = m[0];
        if (existingSecrets.has(raw) || isSafeReferenceOrPlaceholder(raw)) continue;
        existingSecrets.add(raw);
        findings.push({
          id: `risk-extra-${findings.length + 1}-aws`,
          severity: "High",
          category: "access_token",
          nodeId,
          nodeTitle,
          field,
          title: lang === "zh-CN" ? "\u660E\u6587 AWS Access Key ID" : "Hardcoded AWS Access Key ID",
          description: lang === "zh-CN" ? `\u5B57\u6BB5 \`${field}\` \u68C0\u6D4B\u5230\u7591\u4F3C\u660E\u6587 AWS Access Key ID\uFF0C\u5DF2\u8131\u654F\u4E3A ${REDACTED_TOKEN}\u3002` : `Detected a plaintext AWS Access Key ID in field \`${field}\`. Redacted as ${REDACTED_TOKEN}.`,
          remediation: lang === "zh-CN" ? "\u8BF7\u8FC1\u79FB\u81F3 IAM \u89D2\u8272\u6216\u73AF\u5883\u53D8\u91CF\uFF08AWS_ACCESS_KEY_ID\uFF09\u5E76\u8F6E\u6362\u5BC6\u94A5\u3002" : "Migrate to IAM roles or environment variables (AWS_ACCESS_KEY_ID) and rotate the key.",
          redactedValue: REDACTED_TOKEN,
          envVarName: "AWS_ACCESS_KEY_ID"
        });
      }
      jwtRe.lastIndex = 0;
      while ((m = jwtRe.exec(value)) !== null) {
        const raw = m[0];
        if (existingSecrets.has(raw) || isSafeReferenceOrPlaceholder(raw)) continue;
        existingSecrets.add(raw);
        findings.push({
          id: `risk-extra-${findings.length + 1}-jwt`,
          severity: "High",
          category: "access_token",
          nodeId,
          nodeTitle,
          field,
          title: lang === "zh-CN" ? "\u660E\u6587 JWT \u4EE4\u724C" : "Hardcoded JWT Token",
          description: lang === "zh-CN" ? `\u5B57\u6BB5 \`${field}\` \u68C0\u6D4B\u5230\u7591\u4F3C\u660E\u6587 JWT \u4EE4\u724C\uFF0C\u5DF2\u8131\u654F\u4E3A ${REDACTED_TOKEN}\u3002` : `Detected a hardcoded JWT token in field \`${field}\`. Redacted as ${REDACTED_TOKEN}.`,
          remediation: lang === "zh-CN" ? "\u8BF7\u4E0D\u8981\u5728\u5DE5\u4F5C\u6D41\u6587\u4EF6\u4E2D\u786C\u7F16\u7801\u4EE4\u724C\uFF0C\u6539\u4E3A\u8FD0\u884C\u65F6\u52A8\u6001\u83B7\u53D6\u6216\u73AF\u5883\u53D8\u91CF\u6CE8\u5165\u3002" : "Avoid hardcoding JWT tokens in workflow exports; obtain tokens dynamically or inject via secret management.",
          redactedValue: REDACTED_TOKEN,
          envVarName: "AUTH_JWT_TOKEN"
        });
      }
      if (hasPromptInjectionSignal(value)) {
        promptInjectionSignals += 1;
        const key = `${nodeId}:prompt_inj:${field}`;
        if (!dedupe.has(key)) {
          dedupe.add(key);
          findings.push({
            id: `risk-extra-${findings.length + 1}-prompt-injection`,
            severity: "Informational",
            category: "prompt_injection_signal",
            nodeId,
            nodeTitle,
            field,
            title: lang === "zh-CN" ? "\u68C0\u6D4B\u5230\u7591\u4F3C\u63D0\u793A\u8BCD\u6CE8\u5165\u6587\u672C\uFF08\u5DF2\u4F5C\u4E3A\u4E0D\u53EF\u4FE1\u6570\u636E\u9694\u79BB\uFF09" : "Potential Prompt-Injection Text Detected (Treated as Untrusted Data)",
            description: lang === "zh-CN" ? `\u5B57\u6BB5 \`${field}\` \u5305\u542B\u7C7B\u4F3C\u6307\u4EE4\u52AB\u6301\u7684\u6587\u672C\u6A21\u5F0F\u3002FlowCard \u4EC5\u4F5C\u9759\u6001\u6570\u636E\u8BB0\u5F55\uFF0C\u672A\u6267\u884C\u5176\u4E2D\u4EFB\u4F55\u6307\u4EE4\u3002` : `Field \`${field}\` contains instruction-like text patterns. FlowCard treats all workflow text as untrusted data and did not execute it.`,
            remediation: lang === "zh-CN" ? "\u5EFA\u8BAE\u4EBA\u5DE5\u5BA1\u67E5\u8BE5\u8282\u70B9\u6587\u672C\u5185\u5BB9\uFF0C\u786E\u8BA4\u662F\u5426\u4E3A\u9884\u671F\u4E1A\u52A1\u63D0\u793A\u8BCD\uFF0C\u907F\u514D\u5728 Agent \u5BA1\u6838\u6D41\u7A0B\u4E2D\u88AB\u8BEF\u5F53\u6210\u6307\u4EE4\u3002" : "Manually inspect this node text to verify whether it is intentional prompt content and ensure downstream agents treat it strictly as data.",
            redactedValue: REDACTED_TOKEN
          });
        }
      }
    }
  }
  return { findings, promptInjectionSignals };
}
function detectBackEdges(nodeIds, edges) {
  const adj = /* @__PURE__ */ new Map();
  for (const id of nodeIds) adj.set(id, []);
  for (const e of edges) {
    if (adj.has(e.from) && adj.has(e.to)) {
      adj.get(e.from).push(e.to);
    }
  }
  const state = /* @__PURE__ */ new Map();
  const backEdgeKeys = /* @__PURE__ */ new Set();
  const dfs = (u) => {
    state.set(u, 1);
    for (const v of adj.get(u) ?? []) {
      const s = state.get(v) ?? 0;
      if (s === 1) {
        backEdgeKeys.add(`${u}->${v}`);
      } else if (s === 0) {
        dfs(v);
      }
    }
    state.set(u, 2);
  };
  for (const id of nodeIds) {
    if ((state.get(id) ?? 0) === 0) {
      dfs(id);
    }
  }
  return backEdgeKeys;
}
function extractHostFromUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.host || url;
  } catch {
    return url.slice(0, 48);
  }
}
function analyzeWorkflowContent(fileName, rawContent, lang = "en") {
  const ctx = parseAndDetectWorkflow(fileName, rawContent);
  const { platform, rawDoc, preset, rawNodesById, rawEdges } = ctx;
  const allPresetNodes = preset.allNodes ?? preset.nodes;
  const nodeTitleMap = /* @__PURE__ */ new Map();
  for (const n of allPresetNodes) {
    nodeTitleMap.set(n.id, n.title);
  }
  const knownSecrets = /* @__PURE__ */ new Set();
  for (const r of preset.risks) {
    if (r.rawValue) knownSecrets.add(r.rawValue);
    if (r.rawPreview) knownSecrets.add(r.rawPreview);
  }
  const baseFindings = preset.risks.map(
    (r) => mapBaseRiskToSkillFinding(r, nodeTitleMap, rawNodesById, lang)
  );
  const extra = runSupplementalSecurityChecks(
    rawNodesById,
    nodeTitleMap,
    knownSecrets,
    lang
  );
  const allFindings = [...baseFindings, ...extra.findings];
  const severityOrder = {
    High: 0,
    Medium: 1,
    Low: 2,
    Informational: 3
  };
  allFindings.sort(
    (a, b) => severityOrder[a.severity] - severityOrder[b.severity]
  );
  const countsBySeverity = {
    High: 0,
    Medium: 0,
    Low: 0,
    Informational: 0
  };
  for (const f of allFindings) {
    countsBySeverity[f.severity] += 1;
  }
  const nodeIds = allPresetNodes.map((n) => n.id);
  const nodeIdSet = new Set(nodeIds);
  const validEdges = rawEdges.filter(
    (e) => nodeIdSet.has(e.from) && nodeIdSet.has(e.to)
  );
  const inDegree = /* @__PURE__ */ new Map();
  const outDegree = /* @__PURE__ */ new Map();
  for (const id of nodeIds) {
    inDegree.set(id, 0);
    outDegree.set(id, 0);
  }
  for (const e of validEdges) {
    outDegree.set(e.from, (outDegree.get(e.from) ?? 0) + 1);
    inDegree.set(e.to, (inDegree.get(e.to) ?? 0) + 1);
  }
  const backEdgeKeys = detectBackEdges(nodeIds, validEdges);
  const inputs = [];
  const outputs = [];
  const externalDependencies = [];
  const errorConfiguredNodes = [];
  const nodeTypeCounts = {};
  const categoryCounts = {};
  const analyzedNodes = allPresetNodes.map((presetNode, idx) => {
    const rawNode = rawNodesById.get(presetNode.id) ?? {};
    const difyData = platform === "Dify" && rawNode.data && typeof rawNode.data === "object" ? rawNode.data : {};
    const n8nParams = platform === "n8n" && rawNode.parameters && typeof rawNode.parameters === "object" ? rawNode.parameters : {};
    const rawType = platform === "Dify" ? String(difyData.type ?? rawNode.type ?? "unknown") : String(rawNode.type ?? "unknown");
    const shortType = rawType.split(".").pop()?.toLowerCase() ?? rawType.toLowerCase();
    nodeTypeCounts[rawType] = (nodeTypeCounts[rawType] ?? 0) + 1;
    categoryCounts[presetNode.category] = (categoryCounts[presetNode.category] ?? 0) + 1;
    const inDeg = inDegree.get(presetNode.id) ?? 0;
    const outDeg = outDegree.get(presetNode.id) ?? 0;
    const isIsolated = inDeg === 0 && outDeg === 0;
    const isLoop = shortType === "iteration" || shortType === "loop" || shortType.includes("splitinbatches");
    const isBranch = presetNode.category === "condition" || shortType === "if-else" || shortType === "question-classifier" || shortType === "if" || shortType === "switch" || outDeg > 1;
    const isEntry = presetNode.category === "trigger" || shortType === "start" || !isIsolated && inDeg === 0;
    const isExit = presetNode.category === "output" || shortType === "end" || shortType === "answer" || !isIsolated && outDeg === 0;
    const safeTitle = redactText(presetNode.title, knownSecrets);
    const prefixEnMap = {
      \u5165\u53C2\u5B57\u6BB5: "Inputs",
      \u53C2\u6570\u6570\u91CF: "Input Count",
      \u6A21\u578B\u914D\u7F6E: "Model",
      \u63D0\u793A\u8BCD: "Prompt",
      \u6A21\u578B\u5382\u5546: "Provider",
      \u8BF7\u6C42\u76EE\u6807: "Target",
      \u9274\u6743\u65B9\u5F0F: "Auth",
      \u5DE5\u5177\u540D\u79F0: "Tool",
      \u63D0\u4F9B\u65B9: "Provider",
      \u6761\u4EF6\u5206\u652F: "Branches",
      \u9996\u6761\u89C4\u5219: "First Rule",
      \u5206\u7C7B\u6807\u7B7E: "Classes",
      \u8FD0\u884C\u73AF\u5883: "Runtime",
      \u8F93\u51FA\u5B57\u6BB5: "Outputs",
      \u68C0\u7D22\u77E5\u8BC6\u5E93: "Datasets",
      \u53EC\u56DE\u6A21\u5F0F: "Retrieval Mode",
      \u56DE\u590D\u6A21\u677F: "Reply Template",
      \u8F93\u51FA\u53D8\u91CF: "Outputs",
      \u8F93\u51FA\u884C\u4E3A: "Output Behavior",
      \u8282\u70B9\u7C7B\u578B: "Node Type",
      \u8BF4\u660E: "Description",
      \u76D1\u542C\u8DEF\u5F84: "Webhook Path",
      \u54CD\u5E94\u6A21\u5F0F: "Response Mode",
      \u8C03\u5EA6\u7B56\u7565: "Schedule",
      \u9274\u6743\u7C7B\u578B: "Auth",
      \u6A21\u578B\u5F15\u64CE: "Model",
      \u6267\u884C\u52A8\u4F5C: "Operation",
      \u8DEF\u7531\u7C7B\u578B: "Routing",
      \u811A\u672C\u8BED\u8A00: "Language",
      \u4EE3\u7801\u89C4\u6A21: "Script Size",
      \u76EE\u6807\u5730\u5740: "Target URL",
      \u6267\u884C\u64CD\u4F5C: "Operation",
      \u76EE\u6807\u9891\u9053: "Channel"
    };
    const translateValueEn = (val) => val.replace(/(\d+)\s*个输入变量/g, "$1 input variable(s)").replace(/(\d+)\s*个数据集/g, "$1 dataset(s)").replace(/(\d+)\s*组条件路由/g, "$1 condition branch(es)").replace(/(\d+)\s*行处理脚本/g, "$1 line(s)").replace(/(\d+)\s*个输出/g, "$1 output(s)").replace(/默认会话输入/g, "Default session input").replace(/默认大模型/g, "Default LLM").replace(/已配置系统提示词/g, "System prompt configured").replace(/无鉴权/g, "None").replace(/返回最终工作流结果/g, "Return workflow result").replace(/True \/ False 双分支/g, "True / False branches").replace(/多路条件分流/g, "Multi-way conditional routing").replace(/定时执行|定时调度/g, "Scheduled trigger").replace(/自定义脚本处理/g, "Custom script");
    const safeSummary = presetNode.summaryLines.map((line) => {
      const val = line.sensitive ? REDACTED_TOKEN : redactText(line.value, knownSecrets);
      if (lang === "en") {
        const enPrefix = prefixEnMap[line.prefix] ?? line.prefix;
        return `${enPrefix}: ${translateValueEn(val)}`;
      }
      return `${line.prefix}: ${val}`;
    });
    let modelInfo;
    if (platform === "Dify" && difyData.model && typeof difyData.model === "object") {
      const m = difyData.model;
      const provider = redactText(String(m.provider ?? "Unknown"), knownSecrets);
      const model = redactText(String(m.name ?? "Unknown"), knownSecrets);
      modelInfo = { provider, model };
      externalDependencies.push({
        service: provider !== "Unknown" ? `${provider} (${model})` : model,
        type: "llm",
        nodeId: presetNode.id,
        nodeTitle: safeTitle,
        target: model
      });
    } else if (platform === "n8n" && presetNode.category === "llm") {
      const rawModel = n8nParams.model ?? n8nParams.modelId;
      const modelName = typeof rawModel === "string" ? rawModel : rawModel && typeof rawModel === "object" ? String(rawModel.value ?? "Unknown") : "Unknown";
      const provider = rawType.split(".").pop() || "LLM";
      modelInfo = {
        provider: redactText(provider, knownSecrets),
        model: redactText(modelName, knownSecrets)
      };
      externalDependencies.push({
        service: `${modelInfo.provider} (${modelInfo.model})`,
        type: "llm",
        nodeId: presetNode.id,
        nodeTitle: safeTitle,
        target: modelInfo.model
      });
    }
    let httpInfo;
    if (platform === "Dify" && shortType === "http-request") {
      const method = String(difyData.method ?? "GET").toUpperCase();
      const rawUrl = typeof difyData.url === "string" ? difyData.url : "";
      const safeUrl = rawUrl ? redactUrl(rawUrl, knownSecrets) : "Unknown";
      const authObj = difyData.authorization && typeof difyData.authorization === "object" ? difyData.authorization : void 0;
      const authType = authObj?.type ? String(authObj.type) : "none";
      httpInfo = { method, url: safeUrl, authType };
      if (rawUrl) {
        externalDependencies.push({
          service: extractHostFromUrl(safeUrl),
          type: rawUrl.toLowerCase().includes("webhook") ? "webhook" : "http",
          nodeId: presetNode.id,
          nodeTitle: safeTitle,
          target: `${method} ${safeUrl}`
        });
      }
    } else if (platform === "n8n" && shortType.includes("httprequest")) {
      const method = String(
        n8nParams.method ?? n8nParams.requestMethod ?? "GET"
      ).toUpperCase();
      const rawUrl = typeof n8nParams.url === "string" ? n8nParams.url : "";
      const safeUrl = rawUrl ? redactUrl(rawUrl, knownSecrets) : "Unknown";
      const authType = String(n8nParams.authentication ?? "none");
      httpInfo = { method, url: safeUrl, authType };
      if (rawUrl) {
        externalDependencies.push({
          service: extractHostFromUrl(safeUrl),
          type: rawUrl.toLowerCase().includes("webhook") ? "webhook" : "http",
          nodeId: presetNode.id,
          nodeTitle: safeTitle,
          target: `${method} ${safeUrl}`
        });
      }
    } else if (platform === "Dify" && shortType === "tool") {
      const toolName = redactText(
        String(difyData.tool_label ?? difyData.tool_name ?? difyData.provider_name ?? "External Tool"),
        knownSecrets
      );
      externalDependencies.push({
        service: toolName,
        type: "tool",
        nodeId: presetNode.id,
        nodeTitle: safeTitle,
        target: redactText(String(difyData.provider_name ?? toolName), knownSecrets)
      });
    } else if (platform === "Dify" && shortType === "knowledge-retrieval") {
      const datasetIds = Array.isArray(difyData.dataset_ids) ? difyData.dataset_ids.map((d) => redactText(String(d), knownSecrets)) : [];
      externalDependencies.push({
        service: "Knowledge Base",
        type: "knowledge",
        nodeId: presetNode.id,
        nodeTitle: safeTitle,
        target: datasetIds.length > 0 ? datasetIds.join(", ") : "Unknown dataset"
      });
    } else if (platform === "n8n" && presetNode.category === "http" && !shortType.includes("httprequest")) {
      const serviceName = rawType.split(".").pop() || rawType;
      const targetUrl = typeof n8nParams.url === "string" ? redactUrl(n8nParams.url, knownSecrets) : String(n8nParams.operation ?? n8nParams.resource ?? serviceName);
      externalDependencies.push({
        service: serviceName,
        type: "integration",
        nodeId: presetNode.id,
        nodeTitle: safeTitle,
        target: redactText(targetUrl, knownSecrets)
      });
    }
    let codeInfo;
    if (platform === "Dify" && shortType === "code") {
      const codeStr = typeof difyData.code === "string" ? difyData.code : "";
      codeInfo = {
        language: String(difyData.code_language ?? "Unknown"),
        lineCount: codeStr ? codeStr.split(/\r?\n/).length : 0
      };
    } else if (platform === "n8n" && (shortType === "code" || shortType.startsWith("function"))) {
      const codeStr = String(
        n8nParams.jsCode ?? n8nParams.pythonCode ?? n8nParams.functionCode ?? ""
      );
      codeInfo = {
        language: String(n8nParams.language ?? "JavaScript"),
        lineCount: codeStr ? codeStr.split(/\r?\n/).length : 0
      };
    }
    if (platform === "Dify" && shortType === "start") {
      const vars = Array.isArray(difyData.variables) ? difyData.variables : [];
      for (const v of vars) {
        if (!v || typeof v !== "object") continue;
        const vr = v;
        const name = String(vr.variable ?? "").trim();
        if (!name) continue;
        inputs.push({
          name: redactText(name, knownSecrets),
          direction: "input",
          sourceNodeId: presetNode.id,
          sourceNodeTitle: safeTitle,
          type: String(vr.type ?? "Unknown"),
          required: typeof vr.required === "boolean" ? vr.required ? "Yes" : "No" : "Unknown"
        });
      }
    } else if (platform === "Dify" && (shortType === "end" || shortType === "answer")) {
      const outs = Array.isArray(difyData.outputs) ? difyData.outputs : [];
      for (const o of outs) {
        if (!o || typeof o !== "object") continue;
        const or = o;
        const name = String(or.variable ?? "").trim();
        if (!name) continue;
        outputs.push({
          name: redactText(name, knownSecrets),
          direction: "output",
          sourceNodeId: presetNode.id,
          sourceNodeTitle: safeTitle,
          type: String(or.value_type ?? "Unknown"),
          required: "N/A"
        });
      }
    } else if (platform === "n8n" && shortType === "webhook") {
      const method = String(n8nParams.httpMethod ?? "POST").toUpperCase();
      const webhookPath = typeof n8nParams.path === "string" ? n8nParams.path : "Unknown";
      inputs.push({
        name: `${method} /${webhookPath.replace(/^\//, "")}`,
        direction: "input",
        sourceNodeId: presetNode.id,
        sourceNodeTitle: safeTitle,
        type: "HTTP Webhook Payload",
        required: "Unknown"
      });
    } else if (platform === "n8n" && shortType === "respondtowebhook") {
      outputs.push({
        name: String(n8nParams.respondWith ?? "Webhook Response"),
        direction: "output",
        sourceNodeId: presetNode.id,
        sourceNodeTitle: safeTitle,
        type: "HTTP Response",
        required: "N/A"
      });
    }
    let errorHandling;
    if (platform === "Dify") {
      const errStrat = difyData.error_strategy;
      const retryCfg = difyData.retry_config;
      const parts = [];
      if (typeof errStrat === "string" && errStrat && errStrat !== "none") {
        parts.push(`error_strategy=${errStrat}`);
      }
      if (retryCfg && retryCfg.retry_enabled) {
        parts.push(`retry(max=${String(retryCfg.max_retries ?? "unknown")})`);
      }
      if (parts.length > 0) {
        errorHandling = parts.join(", ");
      }
    } else if (platform === "n8n") {
      const parts = [];
      if (typeof rawNode.onError === "string" && rawNode.onError) {
        parts.push(`onError=${rawNode.onError}`);
      }
      if (rawNode.continueOnFail === true) {
        parts.push("continueOnFail=true");
      }
      if (rawNode.retryOnFail === true) {
        parts.push(`retryOnFail(maxTries=${String(rawNode.maxTries ?? "unknown")})`);
      }
      if (parts.length > 0) {
        errorHandling = parts.join(", ");
      }
    }
    if (errorHandling) {
      errorConfiguredNodes.push({
        nodeId: presetNode.id,
        nodeTitle: safeTitle,
        strategy: errorHandling
      });
    }
    const localizedCategoryLabel = lang === "zh-CN" ? presetNode.categoryLabel : isLoop ? "Loop" : presetNode.category === "trigger" ? "Trigger" : presetNode.category === "llm" ? "LLM" : presetNode.category === "condition" ? "Condition" : presetNode.category === "http" ? "HTTP" : presetNode.category === "code" ? "Code" : presetNode.category === "knowledge" ? "Knowledge" : "Output";
    return {
      id: presetNode.id,
      mermaidId: `N${idx + 1}`,
      title: safeTitle,
      rawType,
      category: presetNode.category,
      categoryLabel: localizedCategoryLabel,
      isEntry,
      isExit,
      isBranch,
      isLoop,
      isIsolated,
      inDegree: inDeg,
      outDegree: outDeg,
      summary: safeSummary,
      metaBadge: presetNode.metaBadge ? redactText(presetNode.metaBadge, knownSecrets) : void 0,
      modelInfo,
      httpInfo,
      codeInfo,
      errorHandling
    };
  });
  const analyzedNodeMap = new Map(analyzedNodes.map((n) => [n.id, n]));
  const analyzedEdges = validEdges.map((e) => ({
    id: e.id,
    from: e.from,
    to: e.to,
    fromTitle: analyzedNodeMap.get(e.from)?.title ?? e.from,
    toTitle: analyzedNodeMap.get(e.to)?.title ?? e.to,
    label: e.label ? redactText(e.label, knownSecrets) : void 0,
    isConditional: e.isConditional,
    isBackEdge: backEdgeKeys.has(`${e.from}->${e.to}`)
  }));
  const entryNodeIds = analyzedNodes.filter((n) => n.isEntry).map((n) => n.id);
  const exitNodeIds = analyzedNodes.filter((n) => n.isExit).map((n) => n.id);
  const branchNodeIds = analyzedNodes.filter((n) => n.isBranch).map((n) => n.id);
  const loopNodeIds = analyzedNodes.filter((n) => n.isLoop).map((n) => n.id);
  const isolatedNodeIds = analyzedNodes.filter((n) => n.isIsolated).map((n) => n.id);
  const unconnectedNodeIds = analyzedNodes.filter((n) => n.inDegree === 0 && !n.isEntry && !n.isIsolated).map((n) => n.id);
  const cycleEdges = analyzedEdges.filter((e) => e.isBackEdge).map((e) => ({ from: e.from, to: e.to }));
  const hasMultipleEntries = entryNodeIds.length > 1;
  const hasMultipleExits = exitNodeIds.length > 1;
  const hasParallelBranches = analyzedNodes.some((n) => n.outDegree > 1);
  const hasCyclesOrLoops = loopNodeIds.length > 0 || cycleEdges.length > 0;
  const isLinear = !hasMultipleEntries && !hasMultipleExits && !hasParallelBranches && !hasCyclesOrLoops && isolatedNodeIds.length === 0;
  const estimatedCyclomaticComplexity = Math.max(
    1,
    analyzedEdges.length - analyzedNodes.length + 2
  );
  const topology = {
    entryNodeIds,
    exitNodeIds,
    branchNodeIds,
    loopNodeIds,
    cycleEdges,
    isolatedNodeIds,
    unconnectedNodeIds,
    hasMultipleEntries,
    hasMultipleExits,
    hasParallelBranches,
    hasCyclesOrLoops,
    isLinear,
    estimatedCyclomaticComplexity
  };
  const n8nSettings = platform === "n8n" && rawDoc.settings && typeof rawDoc.settings === "object" ? rawDoc.settings : {};
  const hasGlobalErrorWorkflow = Boolean(n8nSettings.errorWorkflow);
  const errorHandlingSummary = errorConfiguredNodes.length > 0 || hasGlobalErrorWorkflow ? lang === "zh-CN" ? `\u68C0\u6D4B\u5230 ${errorConfiguredNodes.length} \u4E2A\u8282\u70B9\u914D\u7F6E\u4E86\u663E\u5F0F\u5F02\u5E38\u5904\u7406/\u91CD\u8BD5\u7B56\u7565${hasGlobalErrorWorkflow ? "\uFF0C\u4E14\u914D\u7F6E\u4E86\u5168\u5C40 Error Workflow" : ""}\u3002` : `Detected explicit error handling or retry settings on ${errorConfiguredNodes.length} node(s)${hasGlobalErrorWorkflow ? ", plus a global Error Workflow" : ""}.` : lang === "zh-CN" ? "\u672A\u5728\u5DE5\u4F5C\u6D41\u5BFC\u51FA\u6587\u4EF6\u4E2D\u68C0\u6D4B\u5230\u663E\u5F0F\u7684\u8282\u70B9\u7EA7\u91CD\u8BD5\u6216\u5F02\u5E38\u5904\u7406\u914D\u7F6E\uFF08\u5EFA\u8BAE\u4EBA\u5DE5\u786E\u8BA4\u8FD0\u884C\u73AF\u5883\u7684\u5168\u5C40\u5BB9\u9519\u673A\u5236\uFF09\u3002" : "No explicit node-level retry or error-handling configuration was detected in the workflow export (manual verification recommended).";
  const optimizations = buildOptimizationSuggestions(
    analyzedNodes,
    topology,
    allFindings,
    errorConfiguredNodes.length,
    hasGlobalErrorWorkflow,
    lang
  );
  const manualVerificationItems = buildManualVerificationItems(
    analyzedNodes,
    inputs,
    outputs,
    externalDependencies,
    allFindings,
    errorConfiguredNodes.length,
    hasGlobalErrorWorkflow,
    lang
  );
  const envMap = /* @__PURE__ */ new Map();
  for (const f of allFindings) {
    if (f.envVarName && !envMap.has(f.envVarName)) {
      envMap.set(f.envVarName, `${f.nodeTitle} (${f.title})`);
    }
  }
  const envVarRecommendations = Array.from(envMap.entries()).map(
    ([name, reason]) => ({ name, reason })
  );
  const mermaid = generateMermaidDiagram(
    analyzedNodes,
    analyzedEdges,
    knownSecrets
  );
  const workflowDescription = platform === "Dify" && rawDoc.app && typeof rawDoc.app === "object" && typeof rawDoc.app.description === "string" && String(rawDoc.app.description).trim() ? redactText(
    String(rawDoc.app.description).trim(),
    knownSecrets
  ) : lang === "zh-CN" ? "\u672A\u77E5\uFF08\u5DE5\u4F5C\u6D41\u5BFC\u51FA\u6587\u4EF6\u672A\u63D0\u4F9B\u63CF\u8FF0\u5B57\u6BB5\uFF09" : "Unknown (no description field provided in the workflow export)";
  return {
    schemaVersion: "1.0.0",
    tool: {
      name: "FlowCard",
      skillName: "flowcard",
      version: "1.0.0",
      mode: "static-local-analysis"
    },
    language: lang,
    workflow: {
      name: redactText(preset.fullTitle, knownSecrets),
      platform,
      version: redactText(preset.version, knownSecrets),
      fileName,
      description: workflowDescription,
      nodeCount: analyzedNodes.length,
      edgeCount: analyzedEdges.length,
      nodeTypeCounts,
      categoryCounts
    },
    topology,
    nodes: analyzedNodes,
    edges: analyzedEdges,
    inputs,
    outputs,
    externalDependencies,
    errorHandling: {
      configuredNodes: errorConfiguredNodes,
      hasGlobalErrorWorkflow,
      summary: errorHandlingSummary
    },
    security: {
      staticAnalysisNotice: lang === "zh-CN" ? "\u672C\u62A5\u544A\u57FA\u4E8E\u672C\u5730\u9759\u6001\u6A21\u5F0F\u5339\u914D\u751F\u6210\uFF0C\u4E0D\u4F1A\u6267\u884C\u5DE5\u4F5C\u6D41\u3001\u4E0D\u4F1A\u9A8C\u8BC1\u5728\u7EBF\u51ED\u8BC1\u6709\u6548\u6027\uFF0C\u4E5F\u65E0\u6CD5\u4FDD\u8BC1\u53D1\u73B0\u6240\u6709\u5B89\u5168\u9690\u60A3\u3002" : "This report is generated via local static pattern matching. It does not execute the workflow, validate live credentials, or guarantee detection of all security issues.",
      totalFindings: allFindings.length,
      countsBySeverity,
      findings: allFindings,
      envVarRecommendations
    },
    optimizations,
    manualVerificationItems,
    untrustedInputNotice: {
      executedCode: false,
      evaluatedExpressions: false,
      contactedUrls: false,
      followedEmbeddedInstructions: false,
      promptInjectionSignalsDetected: extra.promptInjectionSignals
    },
    mermaid
  };
}
function buildOptimizationSuggestions(nodes, topology, findings, errorConfiguredCount, hasGlobalErrorWorkflow, lang) {
  const suggestions = [];
  const nodeTitleById = new Map(nodes.map((n) => [n.id, n.title]));
  if (topology.isolatedNodeIds.length > 0) {
    const names = topology.isolatedNodeIds.map((id) => nodeTitleById.get(id) ?? id);
    suggestions.push({
      id: "opt-isolated-nodes",
      category: "isolated",
      severity: "Medium",
      title: lang === "zh-CN" ? "\u5EFA\u8BAE\u68C0\u67E5\u5B64\u7ACB\u8282\u70B9\uFF08\u65E0\u4EFB\u4F55\u5165\u8FB9\u6216\u51FA\u8FB9\uFF09" : "Recommended to verify isolated nodes (no incoming or outgoing edges)",
      detail: lang === "zh-CN" ? `\u68C0\u6D4B\u5230 ${names.length} \u4E2A\u5B64\u7ACB\u8282\u70B9\uFF1A${names.join("\u3001")}\u3002\u5EFA\u8BAE\u68C0\u67E5\u662F\u5426\u4E3A\u5E9F\u5F03\u8282\u70B9\u6216\u9057\u6F0F\u8FDE\u7EBF\u3002` : `Detected ${names.length} isolated node(s): ${names.join(", ")}. Recommended to verify whether they are unused or missing connections.`,
      affectedNodes: names,
      advisory: true
    });
  }
  if (topology.unconnectedNodeIds.length > 0) {
    const names = topology.unconnectedNodeIds.map(
      (id) => nodeTitleById.get(id) ?? id
    );
    suggestions.push({
      id: "opt-unconnected-nodes",
      category: "unconnected",
      severity: "Low",
      title: lang === "zh-CN" ? "\u5EFA\u8BAE\u68C0\u67E5\u65E0\u4E0A\u6E38\u8FDE\u63A5\u7684\u975E\u89E6\u53D1\u5668\u8282\u70B9" : "Recommended to verify non-trigger nodes without incoming edges",
      detail: lang === "zh-CN" ? `\u4EE5\u4E0B\u8282\u70B9\u6CA1\u6709\u4E0A\u6E38\u8FDE\u7EBF\uFF1A${names.join("\u3001")}\u3002\u5EFA\u8BAE\u68C0\u67E5\u662F\u5426\u4E3A\u72EC\u7ACB\u5165\u53E3\u6216\u8FDE\u63A5\u9057\u6F0F\u3002` : `The following nodes have no incoming connections: ${names.join(", ")}. Recommended to verify whether they are intentional entry points.`,
      affectedNodes: names,
      advisory: true
    });
  }
  const urlGroups = /* @__PURE__ */ new Map();
  const nameGroups = /* @__PURE__ */ new Map();
  for (const n of nodes) {
    if (n.httpInfo && n.httpInfo.url && n.httpInfo.url !== "Unknown") {
      const key = `${n.httpInfo.method} ${n.httpInfo.url}`;
      if (!urlGroups.has(key)) urlGroups.set(key, []);
      urlGroups.get(key).push(n.title);
    }
    const lowerName = n.title.toLowerCase();
    if (!nameGroups.has(lowerName)) nameGroups.set(lowerName, []);
    nameGroups.get(lowerName).push(n.title);
  }
  for (const [endpoint, titles] of urlGroups.entries()) {
    if (titles.length > 1) {
      suggestions.push({
        id: `opt-dup-http-${suggestions.length + 1}`,
        category: "duplicate_config",
        severity: "Low",
        title: lang === "zh-CN" ? "\u5EFA\u8BAE\u68C0\u67E5\u91CD\u590D\u7684 HTTP \u63A5\u53E3\u914D\u7F6E" : "Recommended to verify duplicated HTTP endpoint configuration",
        detail: lang === "zh-CN" ? `\u591A\u4E2A\u8282\u70B9\uFF08${titles.join("\u3001")}\uFF09\u6307\u5411\u76F8\u540C\u7AEF\u70B9 \`${endpoint}\`\uFF0C\u5EFA\u8BAE\u68C0\u67E5\u662F\u5426\u53EF\u62BD\u79BB\u590D\u7528\u914D\u7F6E\u6216\u7EDF\u4E00\u57FA\u7840\u5730\u5740\u53D8\u91CF\u3002` : `Multiple nodes (${titles.join(", ")}) target the same endpoint \`${endpoint}\`. Recommended to verify whether shared base URL variables or reusable sub-workflows can reduce duplication.`,
        affectedNodes: titles,
        advisory: true
      });
    }
  }
  const genericNameRe = /^(?:http request|code|llm|if|switch|set|node|节点)\s*#?\d*$/i;
  const genericNamedNodes = nodes.filter((n) => genericNameRe.test(n.title.trim())).map((n) => n.title);
  const dupNamedNodes = Array.from(nameGroups.values()).filter((arr) => arr.length > 1).flat();
  if (genericNamedNodes.length > 0 || dupNamedNodes.length > 0) {
    const affected = Array.from(/* @__PURE__ */ new Set([...genericNamedNodes, ...dupNamedNodes]));
    suggestions.push({
      id: "opt-node-naming",
      category: "naming",
      severity: "Informational",
      title: lang === "zh-CN" ? "\u5EFA\u8BAE\u68C0\u67E5\u8282\u70B9\u547D\u540D\u6E05\u6670\u5EA6" : "Recommended to review node naming clarity",
      detail: lang === "zh-CN" ? `\u68C0\u6D4B\u5230\u9ED8\u8BA4\u6CDB\u5316\u540D\u79F0\u6216\u91CD\u590D\u540D\u79F0\u8282\u70B9\uFF08${affected.join("\u3001")}\uFF09\uFF0C\u5EFA\u8BAE\u8D4B\u4E88\u5177\u4E1A\u52A1\u8BED\u4E49\u7684\u552F\u4E00\u540D\u79F0\u4EE5\u63D0\u5347\u4EA4\u63A5\u53EF\u8BFB\u6027\u3002` : `Detected generic or duplicate node names (${affected.join(", ")}). Recommended to use descriptive, unique business names for easier handover.`,
      affectedNodes: affected,
      advisory: true
    });
  }
  const externalCallNodes = nodes.filter((n) => n.category === "http" || n.category === "llm" || n.category === "code").map((n) => n.title);
  if (externalCallNodes.length > 0 && errorConfiguredCount === 0 && !hasGlobalErrorWorkflow) {
    suggestions.push({
      id: "opt-error-handling",
      category: "error_handling",
      severity: "Medium",
      title: lang === "zh-CN" ? "\u5EFA\u8BAE\u68C0\u67E5\u5916\u90E8\u8C03\u7528\u4E0E\u811A\u672C\u8282\u70B9\u7684\u5F02\u5E38\u5904\u7406\u673A\u5236" : "Recommended to verify error handling on external call and code nodes",
      detail: lang === "zh-CN" ? `\u5DE5\u4F5C\u6D41\u5305\u542B ${externalCallNodes.length} \u4E2A LLM/HTTP/\u4EE3\u7801\u8282\u70B9\uFF0C\u4F46\u5BFC\u51FA\u6587\u4EF6\u4E2D\u672A\u68C0\u6D4B\u5230\u663E\u5F0F\u91CD\u8BD5\u6216\u9519\u8BEF\u5206\u652F\u914D\u7F6E\uFF0C\u5EFA\u8BAE\u68C0\u67E5\u751F\u4EA7\u5BB9\u9519\u65B9\u6848\u3002` : `The workflow includes ${externalCallNodes.length} LLM/HTTP/code node(s) without explicit retry or error-branch settings in the export. Recommended to verify failure handling before production deployment.`,
      affectedNodes: externalCallNodes.slice(0, 8),
      advisory: true
    });
  }
  const credFindings = findings.filter(
    (f) => f.severity === "High" || f.severity === "Medium"
  );
  if (credFindings.length > 0) {
    suggestions.push({
      id: "opt-credentials",
      category: "credentials",
      severity: "High",
      title: lang === "zh-CN" ? "\u5EFA\u8BAE\u5C06\u786C\u7F16\u7801\u654F\u611F\u4FE1\u606F\u8FC1\u79FB\u81F3\u73AF\u5883\u53D8\u91CF\u6216\u51ED\u8BC1\u6258\u7BA1" : "Recommended to migrate hardcoded secrets to environment variables or secret storage",
      detail: lang === "zh-CN" ? `\u9759\u6001\u626B\u63CF\u5171\u68C0\u51FA ${credFindings.length} \u9879\u9AD8/\u4E2D\u98CE\u9669\u914D\u7F6E\uFF0C\u5EFA\u8BAE\u5728\u5171\u4EAB\u6216\u90E8\u7F72\u524D\u5B8C\u6210\u62BD\u79BB\u4E0E\u51ED\u8BC1\u8F6E\u6362\u3002` : `Static checks flagged ${credFindings.length} High/Medium finding(s). Recommended to externalize secrets and rotate any exposed credentials prior to sharing.`,
      affectedNodes: Array.from(new Set(credFindings.map((f) => f.nodeTitle))),
      advisory: true
    });
  }
  if (nodes.length >= 12 || topology.estimatedCyclomaticComplexity >= 6) {
    suggestions.push({
      id: "opt-complexity",
      category: "complexity",
      severity: "Informational",
      title: lang === "zh-CN" ? "\u5EFA\u8BAE\u5173\u6CE8\u5DE5\u4F5C\u6D41\u89C4\u6A21\u4E0E\u5206\u652F\u590D\u6742\u5EA6" : "Recommended to monitor workflow size and branching complexity",
      detail: lang === "zh-CN" ? `\u5F53\u524D\u5DE5\u4F5C\u6D41\u5305\u542B ${nodes.length} \u4E2A\u8282\u70B9\uFF08\u4F30\u7B97\u5708\u590D\u6742\u5EA6 ${topology.estimatedCyclomaticComplexity}\uFF09\uFF0C\u5EFA\u8BAE\u68C0\u67E5\u662F\u5426\u53EF\u6309\u4E1A\u52A1\u5B50\u57DF\u62C6\u5206\u4E3A\u5B50\u5DE5\u4F5C\u6D41\u4EE5\u964D\u4F4E\u7EF4\u62A4\u6210\u672C\u3002` : `The workflow has ${nodes.length} nodes (estimated cyclomatic complexity: ${topology.estimatedCyclomaticComplexity}). Recommended to consider modularizing into sub-workflows for maintainability.`,
      affectedNodes: [],
      advisory: true
    });
  }
  return suggestions;
}
function buildManualVerificationItems(nodes, inputs, outputs, deps, findings, errorConfiguredCount, hasGlobalErrorWorkflow, lang) {
  const items = [];
  if (inputs.length === 0) {
    items.push(
      lang === "zh-CN" ? "\u5DE5\u4F5C\u6D41\u8F93\u5165\u53C2\u6570\u672A\u5728\u5BFC\u51FA\u6587\u4EF6\u4E2D\u663E\u5F0F\u58F0\u660E\uFF0C\u9700\u4EBA\u5DE5\u786E\u8BA4\u89E6\u53D1\u65B9\u5F0F\u4E0E\u5165\u53C2\u7ED3\u6784\u3002" : "Input parameters were not explicitly declared in the export; manually verify trigger payloads and required fields."
    );
  }
  if (outputs.length === 0) {
    items.push(
      lang === "zh-CN" ? "\u5DE5\u4F5C\u6D41\u8F93\u51FA\u53D8\u91CF\u672A\u5728\u5BFC\u51FA\u6587\u4EF6\u4E2D\u663E\u5F0F\u58F0\u660E\uFF0C\u9700\u4EBA\u5DE5\u786E\u8BA4\u6700\u7EC8\u54CD\u5E94\u683C\u5F0F\u4E0E\u4E0B\u6E38\u6D88\u8D39\u65B9\u3002" : "Output variables were not explicitly declared in the export; manually verify final response schema and downstream consumers."
    );
  }
  if (deps.length > 0) {
    items.push(
      lang === "zh-CN" ? `\u5DF2\u8BC6\u522B ${deps.length} \u9879\u5916\u90E8\u670D\u52A1/\u6A21\u578B\u4F9D\u8D56\uFF0C\u9700\u4EBA\u5DE5\u786E\u8BA4\u751F\u4EA7\u73AF\u5883\u7684\u7F51\u7EDC\u8FDE\u901A\u6027\u3001\u901F\u7387\u9650\u5236\u4E0E\u51ED\u8BC1\u6743\u9650\u3002` : `Identified ${deps.length} external service/model dependency reference(s); manually verify production network access, rate limits, and credential scopes.`
    );
  }
  if (nodes.some((n) => n.category === "code")) {
    items.push(
      lang === "zh-CN" ? "\u5DE5\u4F5C\u6D41\u5305\u542B\u4EE3\u7801\u8282\u70B9\uFF08\u9759\u6001\u5206\u6790\u672A\u6267\u884C\u4EE3\u7801\uFF09\uFF0C\u9700\u4EBA\u5DE5\u5BA1\u8BA1\u4EE3\u7801\u903B\u8F91\u3001\u7B2C\u4E09\u65B9\u4F9D\u8D56\u5305\u53CA\u8FB9\u754C\u5F02\u5E38\u5904\u7406\u3002" : "Workflow contains code node(s) that were not executed during static analysis; manually review script logic, runtime packages, and edge-case handling."
    );
  }
  if (errorConfiguredCount === 0 && !hasGlobalErrorWorkflow) {
    items.push(
      lang === "zh-CN" ? "\u672A\u68C0\u6D4B\u5230\u663E\u5F0F\u5F02\u5E38\u5904\u7406\u914D\u7F6E\uFF0C\u9700\u4EBA\u5DE5\u786E\u8BA4\u8D85\u65F6\u3001\u91CD\u8BD5\u3001\u544A\u8B66\u4E0E\u5931\u8D25\u964D\u7EA7\u7B56\u7565\u3002" : "No explicit error-handling settings detected; manually verify timeout, retry, alerting, and fallback behavior."
    );
  }
  if (findings.length > 0) {
    items.push(
      lang === "zh-CN" ? "\u9700\u4EBA\u5DE5\u590D\u6838\u6240\u6709\u5B89\u5168\u544A\u8B66\u9879\uFF0C\u533A\u5206\u771F\u5B9E\u751F\u4EA7\u51ED\u8BC1\u4E0E\u6D4B\u8BD5\u5360\u4F4D\u503C\uFF0C\u5E76\u786E\u8BA4\u76EE\u6807\u90E8\u7F72\u73AF\u5883\u7684\u5BC6\u94A5\u6CE8\u5165\u65B9\u5F0F\u3002" : "Manually review all security findings to confirm real credentials vs. test fixtures and verify secret injection in the target environment."
    );
  }
  items.push(
    lang === "zh-CN" ? "\u90E8\u7F72\u73AF\u5883\u3001\u5B9E\u9645\u4E1A\u52A1 SLA\u3001\u8C03\u7528\u6210\u672C\u4E0E\u8FD0\u884C\u65F6\u884C\u4E3A\u65E0\u6CD5\u4ECE\u9759\u6001\u914D\u7F6E\u6587\u4EF6\u786E\u8BA4\uFF0C\u9700\u7ED3\u5408\u8FD0\u884C\u5E73\u53F0\u6838\u5B9E\u3002" : "Deployment environment, runtime SLAs, operating cost, and actual execution behavior cannot be confirmed from static files alone."
  );
  return items;
}

// skill-src/reporters.ts
function escCell(text) {
  return String(text ?? "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
}
function formatTopologyMode(report, lang) {
  const { topology } = report;
  const flags = [];
  if (topology.hasMultipleEntries) {
    flags.push(lang === "zh-CN" ? "\u591A\u5165\u53E3" : "multiple entry points");
  }
  if (topology.hasMultipleExits) {
    flags.push(lang === "zh-CN" ? "\u591A\u51FA\u53E3" : "multiple exit points");
  }
  if (topology.hasParallelBranches) {
    flags.push(lang === "zh-CN" ? "\u6761\u4EF6\u6216\u5E76\u884C\u5206\u652F" : "conditional or parallel branches");
  }
  if (topology.hasCyclesOrLoops) {
    flags.push(lang === "zh-CN" ? "\u5FAA\u73AF\u6216\u73AF\u8DEF\u7ED3\u6784" : "loops or cycles");
  }
  if (topology.isolatedNodeIds.length > 0) {
    flags.push(lang === "zh-CN" ? "\u5B58\u5728\u5B64\u7ACB\u8282\u70B9" : "isolated nodes present");
  }
  if (flags.length === 0) {
    return lang === "zh-CN" ? "\u5355\u5165\u53E3\u5355\u51FA\u53E3\u7684\u7EBF\u6027\u7ED3\u6784" : "Single-entry, single-exit linear graph";
  }
  return lang === "zh-CN" ? `\u975E\u7EBF\u6027\u56FE\u7ED3\u6784\uFF08\u5305\u542B\uFF1A${flags.join("\u3001")}\uFF09\uFF0C\u4EE5\u4E0B\u6309\u771F\u5B9E\u56FE\u62D3\u6251\u5173\u7CFB\u63CF\u8FF0\uFF0C\u4E0D\u5F3A\u884C\u7B80\u5316\u4E3A\u5355\u4E00\u7EBF\u6027\u987A\u5E8F\u3002` : `Non-linear graph topology (${flags.join(", ")}). Execution relationships are documented as a directed graph rather than a single linear sequence.`;
}
function buildExecutionRelationsList(report, lang) {
  const nodeMap = new Map(report.nodes.map((n) => [n.id, n]));
  const lines = [];
  const entries = report.topology.entryNodeIds.map((id) => nodeMap.get(id)?.title ?? id).join(", ");
  const exits = report.topology.exitNodeIds.map((id) => nodeMap.get(id)?.title ?? id).join(", ");
  if (lang === "zh-CN") {
    lines.push(`- **\u5165\u53E3\u8282\u70B9**\uFF1A${entries || "\u672A\u77E5\uFF08\u9700\u4EBA\u5DE5\u786E\u8BA4\uFF09"}`);
    lines.push(`- **\u51FA\u53E3\u8282\u70B9**\uFF1A${exits || "\u672A\u77E5\uFF08\u9700\u4EBA\u5DE5\u786E\u8BA4\uFF09"}`);
    lines.push(`- **\u62D3\u6251\u7279\u5F81**\uFF1A${formatTopologyMode(report, lang)}`);
    if (report.topology.branchNodeIds.length > 0) {
      const branches = report.topology.branchNodeIds.map((id) => nodeMap.get(id)?.title ?? id).join("\u3001");
      lines.push(`- **\u5206\u652F\u8282\u70B9**\uFF1A${branches}`);
    }
    if (report.topology.loopNodeIds.length > 0 || report.topology.cycleEdges.length > 0) {
      const loopNames = report.topology.loopNodeIds.map((id) => nodeMap.get(id)?.title ?? id).join("\u3001");
      const cycleDesc = report.topology.cycleEdges.map(
        (c) => `${nodeMap.get(c.from)?.title ?? c.from} -> ${nodeMap.get(c.to)?.title ?? c.to}`
      ).join("\uFF1B");
      lines.push(
        `- **\u5FAA\u73AF/\u73AF\u8DEF**\uFF1A${[loopNames, cycleDesc].filter(Boolean).join(" | ")}`
      );
    }
  } else {
    lines.push(`- **Entry Nodes**: ${entries || "Unknown (manual verification required)"}`);
    lines.push(`- **Exit Nodes**: ${exits || "Unknown (manual verification required)"}`);
    lines.push(`- **Topology Characteristics**: ${formatTopologyMode(report, lang)}`);
    if (report.topology.branchNodeIds.length > 0) {
      const branches = report.topology.branchNodeIds.map((id) => nodeMap.get(id)?.title ?? id).join(", ");
      lines.push(`- **Branching Nodes**: ${branches}`);
    }
    if (report.topology.loopNodeIds.length > 0 || report.topology.cycleEdges.length > 0) {
      const loopNames = report.topology.loopNodeIds.map((id) => nodeMap.get(id)?.title ?? id).join(", ");
      const cycleDesc = report.topology.cycleEdges.map(
        (c) => `${nodeMap.get(c.from)?.title ?? c.from} -> ${nodeMap.get(c.to)?.title ?? c.to}`
      ).join("; ");
      lines.push(
        `- **Loops / Cycles**: ${[loopNames, cycleDesc].filter(Boolean).join(" | ")}`
      );
    }
  }
  lines.push("");
  if (report.edges.length === 0) {
    lines.push(
      lang === "zh-CN" ? "> \u5BFC\u51FA\u6587\u4EF6\u4E2D\u672A\u68C0\u6D4B\u5230\u663E\u5F0F\u8282\u70B9\u8FDE\u63A5\u5173\u7CFB\u3002" : "> No explicit node connections were detected in the workflow export."
    );
  } else {
    lines.push(
      lang === "zh-CN" ? "| \u6E90\u8282\u70B9 | \u76EE\u6807\u8282\u70B9 | \u5206\u652F/\u8FDE\u7EBF\u6807\u7B7E | \u56DE\u8FB9(\u5FAA\u73AF) |" : "| Source Node | Target Node | Branch / Edge Label | Back-Edge (Cycle) |"
    );
    lines.push("| --- | --- | --- | --- |");
    for (const e of report.edges) {
      lines.push(
        `| ${escCell(e.fromTitle)} | ${escCell(e.toTitle)} | ${escCell(e.label || "\u2014")} | ${e.isBackEdge ? lang === "zh-CN" ? "\u662F" : "Yes" : lang === "zh-CN" ? "\u5426" : "No"} |`
      );
    }
  }
  return lines.join("\n");
}
function buildSecurityFindingsMarkdown(report, lang) {
  const { findings, countsBySeverity, staticAnalysisNotice } = report.security;
  const lines = [];
  lines.push(`> ${staticAnalysisNotice}`);
  lines.push("");
  if (lang === "zh-CN") {
    lines.push(
      `- **High\uFF08\u9AD8\u5371\uFF09**: ${countsBySeverity.High} | **Medium\uFF08\u4E2D\u5371\uFF09**: ${countsBySeverity.Medium} | **Low\uFF08\u4F4E\u5371\uFF09**: ${countsBySeverity.Low} | **Informational\uFF08\u63D0\u793A\uFF09**: ${countsBySeverity.Informational}`
    );
  } else {
    lines.push(
      `- **High**: ${countsBySeverity.High} | **Medium**: ${countsBySeverity.Medium} | **Low**: ${countsBySeverity.Low} | **Informational**: ${countsBySeverity.Informational}`
    );
  }
  lines.push("");
  if (findings.length === 0) {
    lines.push(
      lang === "zh-CN" ? "\u672A\u901A\u8FC7\u9759\u6001\u89C4\u5219\u68C0\u51FA\u660E\u663E\u51ED\u8BC1\u6CC4\u9732\u6216\u9AD8\u98CE\u9669\u914D\u7F6E\u3002\u4ECD\u5EFA\u8BAE\u5728\u5171\u4EAB\u6216\u90E8\u7F72\u524D\u8FDB\u884C\u4EBA\u5DE5\u590D\u6838\u3002" : "No obvious hardcoded credentials or high-risk patterns were flagged by static checks. Manual review is still recommended before sharing or deploying."
    );
    return lines.join("\n");
  }
  for (let i = 0; i < findings.length; i++) {
    const f = findings[i];
    if (lang === "zh-CN") {
      lines.push(`### ${i + 1}. [${f.severity}] ${f.title}`);
      lines.push(`- **\u6240\u5728\u8282\u70B9**: ${f.nodeTitle} (\`${f.nodeId}\`)`);
      lines.push(`- **\u6D89\u53CA\u5B57\u6BB5**: \`${f.field}\``);
      lines.push(`- **\u8131\u654F\u503C**: \`${f.redactedValue}\``);
      lines.push(`- **\u98CE\u9669\u63CF\u8FF0**: ${f.description}`);
      lines.push(`- **\u4FEE\u590D\u5EFA\u8BAE**: ${f.remediation}`);
      lines.push("");
    } else {
      lines.push(`### ${i + 1}. [${f.severity}] ${f.title}`);
      lines.push(`- **Node**: ${f.nodeTitle} (\`${f.nodeId}\`)`);
      lines.push(`- **Field**: \`${f.field}\``);
      lines.push(`- **Redacted Value**: \`${f.redactedValue}\``);
      lines.push(`- **Description**: ${f.description}`);
      lines.push(`- **Remediation**: ${f.remediation}`);
      lines.push("");
    }
  }
  return lines.join("\n");
}
function generateOverviewMarkdown(report) {
  const lang = report.language;
  const isZh = lang === "zh-CN";
  const nodeTypeSummary = Object.entries(report.workflow.nodeTypeCounts).map(([t, c]) => `\`${t}\` (${c})`).join(", ");
  const depsSection = report.externalDependencies.length > 0 ? [
    isZh ? "| \u670D\u52A1/\u4F9D\u8D56 | \u7C7B\u522B | \u6240\u5728\u8282\u70B9 | \u8131\u654F\u76EE\u6807 |" : "| Service / Dependency | Type | Node | Redacted Target |",
    "| --- | --- | --- | --- |",
    ...report.externalDependencies.map(
      (d) => `| ${escCell(d.service)} | ${escCell(d.type)} | ${escCell(d.nodeTitle)} | \`${escCell(d.target)}\` |`
    )
  ].join("\n") : isZh ? "\u672A\u68C0\u6D4B\u5230\u663E\u5F0F\u5916\u90E8\u670D\u52A1\u4F9D\u8D56\uFF08\u5982\u9700\u786E\u8BA4\u4EE3\u7801\u8282\u70B9\u5185\u90E8\u8C03\u7528\uFF0C\u8BF7\u4EBA\u5DE5\u6838\u67E5\uFF09\u3002" : "No explicit external service dependencies detected (manually review any code nodes for implicit calls).";
  const optSection = report.optimizations.length > 0 ? report.optimizations.map(
    (o, idx) => `${idx + 1}. **[${o.severity}] ${o.title}** \u2014 ${o.detail}`
  ).join("\n") : isZh ? "\u57FA\u4E8E\u5F53\u524D\u9759\u6001\u89C4\u5219\uFF0C\u672A\u53D1\u73B0\u660E\u663E\u7ED3\u6784\u6216\u914D\u7F6E\u4F18\u5316\u9879\u3002" : "No obvious structural or configuration improvements flagged by static checks.";
  const manualSection = report.manualVerificationItems.map((item) => `- ${item}`).join("\n");
  if (isZh) {
    return `# \u5DE5\u4F5C\u6D41\u7ED3\u6784\u6982\u89C8\uFF1A${report.workflow.name}

> \u4EE5\u4E0B\u4E8B\u5B9E\u90E8\u5206\u5B8C\u5168\u7531\u672C\u5730\u9759\u6001\u89E3\u6790\u811A\u672C\u4ECE\u5DE5\u4F5C\u6D41\u5BFC\u51FA\u6587\u4EF6\u4E2D\u76F4\u63A5\u63D0\u53D6\uFF0C\u672A\u6267\u884C\u4EFB\u4F55\u4EE3\u7801\u3001\u8868\u8FBE\u5F0F\u6216\u5916\u90E8\u8BF7\u6C42\uFF1B\u4E1A\u52A1\u8BED\u4E49\u4E0E\u8FD0\u884C\u73AF\u5883\u76F8\u5173\u7ED3\u8BBA\u9700\u7ED3\u5408\u4EBA\u5DE5\u786E\u8BA4\u3002

## 1. \u5DE5\u4F5C\u6D41\u6982\u8981\uFF08\u9759\u6001\u89E3\u6790\u4E8B\u5B9E\uFF09

| \u5C5E\u6027 | \u503C |
| --- | --- |
| \u5DE5\u4F5C\u6D41\u540D\u79F0 | ${escCell(report.workflow.name)} |
| \u5E73\u53F0\u7C7B\u578B | ${report.workflow.platform} (${escCell(report.workflow.version)}) |
| \u6E90\u6587\u4EF6 | \`${escCell(report.workflow.fileName)}\` |
| \u8282\u70B9\u6570\u91CF | ${report.workflow.nodeCount} |
| \u8FDE\u63A5\u6570\u91CF | ${report.workflow.edgeCount} |
| \u8282\u70B9\u7C7B\u578B\u5206\u5E03 | ${nodeTypeSummary || "\u672A\u77E5"} |
| \u5F02\u5E38\u5904\u7406\u914D\u7F6E | ${escCell(report.errorHandling.summary)} |
| \u5B89\u5168\u544A\u8B66\u603B\u6570 | ${report.security.totalFindings} (High: ${report.security.countsBySeverity.High}, Medium: ${report.security.countsBySeverity.Medium}, Low: ${report.security.countsBySeverity.Low}, Info: ${report.security.countsBySeverity.Informational}) |

## 2. \u8282\u70B9\u6267\u884C\u5173\u7CFB\u4E0E\u6761\u4EF6\u5206\u652F

${buildExecutionRelationsList(report, lang)}

## 3. \u5916\u90E8\u670D\u52A1\u4F9D\u8D56

${depsSection}

## 4. \u4F18\u5316\u5EFA\u8BAE\uFF08\u9759\u6001\u5EFA\u8BAE\uFF0C\u8BF7\u4EBA\u5DE5\u6838\u5B9E\uFF09

${optSection}

## 5. \u9700\u8981\u4EBA\u5DE5\u786E\u8BA4\u7684\u4E8B\u9879

${manualSection}
`;
  }
  return `# Workflow Overview: ${report.workflow.name}

> Verified static facts below were extracted locally without executing code, evaluating expressions, or contacting external endpoints. Business intent and runtime environment assumptions require manual verification.

## 1. Workflow Summary (Verified Static Facts)

| Field | Value |
| --- | --- |
| Workflow Name | ${escCell(report.workflow.name)} |
| Platform | ${report.workflow.platform} (${escCell(report.workflow.version)}) |
| Source File | \`${escCell(report.workflow.fileName)}\` |
| Node Count | ${report.workflow.nodeCount} |
| Connection Count | ${report.workflow.edgeCount} |
| Node Types | ${nodeTypeSummary || "Unknown"} |
| Error Handling | ${escCell(report.errorHandling.summary)} |
| Security Findings | ${report.security.totalFindings} (High: ${report.security.countsBySeverity.High}, Medium: ${report.security.countsBySeverity.Medium}, Low: ${report.security.countsBySeverity.Low}, Info: ${report.security.countsBySeverity.Informational}) |

## 2. Execution Relationships and Branching

${buildExecutionRelationsList(report, lang)}

## 3. External Dependencies

${depsSection}

## 4. Suggested Improvements (Advisory)

${optSection}

## 5. Items Requiring Manual Verification

${manualSection}
`;
}
function generateSecurityReportMarkdown(report) {
  const lang = report.language;
  const isZh = lang === "zh-CN";
  const envList = report.security.envVarRecommendations.length > 0 ? [
    "```env",
    ...report.security.envVarRecommendations.map(
      (e) => `${e.name}=${isZh ? "<\u8BF7\u914D\u7F6E\u751F\u4EA7\u503C>" : "<SET_IN_RUNTIME_ENV>"} # ${e.reason}`
    ),
    "```"
  ].join("\n") : isZh ? "\u672A\u68C0\u51FA\u9700\u8981\u65B0\u589E\u7684\u73AF\u5883\u53D8\u91CF\u62BD\u79BB\u5EFA\u8BAE\u3002" : "No additional environment variable extraction recommendations from static findings.";
  if (isZh) {
    return `# \u5DE5\u4F5C\u6D41\u9759\u6001\u5B89\u5168\u68C0\u67E5\u62A5\u544A

- **\u5DE5\u4F5C\u6D41\u540D\u79F0**: ${report.workflow.name}
- **\u5E73\u53F0\u7C7B\u578B**: ${report.workflow.platform}
- **\u6E90\u6587\u4EF6**: \`${report.workflow.fileName}\`
- **\u626B\u63CF\u6A21\u5F0F**: \u672C\u5730\u9759\u6001\u626B\u63CF\uFF08\u4E0D\u6267\u884C\u4EE3\u7801\u3001\u4E0D\u8BF7\u6C42\u5916\u90E8\u7F51\u7EDC\u3001\u6240\u6709\u654F\u611F\u503C\u5DF2\u66FF\u6362\u4E3A \`[REDACTED]\`\uFF09

## \u98CE\u9669\u6C47\u603B\u4E0E\u660E\u7EC6

${buildSecurityFindingsMarkdown(report, lang)}

## \u5EFA\u8BAE\u62BD\u79BB\u7684\u73AF\u5883\u53D8\u91CF\u6E05\u5355

${envList}

## \u5C40\u9650\u6027\u8BF4\u660E

- \u672C\u68C0\u67E5\u4EC5\u5C5E\u4E8E**\u9759\u6001\u98CE\u9669\u68C0\u67E5**\uFF0C\u65E0\u6CD5\u4FDD\u8BC1\u53D1\u73B0\u5168\u90E8\u5B89\u5168\u95EE\u9898\u3002
- \u4E0D\u4F1A\u9A8C\u8BC1\u5728\u7EBF API \u51ED\u8BC1\u6709\u6548\u6027\uFF0C\u4E5F\u4E0D\u4F1A\u6267\u884C\u4EE3\u7801\u8282\u70B9\u6216\u8868\u8FBE\u5F0F\u3002
- \u73AF\u5883\u53D8\u91CF\u5F15\u7528\u3001\u6A21\u677F\u53D8\u91CF\u4E0E\u5E38\u89C1\u5360\u4F4D\u7B26\u5DF2\u5C3D\u91CF\u6392\u9664\uFF0C\u4F46\u4ECD\u5EFA\u8BAE\u4EBA\u5DE5\u590D\u6838\u3002
`;
  }
  return `# Workflow Static Security Report

- **Workflow Name**: ${report.workflow.name}
- **Platform**: ${report.workflow.platform}
- **Source File**: \`${report.workflow.fileName}\`
- **Scan Mode**: Local static analysis (no code execution, no network calls, sensitive values replaced with \`[REDACTED]\`)

## Findings Summary and Details

${buildSecurityFindingsMarkdown(report, lang)}

## Recommended Environment Variables

${envList}

## Limitations

- This is a **static security check** and cannot guarantee detection of all security vulnerabilities or secret formats.
- It does not execute workflow code, evaluate runtime expressions, or test live API credentials.
- Environment variable references, template expressions, and common placeholders are filtered where detectable, but manual verification is still recommended.
`;
}
function generateHandoverMarkdown(report) {
  const lang = report.language;
  const isZh = lang === "zh-CN";
  const nodeInventoryRows = report.nodes.map((n, idx) => {
    const roles = [];
    if (n.isEntry) roles.push(isZh ? "\u5165\u53E3" : "Entry");
    if (n.isExit) roles.push(isZh ? "\u51FA\u53E3" : "Exit");
    if (n.isBranch) roles.push(isZh ? "\u5206\u652F" : "Branch");
    if (n.isLoop) roles.push(isZh ? "\u5FAA\u73AF" : "Loop");
    if (n.isIsolated) roles.push(isZh ? "\u5B64\u7ACB" : "Isolated");
    const summaryText = n.summary.join("; ") || (isZh ? "\u65E0\u989D\u5916\u914D\u7F6E\u6458\u8981" : "No extra summary");
    return `| ${idx + 1} | ${escCell(n.title)} | \`${escCell(n.rawType)}\` | ${escCell(roles.join(", ") || "\u2014")} | ${escCell(summaryText)} |`;
  }).join("\n");
  const ioSection = () => {
    const inTable = report.inputs.length > 0 ? [
      isZh ? "| \u53D8\u91CF\u540D | \u6765\u6E90\u8282\u70B9 | \u7C7B\u578B | \u662F\u5426\u5FC5\u586B |" : "| Variable | Source Node | Type | Required |",
      "| --- | --- | --- | --- |",
      ...report.inputs.map(
        (v) => `| \`${escCell(v.name)}\` | ${escCell(v.sourceNodeTitle)} | ${escCell(v.type)} | ${escCell(v.required)} |`
      )
    ].join("\n") : isZh ? "\u672A\u77E5\uFF08\u5BFC\u51FA\u6587\u4EF6\u672A\u663E\u5F0F\u58F0\u660E\u8F93\u5165\u53D8\u91CF\uFF0C\u9700\u4EBA\u5DE5\u786E\u8BA4\uFF09\u3002" : "Unknown (no input variables explicitly declared in the export; manual verification required).";
    const outTable = report.outputs.length > 0 ? [
      isZh ? "| \u53D8\u91CF\u540D | \u8F93\u51FA\u8282\u70B9 | \u7C7B\u578B |" : "| Variable | Output Node | Type |",
      "| --- | --- | --- |",
      ...report.outputs.map(
        (v) => `| \`${escCell(v.name)}\` | ${escCell(v.sourceNodeTitle)} | ${escCell(v.type)} |`
      )
    ].join("\n") : isZh ? "\u672A\u77E5\uFF08\u5BFC\u51FA\u6587\u4EF6\u672A\u663E\u5F0F\u58F0\u660E\u8F93\u51FA\u53D8\u91CF\uFF0C\u9700\u4EBA\u5DE5\u786E\u8BA4\uFF09\u3002" : "Unknown (no output variables explicitly declared in the export; manual verification required).";
    return isZh ? `### \u8F93\u5165\u53D8\u91CF

${inTable}

### \u8F93\u51FA\u53D8\u91CF

${outTable}` : `### Inputs

${inTable}

### Outputs

${outTable}`;
  };
  const depsTable = report.externalDependencies.length > 0 ? [
    isZh ? "| \u4F9D\u8D56\u670D\u52A1 | \u7C7B\u522B | \u5173\u8054\u8282\u70B9 | \u8131\u654F\u76EE\u6807 |" : "| Service | Type | Node | Redacted Target |",
    "| --- | --- | --- | --- |",
    ...report.externalDependencies.map(
      (d) => `| ${escCell(d.service)} | ${escCell(d.type)} | ${escCell(d.nodeTitle)} | \`${escCell(d.target)}\` |`
    )
  ].join("\n") : isZh ? "\u672A\u68C0\u6D4B\u5230\u663E\u5F0F\u5916\u90E8\u4F9D\u8D56\uFF08\u9700\u4EBA\u5DE5\u786E\u8BA4\u4EE3\u7801\u8282\u70B9\u53CA\u9690\u5F0F\u5E73\u53F0\u96C6\u6210\uFF09\u3002" : "No explicit external dependencies detected (manually verify code nodes and implicit platform integrations).";
  const configReqs = () => {
    const lines = [];
    if (report.security.envVarRecommendations.length > 0) {
      lines.push(
        isZh ? "\u9700\u5728\u76EE\u6807\u8FD0\u884C\u73AF\u5883\u4E2D\u914D\u7F6E\u4EE5\u4E0B\u73AF\u5883\u53D8\u91CF/\u51ED\u8BC1\uFF08\u503C\u5DF2\u8131\u654F\uFF0C\u9700\u4EBA\u5DE5\u786E\u8BA4\u771F\u5B9E\u751F\u4EA7\u503C\uFF09\uFF1A" : "Configure the following environment variables or secrets in the target runtime (values redacted; confirm production values manually):"
      );
      lines.push("");
      for (const e of report.security.envVarRecommendations) {
        lines.push(`- \`${e.name}\` \u2014 ${e.reason}`);
      }
    } else {
      lines.push(
        isZh ? "\u9759\u6001\u5206\u6790\u672A\u68C0\u6D4B\u5230\u786C\u7F16\u7801\u51ED\u8BC1\u5BF9\u5E94\u7684\u73AF\u5883\u53D8\u91CF\u6E05\u5355\uFF1B\u4ECD\u9700\u4EBA\u5DE5\u786E\u8BA4\u5E73\u53F0\u7EA7\u6A21\u578B API Key\u3001\u77E5\u8BC6\u5E93 ID \u53CA\u7B2C\u4E09\u65B9\u8FDE\u63A5\u5668\u51ED\u8BC1\u3002" : "No hardcoded-credential environment variables were inferred; manually verify platform-level LLM provider keys, dataset IDs, and integration credentials."
      );
    }
    lines.push("");
    lines.push(
      isZh ? `- **\u5F02\u5E38\u5904\u7406\u4E0E\u91CD\u8BD5\u914D\u7F6E**: ${report.errorHandling.summary}` : `- **Error Handling & Retries**: ${report.errorHandling.summary}`
    );
    return lines.join("\n");
  };
  const improvementsList = report.optimizations.length > 0 ? report.optimizations.map(
    (o, idx) => `${idx + 1}. **[${o.severity}] ${o.title}** \u2014 ${o.detail}`
  ).join("\n") : isZh ? "1. \u5F53\u524D\u672A\u53D1\u73B0\u660E\u663E\u9759\u6001\u7ED3\u6784\u95EE\u9898\uFF0C\u5EFA\u8BAE\u7ED3\u5408\u8FD0\u884C\u65E5\u5FD7\u4E0E\u771F\u5B9E\u4E1A\u52A1\u573A\u666F\u6301\u7EED\u8BC4\u4F30\u3002" : "1. No major structural issues were flagged statically; continue validating against runtime telemetry and real payloads.";
  if (isZh) {
    return `# \u5DE5\u4F5C\u6D41\u4EA4\u63A5\u6587\u6863

## 1. \u6267\u884C\u6458\u8981

\u672C\u4EA4\u63A5\u6587\u6863\u57FA\u4E8E\u5DE5\u4F5C\u6D41\u5BFC\u51FA\u6587\u4EF6 \`${report.workflow.fileName}\` \u901A\u8FC7 FlowCard \u672C\u5730\u9759\u6001\u5206\u6790\u751F\u6210\u3002\u8BE5\u5DE5\u4F5C\u6D41\u5C5E\u4E8E **${report.workflow.platform}** \u5E73\u53F0\uFF0C\u5171\u5305\u542B **${report.workflow.nodeCount}** \u4E2A\u8282\u70B9\u548C **${report.workflow.edgeCount}** \u6761\u8FDE\u63A5\uFF0C\u9759\u6001\u5B89\u5168\u68C0\u67E5\u5171\u8BB0\u5F55 **${report.security.totalFindings}** \u9879\u53D1\u73B0\uFF08High: ${report.security.countsBySeverity.High}, Medium: ${report.security.countsBySeverity.Medium}, Low: ${report.security.countsBySeverity.Low}, Informational: ${report.security.countsBySeverity.Informational}\uFF09\u3002\u6240\u6709\u8FD0\u884C\u73AF\u5883\u3001\u4E1A\u52A1 SLA \u4E0E\u5B9E\u9645\u6267\u884C\u7ED3\u679C\u5747\u9700\u4EBA\u5DE5\u786E\u8BA4\u3002

## 2. \u5DE5\u4F5C\u6D41\u6982\u89C8

| \u9879\u76EE | \u9759\u6001\u89E3\u6790\u503C |
| --- | --- |
| \u5DE5\u4F5C\u6D41\u540D\u79F0 | ${escCell(report.workflow.name)} |
| \u6240\u5C5E\u5E73\u53F0 | ${report.workflow.platform} (${escCell(report.workflow.version)}) |
| \u6E90\u6587\u4EF6\u540D | \`${escCell(report.workflow.fileName)}\` |
| \u63CF\u8FF0 | ${escCell(report.workflow.description)} |
| \u8282\u70B9\u603B\u6570 | ${report.workflow.nodeCount} |
| \u8FDE\u63A5\u603B\u6570 | ${report.workflow.edgeCount} |
| \u4F30\u7B97\u5708\u590D\u6742\u5EA6 | ${report.topology.estimatedCyclomaticComplexity} |
| \u62D3\u6251\u5F62\u6001 | ${escCell(formatTopologyMode(report, lang))} |

## 3. \u67B6\u6784\u56FE

\`\`\`mermaid
${report.mermaid.trimEnd()}
\`\`\`

## 4. \u8282\u70B9\u6E05\u5355

| \u5E8F\u53F7 | \u8282\u70B9\u540D\u79F0 | \u539F\u59CB\u7C7B\u578B | \u62D3\u6251\u89D2\u8272 | \u8131\u654F\u914D\u7F6E\u6458\u8981 |
| --- | --- | --- | --- | --- |
${nodeInventoryRows}

## 5. \u6267\u884C\u903B\u8F91

${buildExecutionRelationsList(report, lang)}

## 6. \u8F93\u5165\u4E0E\u8F93\u51FA

${ioSection()}

## 7. \u5916\u90E8\u4F9D\u8D56

${depsTable}

## 8. \u914D\u7F6E\u8981\u6C42

${configReqs()}

## 9. \u5B89\u5168\u68C0\u67E5\u53D1\u73B0

${buildSecurityFindingsMarkdown(report, lang)}

## 10. \u90E8\u7F72\u68C0\u67E5\u6E05\u5355

- [ ] \u786E\u8BA4\u76EE\u6807 ${report.workflow.platform} \u5E73\u53F0\u7248\u672C\u4E0E\u63D2\u4EF6/\u8282\u70B9\u517C\u5BB9\u6027\uFF08\u9700\u4EBA\u5DE5\u786E\u8BA4\uFF09
- [ ] \u5728\u8FD0\u884C\u73AF\u5883\u4E2D\u914D\u7F6E\u6240\u6709\u5FC5\u9700\u7684 API Key\u3001Webhook \u4E0E\u7B2C\u4E09\u65B9\u8FDE\u63A5\u51ED\u8BC1\uFF0C\u5E76\u66FF\u6362\u4EFB\u4F55\u786C\u7F16\u7801\u503C
- [ ] \u6838\u5BF9\u77E5\u8BC6\u5E93/\u6570\u636E\u96C6 ID\u3001\u5185\u90E8\u670D\u52A1\u7F51\u7EDC\u8FDE\u901A\u6027\u4E0E\u767D\u540D\u5355\u7B56\u7565\uFF08\u9700\u4EBA\u5DE5\u786E\u8BA4\uFF09
- [ ] \u5BA1\u67E5\u6240\u6709\u4EE3\u7801\u8282\u70B9\u4E0E\u63D0\u793A\u8BCD\u5185\u5BB9\uFF0C\u786E\u8BA4\u4E0D\u5B58\u5728\u975E\u9884\u671F\u903B\u8F91
- [ ] \u914D\u7F6E\u8D85\u65F6\u3001\u91CD\u8BD5\u4E0E\u5931\u8D25\u544A\u8B66\u673A\u5236\uFF0C\u5E76\u5728\u975E\u751F\u4EA7\u73AF\u5883\u5B8C\u6210\u7AEF\u5230\u7AEF\u8054\u8C03\u6D4B\u8BD5

## 11. \u5DF2\u77E5\u9650\u5236

- \u672C\u6587\u6863\u4EC5\u7531\u9759\u6001\u6587\u4EF6\u89E3\u6790\u751F\u6210\uFF0C**\u672A\u6267\u884C**\u5DE5\u4F5C\u6D41\u4EE3\u7801\u3001\u8868\u8FBE\u5F0F\u6216\u4EFB\u4F55\u5916\u90E8 API \u8C03\u7528\u3002
- \u65E0\u6CD5\u4ECE\u9759\u6001\u5BFC\u51FA\u6587\u4EF6\u786E\u8BA4\u5B9E\u9645\u90E8\u7F72\u73AF\u5883\u3001\u8FD0\u884C\u65F6\u6570\u636E\u3001\u8C03\u7528\u6210\u672C\u6216\u751F\u4EA7\u6267\u884C\u7ED3\u679C\u3002
- \u9759\u6001\u5B89\u5168\u68C0\u67E5\u65E0\u6CD5\u4FDD\u8BC1\u68C0\u51FA\u5168\u90E8\u6F5C\u5728\u5B89\u5168\u95EE\u9898\uFF0C\u4E0D\u80FD\u66FF\u4EE3\u5B8C\u6574\u4EBA\u5DE5\u5B89\u5168\u5BA1\u8BA1\u3002
- \u6807\u660E\u300C\u672A\u77E5\u300D\u6216\u300C\u9700\u4EBA\u5DE5\u786E\u8BA4\u300D\u7684\u9879\u76EE\u9700\u8981\u9879\u76EE\u8D1F\u8D23\u4EBA\u5728\u4EA4\u63A5\u65F6\u8865\u5145\u786E\u8BA4\u3002

## 12. \u6539\u8FDB\u5EFA\u8BAE

${improvementsList}

---
*Generated locally by FlowCard v1.0.0 (MIT License).*
`;
  }
  return `# Workflow Handover Report

## 1. Executive Summary

This handover report was generated locally by FlowCard via static analysis of \`${report.workflow.fileName}\`. The workflow targets **${report.workflow.platform}**, containing **${report.workflow.nodeCount}** node(s) and **${report.workflow.edgeCount}** connection(s). Static security checks recorded **${report.security.totalFindings}** finding(s) (High: ${report.security.countsBySeverity.High}, Medium: ${report.security.countsBySeverity.Medium}, Low: ${report.security.countsBySeverity.Low}, Informational: ${report.security.countsBySeverity.Informational}). Runtime environment details, business SLAs, and live execution behavior require manual verification.

## 2. Workflow Overview

| Field | Verified Static Value |
| --- | --- |
| Workflow Name | ${escCell(report.workflow.name)} |
| Platform | ${report.workflow.platform} (${escCell(report.workflow.version)}) |
| Source File | \`${escCell(report.workflow.fileName)}\` |
| Description | ${escCell(report.workflow.description)} |
| Total Nodes | ${report.workflow.nodeCount} |
| Total Connections | ${report.workflow.edgeCount} |
| Estimated Cyclomatic Complexity | ${report.topology.estimatedCyclomaticComplexity} |
| Topology | ${escCell(formatTopologyMode(report, lang))} |

## 3. Architecture Diagram

\`\`\`mermaid
${report.mermaid.trimEnd()}
\`\`\`

## 4. Node Inventory

| # | Node Name | Raw Type | Topology Role | Sanitized Configuration Summary |
| --- | --- | --- | --- | --- |
${nodeInventoryRows}

## 5. Execution Logic

${buildExecutionRelationsList(report, lang)}

## 6. Inputs and Outputs

${ioSection()}

## 7. External Dependencies

${depsTable}

## 8. Configuration Requirements

${configReqs()}

## 9. Security Findings

${buildSecurityFindingsMarkdown(report, lang)}

## 10. Deployment Checklist

- [ ] Verify target ${report.workflow.platform} runtime version and required node/plugin compatibility (manual verification required)
- [ ] Provision all required API keys, webhook URLs, and integration credentials in platform secret storage; remove any hardcoded secrets
- [ ] Confirm dataset/knowledge-base IDs, network reachability, and egress rules in the target environment (manual verification required)
- [ ] Manually review all code nodes and prompt templates before enabling production traffic
- [ ] Verify timeout, retry, error-handling, and alerting policies via end-to-end staging tests

## 11. Known Limitations

- This report is produced by **static analysis only**; FlowCard did not execute workflow code, evaluate expressions, or call external endpoints.
- Deployment environment details, production traffic volume, operating costs, and live execution outcomes cannot be determined from static exports.
- Static security checks cannot guarantee detection of every vulnerability or secret pattern and do not replace a comprehensive security audit.
- Any item marked as Unknown or requiring manual verification must be confirmed by the workflow owner during handover.

## 12. Recommended Improvements

${improvementsList}

---
*Generated locally by FlowCard v1.0.0 (MIT License).*
`;
}

// skill-src/cli.ts
var VERSION = "1.0.0";
var ALL_REPORT_FILENAMES = [
  "overview.md",
  "architecture.mmd",
  "security-report.md",
  "handover.md",
  "analysis.json"
];
function printHelp() {
  const helpText = `FlowCard CLI v${VERSION} \u2014 Local Dify & n8n Workflow Analyzer

Usage:
  node scripts/analyze.mjs <workflow-file> [options]

Options:
  --lang <en|zh-CN>        Output language (default: en)
  --format <mode>          Output format: all | json | markdown | mermaid | security (default: all)
  --output, -o <dir>       Write reports into a specific directory (default: reports/<workflow>-<timestamp>/)
  --overwrite              Allow overwriting existing files of the same format in --output directory (never deletes or mixes other report formats)
  --version, -v            Show version information
  --help, -h               Show this help message

Examples:
  node scripts/analyze.mjs workflow.yml
  node scripts/analyze.mjs workflow.json --lang en
  node scripts/analyze.mjs workflow.yml --lang zh-CN
  node scripts/analyze.mjs workflow.yml --format json
  node scripts/analyze.mjs workflow.yml --output ./my-report
  node scripts/analyze.mjs workflow.yml --output ./my-report --overwrite

Exit Codes:
  0  Success
  1  Invalid CLI arguments or missing file
  2  File read/write error, safety limit exceeded, or existing report conflict
  3  Unsupported format or workflow parsing error

Security:
  - Runs 100% locally with zero network requests.
  - Never executes embedded workflow code, expressions, or prompts.
  - All generated outputs are sanitized with [REDACTED].
  - Existing reports are protected unless --overwrite is explicitly passed.
`;
  process.stdout.write(helpText);
}
function parseArgs(argv) {
  const opts = {
    inputFile: null,
    lang: "en",
    format: "all",
    outputDir: null,
    overwrite: false,
    help: false,
    version: false
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else if (arg === "--version" || arg === "-v") {
      opts.version = true;
    } else if (arg === "--overwrite") {
      opts.overwrite = true;
    } else if (arg === "--lang") {
      const next = argv[++i];
      if (next !== "en" && next !== "zh-CN") {
        throw new Error(
          `Invalid --lang value "${next ?? ""}". Supported values: en, zh-CN.`
        );
      }
      opts.lang = next;
    } else if (arg.startsWith("--lang=")) {
      const val = arg.slice("--lang=".length);
      if (val !== "en" && val !== "zh-CN") {
        throw new Error(
          `Invalid --lang value "${val}". Supported values: en, zh-CN.`
        );
      }
      opts.lang = val;
    } else if (arg === "--format") {
      const next = argv[++i];
      if (next !== "all" && next !== "json" && next !== "markdown" && next !== "mermaid" && next !== "security") {
        throw new Error(
          `Invalid --format value "${next ?? ""}". Supported values: all, json, markdown, mermaid, security.`
        );
      }
      opts.format = next;
    } else if (arg.startsWith("--format=")) {
      const val = arg.slice("--format=".length);
      if (val !== "all" && val !== "json" && val !== "markdown" && val !== "mermaid" && val !== "security") {
        throw new Error(
          `Invalid --format value "${val}". Supported values: all, json, markdown, mermaid, security.`
        );
      }
      opts.format = val;
    } else if (arg === "--output" || arg === "-o") {
      const next = argv[++i];
      if (!next) {
        throw new Error("Missing directory path after --output.");
      }
      opts.outputDir = next;
    } else if (arg.startsWith("--output=")) {
      const val = arg.slice("--output=".length);
      if (!val) {
        throw new Error("Missing directory path after --output=.");
      }
      opts.outputDir = val;
    } else if (arg.startsWith("-")) {
      throw new Error(`Unknown option: ${arg}. Run with --help for usage.`);
    } else if (!opts.inputFile) {
      opts.inputFile = arg;
    } else {
      throw new Error(
        `Unexpected extra positional argument: ${arg}. Only one workflow file can be analyzed at a time.`
      );
    }
  }
  return opts;
}
function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    process.stderr.write(`Error: ${redactText(msg)}
`);
    return 1;
  }
  if (opts.help) {
    printHelp();
    return 0;
  }
  if (opts.version) {
    process.stdout.write(`flowcard ${VERSION}
`);
    return 0;
  }
  if (!opts.inputFile) {
    process.stderr.write(
      "Error: Missing input workflow file. Run with --help for usage.\n"
    );
    return 1;
  }
  const resolvedInput = path2.resolve(process.cwd(), opts.inputFile);
  if (!fs2.existsSync(resolvedInput)) {
    process.stderr.write(`Error: Input file not found: ${opts.inputFile}
`);
    return 1;
  }
  let rawContent;
  try {
    const stat = fs2.statSync(resolvedInput);
    if (!stat.isFile()) {
      process.stderr.write(`Error: Input path is not a file: ${opts.inputFile}
`);
      return 1;
    }
    assertFileSizeWithinLimit(stat.size);
    rawContent = fs2.readFileSync(resolvedInput, "utf8");
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    process.stderr.write(`Error: ${redactText(msg)}
`);
    return 2;
  }
  let report;
  try {
    report = analyzeWorkflowContent(
      path2.basename(resolvedInput),
      rawContent,
      opts.lang
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    process.stderr.write(`Error: ${redactText(msg)}
`);
    return 3;
  }
  const overviewMd = generateOverviewMarkdown(report);
  const securityMd = generateSecurityReportMarkdown(report);
  const handoverMd = generateHandoverMarkdown(report);
  const mermaidText = report.mermaid;
  const jsonText = `${JSON.stringify(report, null, 2)}
`;
  if (opts.format !== "all" && !opts.outputDir) {
    if (opts.format === "json") {
      process.stdout.write(jsonText);
    } else if (opts.format === "mermaid") {
      process.stdout.write(mermaidText);
    } else if (opts.format === "security") {
      process.stdout.write(securityMd);
    } else if (opts.format === "markdown") {
      process.stdout.write(handoverMd);
    }
    return 0;
  }
  let safeOutputDir;
  try {
    safeOutputDir = opts.outputDir ? resolveSafeOutputDir(opts.outputDir, resolvedInput) : resolveUniqueDefaultOutputDir(report.workflow.name, resolvedInput);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    process.stderr.write(`Error: ${redactText(msg)}
`);
    return 2;
  }
  const filesToWrite = [];
  if (opts.format === "all") {
    filesToWrite.push(
      { name: "overview.md", content: overviewMd },
      { name: "architecture.mmd", content: mermaidText },
      { name: "security-report.md", content: securityMd },
      { name: "handover.md", content: handoverMd },
      { name: "analysis.json", content: jsonText }
    );
  } else if (opts.format === "json") {
    filesToWrite.push({ name: "analysis.json", content: jsonText });
  } else if (opts.format === "mermaid") {
    filesToWrite.push({ name: "architecture.mmd", content: mermaidText });
  } else if (opts.format === "security") {
    filesToWrite.push({ name: "security-report.md", content: securityMd });
  } else if (opts.format === "markdown") {
    filesToWrite.push(
      { name: "overview.md", content: overviewMd },
      { name: "handover.md", content: handoverMd }
    );
  }
  const plannedWrites = [];
  try {
    for (const file of filesToWrite) {
      const targetPath = resolveSafeOutputFile(
        safeOutputDir,
        file.name,
        resolvedInput
      );
      plannedWrites.push({ name: file.name, targetPath, content: file.content });
    }
    if (fs2.existsSync(safeOutputDir)) {
      const plannedNameSet = new Set(plannedWrites.map((p) => p.name));
      if (opts.format !== "all") {
        const otherFormatFiles = [];
        for (const fileName of ALL_REPORT_FILENAMES) {
          if (plannedNameSet.has(fileName)) continue;
          if (fs2.existsSync(path2.resolve(safeOutputDir, fileName))) {
            otherFormatFiles.push(fileName);
          }
        }
        if (otherFormatFiles.length > 0) {
          throw new Error(
            `Refusing to write --format ${opts.format} into "${safeOutputDir}" because reports of other formats already exist (${otherFormatFiles.join(", ")}). FlowCard will not delete other reports or mix outputs across workflows. Please specify a new --output directory or omit --output.`
          );
        }
      }
      if (!opts.overwrite) {
        const existingTargets = [];
        for (const item of plannedWrites) {
          if (fs2.existsSync(item.targetPath)) {
            existingTargets.push(item.name);
          }
        }
        if (existingTargets.length > 0) {
          throw new Error(
            `Refusing to overwrite existing report file(s) in "${safeOutputDir}" (${existingTargets.join(", ")}). Choose a new --output directory, omit --output to auto-create a unique folder, or pass --overwrite explicitly.`
          );
        }
      }
    }
    fs2.mkdirSync(safeOutputDir, { recursive: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    process.stderr.write(`Error: ${redactText(msg)}
`);
    return 2;
  }
  const writtenPaths = [];
  try {
    for (const item of plannedWrites) {
      fs2.writeFileSync(item.targetPath, item.content, "utf8");
      writtenPaths.push(item.targetPath);
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    process.stderr.write(`Error: ${redactText(msg)}
`);
    return 2;
  }
  const summary = {
    status: "ok",
    workflow: report.workflow.name,
    platform: report.workflow.platform,
    nodes: report.workflow.nodeCount,
    edges: report.workflow.edgeCount,
    securityFindings: report.security.countsBySeverity,
    outputDir: safeOutputDir,
    files: writtenPaths.map((p) => path2.basename(p))
  };
  process.stdout.write(`${JSON.stringify(summary, null, 2)}
`);
  return 0;
}
process.exitCode = main();
