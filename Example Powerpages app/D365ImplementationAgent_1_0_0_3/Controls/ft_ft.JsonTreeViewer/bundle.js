/*
 * ATTENTION: The "eval" devtool has been used (maybe by default in mode: "development").
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
var pcf_tools_652ac3f36e1e4bca82eb3c1dc44e6fad;
/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./JsonTreeViewer/index.ts"
/*!*********************************!*\
  !*** ./JsonTreeViewer/index.ts ***!
  \*********************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

eval("{__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   JsonTreeViewer: () => (/* binding */ JsonTreeViewer)\n/* harmony export */ });\nclass JsonTreeViewer {\n  constructor() {\n    this.nodeStates = new Map();\n    this.expandedByDefault = false;\n    this.currentValue = null;\n  }\n  init(context, notifyOutputChanged, _state, container) {\n    var _a;\n    this.container = container;\n    this._notifyOutputChanged = notifyOutputChanged;\n    this.container.classList.add(\"json-tree-viewer-container\");\n    // Create toolbar\n    var toolbar = document.createElement(\"div\");\n    toolbar.className = \"json-tree-toolbar\";\n    var expandAllBtn = document.createElement(\"button\");\n    expandAllBtn.textContent = \"Expand All\";\n    expandAllBtn.className = \"json-tree-btn\";\n    expandAllBtn.addEventListener(\"click\", () => this.expandAll());\n    var collapseAllBtn = document.createElement(\"button\");\n    collapseAllBtn.textContent = \"Collapse All\";\n    collapseAllBtn.className = \"json-tree-btn\";\n    collapseAllBtn.addEventListener(\"click\", () => this.collapseAll());\n    toolbar.appendChild(expandAllBtn);\n    toolbar.appendChild(collapseAllBtn);\n    // Create tree container\n    this.treeContainer = document.createElement(\"div\");\n    this.treeContainer.className = \"json-tree-content\";\n    this.container.appendChild(toolbar);\n    this.container.appendChild(this.treeContainer);\n    this.expandedByDefault = ((_a = context.parameters.expandedByDefault) === null || _a === void 0 ? void 0 : _a.raw) === true;\n  }\n  updateView(context) {\n    var _a;\n    var newValue = (_a = context.parameters.value) === null || _a === void 0 ? void 0 : _a.raw;\n    if (newValue !== this.currentValue) {\n      this.currentValue = newValue !== null && newValue !== void 0 ? newValue : null;\n      this.renderTree();\n    }\n  }\n  renderTree() {\n    this.treeContainer.innerHTML = \"\";\n    if (!this.currentValue) {\n      this.treeContainer.innerHTML = '<span class=\"json-tree-empty\">No data</span>';\n      return;\n    }\n    try {\n      var parsed = JSON.parse(this.currentValue);\n      var rootNode = this.createNode(\"root\", parsed, \"\");\n      var treeElement = this.renderNode(rootNode, true);\n      this.treeContainer.appendChild(treeElement);\n    } catch (e) {\n      this.treeContainer.innerHTML = \"<span class=\\\"json-tree-error\\\">Invalid JSON: \".concat(e.message, \"</span>\");\n    }\n  }\n  createNode(key, value, path) {\n    var fullPath = path ? \"\".concat(path, \".\").concat(key) : key;\n    var type = this.getValueType(value);\n    var savedState = this.nodeStates.get(fullPath);\n    var expanded = savedState !== undefined ? savedState : this.expandedByDefault;\n    var node = {\n      key,\n      path: fullPath,\n      value,\n      type,\n      expanded\n    };\n    if (type === \"object\" && value !== null) {\n      node.children = Object.entries(value).map(_ref => {\n        var [k, v] = _ref;\n        return this.createNode(k, v, fullPath);\n      });\n    } else if (type === \"array\") {\n      node.children = value.map((v, i) => this.createNode(String(i), v, fullPath));\n    }\n    return node;\n  }\n  getValueType(value) {\n    if (value === null) return \"null\";\n    if (Array.isArray(value)) return \"array\";\n    var t = typeof value;\n    if (t === \"object\") return \"object\";\n    if (t === \"string\") return \"string\";\n    if (t === \"number\") return \"number\";\n    if (t === \"boolean\") return \"boolean\";\n    return \"string\";\n  }\n  renderNode(node) {\n    var isRoot = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : false;\n    var wrapper = document.createElement(\"div\");\n    wrapper.className = \"json-tree-node\";\n    var line = document.createElement(\"div\");\n    line.className = \"json-tree-line\";\n    var hasChildren = node.children && node.children.length > 0;\n    // Toggle icon\n    if (hasChildren) {\n      var toggle = document.createElement(\"span\");\n      toggle.className = \"json-tree-toggle\";\n      toggle.textContent = node.expanded ? \"▼\" : \"▶\";\n      toggle.addEventListener(\"click\", () => {\n        node.expanded = !node.expanded;\n        this.nodeStates.set(node.path, node.expanded);\n        this.renderTree();\n      });\n      line.appendChild(toggle);\n    } else {\n      var spacer = document.createElement(\"span\");\n      spacer.className = \"json-tree-spacer\";\n      line.appendChild(spacer);\n    }\n    // Key (don't show for root)\n    if (!isRoot) {\n      var keySpan = document.createElement(\"span\");\n      keySpan.className = \"json-tree-key\";\n      keySpan.textContent = node.type === \"array\" ? \"[\".concat(node.key, \"]\") : \"\\\"\".concat(node.key, \"\\\"\");\n      line.appendChild(keySpan);\n      var colon = document.createElement(\"span\");\n      colon.className = \"json-tree-colon\";\n      colon.textContent = \": \";\n      line.appendChild(colon);\n    }\n    // Value\n    if (hasChildren) {\n      var bracketOpen = document.createElement(\"span\");\n      bracketOpen.className = \"json-tree-bracket\";\n      bracketOpen.textContent = node.type === \"array\" ? \"[\" : \"{\";\n      line.appendChild(bracketOpen);\n      if (!node.expanded) {\n        var preview = document.createElement(\"span\");\n        preview.className = \"json-tree-preview\";\n        preview.textContent = node.type === \"array\" ? \"\".concat(node.children.length, \" items\") : \"\".concat(node.children.length, \" properties\");\n        line.appendChild(preview);\n        var bracketClose = document.createElement(\"span\");\n        bracketClose.className = \"json-tree-bracket\";\n        bracketClose.textContent = node.type === \"array\" ? \"]\" : \"}\";\n        line.appendChild(bracketClose);\n      }\n    } else {\n      var valueSpan = document.createElement(\"span\");\n      valueSpan.className = \"json-tree-value json-tree-\".concat(node.type);\n      valueSpan.textContent = this.formatValue(node.value, node.type);\n      line.appendChild(valueSpan);\n    }\n    wrapper.appendChild(line);\n    // Children\n    if (hasChildren && node.expanded) {\n      var childrenContainer = document.createElement(\"div\");\n      childrenContainer.className = \"json-tree-children\";\n      for (var child of node.children) {\n        childrenContainer.appendChild(this.renderNode(child, false));\n      }\n      // Closing bracket\n      var closingLine = document.createElement(\"div\");\n      closingLine.className = \"json-tree-line\";\n      var closingSpacer = document.createElement(\"span\");\n      closingSpacer.className = \"json-tree-spacer\";\n      closingLine.appendChild(closingSpacer);\n      var _bracketClose = document.createElement(\"span\");\n      _bracketClose.className = \"json-tree-bracket\";\n      _bracketClose.textContent = node.type === \"array\" ? \"]\" : \"}\";\n      closingLine.appendChild(_bracketClose);\n      childrenContainer.appendChild(closingLine);\n      wrapper.appendChild(childrenContainer);\n    }\n    return wrapper;\n  }\n  formatValue(value, type) {\n    switch (type) {\n      case \"string\":\n        return \"\\\"\".concat(value, \"\\\"\");\n      case \"null\":\n        return \"null\";\n      case \"boolean\":\n        return value ? \"true\" : \"false\";\n      case \"number\":\n        return String(value);\n      default:\n        return String(value);\n    }\n  }\n  expandAll() {\n    this.expandedByDefault = true;\n    this.nodeStates.clear();\n    this.renderTree();\n  }\n  collapseAll() {\n    this.expandedByDefault = false;\n    this.nodeStates.clear();\n    this.renderTree();\n  }\n  getOutputs() {\n    var _a;\n    return {\n      value: (_a = this.currentValue) !== null && _a !== void 0 ? _a : undefined\n    };\n  }\n  destroy() {\n    this.nodeStates.clear();\n  }\n}\n\n//# sourceURL=webpack://pcf_tools_652ac3f36e1e4bca82eb3c1dc44e6fad/./JsonTreeViewer/index.ts?\n}");

/***/ }

/******/ 	});
/************************************************************************/
/******/ 	// The require scope
/******/ 	var __webpack_require__ = {};
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
/******/ 	
/******/ 	// startup
/******/ 	// Load entry module and return exports
/******/ 	// This entry module can't be inlined because the eval devtool is used.
/******/ 	var __webpack_exports__ = {};
/******/ 	__webpack_modules__["./JsonTreeViewer/index.ts"](0,__webpack_exports__,__webpack_require__);
/******/ 	pcf_tools_652ac3f36e1e4bca82eb3c1dc44e6fad = __webpack_exports__;
/******/ 	
/******/ })()
;
if (window.ComponentFramework && window.ComponentFramework.registerControl) {
	ComponentFramework.registerControl('ft.JsonTreeViewer', pcf_tools_652ac3f36e1e4bca82eb3c1dc44e6fad.JsonTreeViewer);
} else {
	var ft = ft || {};
	ft.JsonTreeViewer = pcf_tools_652ac3f36e1e4bca82eb3c1dc44e6fad.JsonTreeViewer;
	pcf_tools_652ac3f36e1e4bca82eb3c1dc44e6fad = undefined;
}