window.__ModuleLoader__.load({
	id: "dsh-excel-chat",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		// \0rolldown/runtime.js
		var __defProp = Object.defineProperty;
		var __exportAll = (all, flags) => {
			let target = Object.setPrototypeOf({}, null);
			for (var name in all) __defProp(target, name, {
				get: all[name],
				enumerable: true
			});
			if (!(flags & 1)) __defProp(target, Symbol.toStringTag, { value: "Module" });
			return flags & 2 ? target : Object.preventExtensions(target);
		};
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		// node_modules/x-data-spreadsheet/dist/xspreadsheet.js
		var xspreadsheet_exports = /* @__PURE__ */ __exportAll({});
		(function(t) {
			var e = {};
			function n(r) {
				if (e[r]) return e[r].exports;
				var i = e[r] = {
					i: r,
					l: !1,
					exports: {}
				};
				return t[r].call(i.exports, i, i.exports, n), i.l = !0, i.exports;
			}
			n.m = t, n.c = e, n.d = function(t, e, r) {
				n.o(t, e) || Object.defineProperty(t, e, {
					enumerable: !0,
					get: r
				});
			}, n.r = function(t) {
				"undefined" != typeof Symbol && Symbol.toStringTag && Object.defineProperty(t, Symbol.toStringTag, { value: "Module" }), Object.defineProperty(t, "__esModule", { value: !0 });
			}, n.t = function(t, e) {
				if (1 & e && (t = n(t)), 8 & e) return t;
				if (4 & e && "object" == typeof t && t && t.__esModule) return t;
				var r = Object.create(null);
				if (n.r(r), Object.defineProperty(r, "default", {
					enumerable: !0,
					value: t
				}), 2 & e && "string" != typeof t) for (var i in t) n.d(r, i, function(e) {
					return t[e];
				}.bind(null, i));
				return r;
			}, n.n = function(t) {
				var e = t && t.__esModule ? function() {
					return t.default;
				} : function() {
					return t;
				};
				return n.d(e, "a", e), e;
			}, n.o = function(t, e) {
				return Object.prototype.hasOwnProperty.call(t, e);
			}, n.p = "", n(n.s = 2);
		})([
			function(t, e) {},
			function(t, e, n) {},
			function(t, e, n) {
				"use strict";
				function r(t) {
					return function(t) {
						if (Array.isArray(t)) return t;
					}(t) || function(t) {
						if (Symbol.iterator in Object(t) || "[object Arguments]" === Object.prototype.toString.call(t)) return Array.from(t);
					}(t) || function() {
						throw new TypeError("Invalid attempt to destructure non-iterable instance");
					}();
				}
				function i(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				n.r(e);
				var o = function() {
					function t(e) {
						var n = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : "";
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), "string" == typeof e ? (this.el = document.createElement(e), this.el.className = n) : this.el = e, this.data = {};
					}
					var e = t, n, o;
					return (n = [
						{
							key: "data",
							value: function(t, e) {
								return void 0 !== e ? (this.data[t] = e, this) : this.data[t];
							}
						},
						{
							key: "on",
							value: function(t, e) {
								var n = r(t.split(".")), i = n[0], o = n.slice(1), a = i;
								return "mousewheel" === a && /Firefox/i.test(window.navigator.userAgent) && (a = "DOMMouseScroll"), this.el.addEventListener(a, function(t) {
									e(t);
									for (var n = 0; n < o.length; n += 1) {
										var r = o[n];
										if ("left" === r && 0 !== t.button) return;
										if ("right" === r && 2 !== t.button) return;
										"stop" === r && t.stopPropagation();
									}
								}), this;
							}
						},
						{
							key: "offset",
							value: function(t) {
								var e = this;
								if (void 0 !== t) return Object.keys(t).forEach(function(n) {
									e.css(n, "".concat(t[n], "px"));
								}), this;
								var n = this.el;
								return {
									top: n.offsetTop,
									left: n.offsetLeft,
									height: n.offsetHeight,
									width: n.offsetWidth
								};
							}
						},
						{
							key: "scroll",
							value: function(t) {
								var e = this.el;
								return void 0 !== t && (void 0 !== t.left && (e.scrollLeft = t.left), void 0 !== t.top && (e.scrollTop = t.top)), {
									left: e.scrollLeft,
									top: e.scrollTop
								};
							}
						},
						{
							key: "box",
							value: function() {
								return this.el.getBoundingClientRect();
							}
						},
						{
							key: "parent",
							value: function() {
								return new t(this.el.parentNode);
							}
						},
						{
							key: "children",
							value: function() {
								for (var t = this, e = arguments.length, n = new Array(e), r = 0; r < e; r++) n[r] = arguments[r];
								return 0 === arguments.length ? this.el.childNodes : (n.forEach(function(e) {
									return t.child(e);
								}), this);
							}
						},
						{
							key: "removeChild",
							value: function(t) {
								this.el.removeChild(t);
							}
						},
						{
							key: "child",
							value: function(e) {
								var n = e;
								return "string" == typeof e ? n = document.createTextNode(e) : e instanceof t && (n = e.el), this.el.appendChild(n), this;
							}
						},
						{
							key: "contains",
							value: function(t) {
								return this.el.contains(t);
							}
						},
						{
							key: "className",
							value: function(t) {
								return void 0 !== t ? (this.el.className = t, this) : this.el.className;
							}
						},
						{
							key: "addClass",
							value: function(t) {
								return this.el.classList.add(t), this;
							}
						},
						{
							key: "hasClass",
							value: function(t) {
								return this.el.classList.contains(t);
							}
						},
						{
							key: "removeClass",
							value: function(t) {
								return this.el.classList.remove(t), this;
							}
						},
						{
							key: "toggle",
							value: function() {
								var t = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : "active";
								return this.toggleClass(t);
							}
						},
						{
							key: "toggleClass",
							value: function(t) {
								return this.el.classList.toggle(t);
							}
						},
						{
							key: "active",
							value: function() {
								var t = !(arguments.length > 0 && void 0 !== arguments[0]) || arguments[0], e = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : "active";
								return t ? this.addClass(e) : this.removeClass(e), this;
							}
						},
						{
							key: "checked",
							value: function() {
								var t = !(arguments.length > 0 && void 0 !== arguments[0]) || arguments[0];
								return this.active(t, "checked"), this;
							}
						},
						{
							key: "disabled",
							value: function() {
								return !(arguments.length > 0 && void 0 !== arguments[0]) || arguments[0] ? this.addClass("disabled") : this.removeClass("disabled"), this;
							}
						},
						{
							key: "attr",
							value: function(t, e) {
								var n = this;
								if (void 0 !== e) this.el.setAttribute(t, e);
								else {
									if ("string" == typeof t) return this.el.getAttribute(t);
									Object.keys(t).forEach(function(e) {
										n.el.setAttribute(e, t[e]);
									});
								}
								return this;
							}
						},
						{
							key: "removeAttr",
							value: function(t) {
								return this.el.removeAttribute(t), this;
							}
						},
						{
							key: "html",
							value: function(t) {
								return void 0 !== t ? (this.el.innerHTML = t, this) : this.el.innerHTML;
							}
						},
						{
							key: "val",
							value: function(t) {
								return void 0 !== t ? (this.el.value = t, this) : this.el.value;
							}
						},
						{
							key: "focus",
							value: function() {
								this.el.focus();
							}
						},
						{
							key: "cssRemoveKeys",
							value: function() {
								for (var t = this, e = arguments.length, n = new Array(e), r = 0; r < e; r++) n[r] = arguments[r];
								return n.forEach(function(e) {
									return t.el.style.removeProperty(e);
								}), this;
							}
						},
						{
							key: "css",
							value: function(t, e) {
								var n = this;
								return void 0 === e && "string" != typeof t ? (Object.keys(t).forEach(function(e) {
									n.el.style[e] = t[e];
								}), this) : void 0 !== e ? (this.el.style[t] = e, this) : this.el.style[t];
							}
						},
						{
							key: "computedStyle",
							value: function() {
								return window.getComputedStyle(this.el, null);
							}
						},
						{
							key: "show",
							value: function() {
								return this.css("display", "block"), this;
							}
						},
						{
							key: "hide",
							value: function() {
								return this.css("display", "none"), this;
							}
						}
					]) && i(e.prototype, n), o && i(e, o), t;
				}(), a = function(t) {
					return new o(t, arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : "");
				};
				n(0);
				function l(t, e) {
					return function(t) {
						if (Array.isArray(t)) return t;
					}(t) || function(t, e) {
						var n = [], r = !0, i = !1, o = void 0;
						try {
							for (var a, l = t[Symbol.iterator](); !(r = (a = l.next()).done) && (n.push(a.value), !e || n.length !== e); r = !0);
						} catch (t) {
							i = !0, o = t;
						} finally {
							try {
								r || null == l.return || l.return();
							} finally {
								if (i) throw o;
							}
						}
						return n;
					}(t, e) || function() {
						throw new TypeError("Invalid attempt to destructure non-iterable instance");
					}();
				}
				var c = [
					"A",
					"B",
					"C",
					"D",
					"E",
					"F",
					"G",
					"H",
					"I",
					"J",
					"K",
					"L",
					"M",
					"N",
					"O",
					"P",
					"Q",
					"R",
					"S",
					"T",
					"U",
					"V",
					"W",
					"X",
					"Y",
					"Z"
				];
				function s(t) {
					for (var e = "", n = t; n >= c.length;) n /= c.length, n -= 1, e += c[parseInt(n, 10) % c.length];
					var r = t % c.length;
					return e += c[r];
				}
				function u(t) {
					for (var e = 0, n = 0; n < t.length - 1; n += 1) {
						var r = t.charCodeAt(n) - 65, i = t.length - 1 - n;
						e += Math.pow(c.length, i) + c.length * r;
					}
					return e += t.charCodeAt(t.length - 1) - 65;
				}
				function f(t) {
					for (var e = "", n = "", r = 0; r < t.length; r += 1) t.charAt(r) >= "0" && t.charAt(r) <= "9" ? n += t.charAt(r) : e += t.charAt(r);
					return [u(e), parseInt(n, 10) - 1];
				}
				function h(t, e) {
					return "".concat(s(t)).concat(e + 1);
				}
				function p(t, e, n) {
					var r = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : function() {
						return !0;
					};
					if (0 === e && 0 === n) return t;
					var i = l(f(t), 2), o = i[0], a = i[1];
					return r(o, a) ? h(o + e, a + n) : t;
				}
				function d(t, e) {
					return function(t) {
						if (Array.isArray(t)) return t;
					}(t) || function(t, e) {
						var n = [], r = !0, i = !1, o = void 0;
						try {
							for (var a, l = t[Symbol.iterator](); !(r = (a = l.next()).done) && (n.push(a.value), !e || n.length !== e); r = !0);
						} catch (t) {
							i = !0, o = t;
						} finally {
							try {
								r || null == l.return || l.return();
							} finally {
								if (i) throw o;
							}
						}
						return n;
					}(t, e) || function() {
						throw new TypeError("Invalid attempt to destructure non-iterable instance");
					}();
				}
				function y(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				var v = function() {
					function t(e, n, r, i) {
						var o = arguments.length > 4 && void 0 !== arguments[4] ? arguments[4] : 0, a = arguments.length > 5 && void 0 !== arguments[5] ? arguments[5] : 0;
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.sri = e, this.sci = n, this.eri = r, this.eci = i, this.w = o, this.h = a;
					}
					var e = t, n, r = [{
						key: "valueOf",
						value: function(e) {
							var n = e.split(":"), r = d(f(n[0]), 2), i = r[0], o = r[1], a = o, l = i;
							if (n.length > 1) {
								var c = d(f(n[1]), 2);
								l = c[0], a = c[1];
							}
							return new t(o, i, a, l);
						}
					}];
					return (n = [
						{
							key: "set",
							value: function(t, e, n, r) {
								this.sri = t, this.sci = e, this.eri = n, this.eci = r;
							}
						},
						{
							key: "multiple",
							value: function() {
								return this.eri - this.sri > 0 || this.eci - this.sci > 0;
							}
						},
						{
							key: "includes",
							value: function() {
								for (var t = 0, e = 0, n = arguments.length, r = new Array(n), i = 0; i < n; i++) r[i] = arguments[i];
								if (1 === r.length) {
									var a = d(f(r[0]), 2);
									e = a[0], t = a[1];
								} else 2 === r.length && (t = r[0], e = r[1]);
								var l = this.sri, c = this.sci, s = this.eri, u = this.eci;
								return l <= t && t <= s && c <= e && e <= u;
							}
						},
						{
							key: "each",
							value: function(t) {
								for (var e = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : function() {
									return !0;
								}, n = this.sri, r = this.sci, i = this.eri, o = this.eci, a = n; a <= i; a += 1) if (e(a)) for (var l = r; l <= o; l += 1) t(a, l);
							}
						},
						{
							key: "contains",
							value: function(t) {
								return this.sri <= t.sri && this.sci <= t.sci && this.eri >= t.eri && this.eci >= t.eci;
							}
						},
						{
							key: "within",
							value: function(t) {
								return this.sri >= t.sri && this.sci >= t.sci && this.eri <= t.eri && this.eci <= t.eci;
							}
						},
						{
							key: "disjoint",
							value: function(t) {
								return this.sri > t.eri || this.sci > t.eci || t.sri > this.eri || t.sci > this.eci;
							}
						},
						{
							key: "intersects",
							value: function(t) {
								return this.sri <= t.eri && this.sci <= t.eci && t.sri <= this.eri && t.sci <= this.eci;
							}
						},
						{
							key: "union",
							value: function(e) {
								var n = this.sri, r = this.sci, i = this.eri, o = this.eci;
								return new t(e.sri < n ? e.sri : n, e.sci < r ? e.sci : r, e.eri > i ? e.eri : i, e.eci > o ? e.eci : o);
							}
						},
						{
							key: "difference",
							value: function(e) {
								var n = [], r = function(e, r, i, o) {
									n.push(new t(e, r, i, o));
								}, i = this.sri, o = this.sci, a = this.eri, l = this.eci, c = e.sri - i, s = e.sci - o, u = a - e.eri, f = l - e.eci;
								return c > 0 ? (r(i, o, e.sri - 1, l), u > 0 ? (r(e.eri + 1, o, a, l), s > 0 && r(e.sri, o, e.eri, e.sci - 1), f > 0 && r(e.sri, e.eci + 1, e.eri, l)) : (s > 0 && r(e.sri, o, a, e.sci - 1), f > 0 && r(e.sri, e.eci + 1, a, l))) : u > 0 && (r(e.eri + 1, o, a, l), s > 0 && r(i, o, e.eri, e.sci - 1), f > 0 && r(i, e.eci + 1, e.eri, l)), s > 0 ? (r(i, o, a, e.sci - 1), f > 0 ? (r(i, e.eri + 1, a, l), c > 0 && r(i, e.sci, e.sri - 1, e.eci), u > 0 && r(e.sri + 1, e.sci, a, e.eci)) : (c > 0 && r(i, e.sci, e.sri - 1, l), u > 0 && r(e.sri + 1, e.sci, a, l))) : f > 0 && (r(a, e.eci + 1, a, l), c > 0 && r(i, o, e.sri - 1, e.eci), u > 0 && r(e.eri + 1, o, a, e.eci)), n;
							}
						},
						{
							key: "size",
							value: function() {
								return [this.eri - this.sri + 1, this.eci - this.sci + 1];
							}
						},
						{
							key: "toString",
							value: function() {
								var t = this.sri, e = this.sci, n = this.eri, r = this.eci, i = h(e, t);
								return this.multiple() && (i = "".concat(i, ":").concat(h(r, n))), i;
							}
						},
						{
							key: "clone",
							value: function() {
								return new t(this.sri, this.sci, this.eri, this.eci, this.w, this.h);
							}
						},
						{
							key: "equals",
							value: function(t) {
								return this.eri === t.eri && this.eci === t.eci && this.sri === t.sri && this.sci === t.sci;
							}
						}
					]) && y(e.prototype, n), r && y(e, r), t;
				}();
				function b(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				var g = function() {
					function t() {
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.range = new v(0, 0, 0, 0), this.ri = 0, this.ci = 0;
					}
					var e = t, n, r;
					return (n = [
						{
							key: "multiple",
							value: function() {
								return this.range.multiple();
							}
						},
						{
							key: "setIndexes",
							value: function(t, e) {
								this.ri = t, this.ci = e;
							}
						},
						{
							key: "size",
							value: function() {
								return this.range.size();
							}
						}
					]) && b(e.prototype, n), r && b(e, r), t;
				}();
				var m = function t() {
					(function(t, e) {
						if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
					})(this, t), this.x = 0, this.y = 0, this.ri = 0, this.ci = 0;
				};
				function w(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				var k = function() {
					function t() {
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.undoItems = [], this.redoItems = [];
					}
					var e = t, n, r;
					return (n = [
						{
							key: "add",
							value: function(t) {
								this.undoItems.push(JSON.stringify(t)), this.redoItems = [];
							}
						},
						{
							key: "canUndo",
							value: function() {
								return this.undoItems.length > 0;
							}
						},
						{
							key: "canRedo",
							value: function() {
								return this.redoItems.length > 0;
							}
						},
						{
							key: "undo",
							value: function(t, e) {
								var n = this.undoItems, r = this.redoItems;
								this.canUndo() && (r.push(JSON.stringify(t)), e(JSON.parse(n.pop())));
							}
						},
						{
							key: "redo",
							value: function(t, e) {
								var n = this.undoItems, r = this.redoItems;
								this.canRedo() && (n.push(JSON.stringify(t)), e(JSON.parse(r.pop())));
							}
						}
					]) && w(e.prototype, n), r && w(e, r), t;
				}();
				function O(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				var S = function() {
					function t() {
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.range = null, this.state = "clear";
					}
					var e = t, n, r;
					return (n = [
						{
							key: "copy",
							value: function(t) {
								return this.range = t, this.state = "copy", this;
							}
						},
						{
							key: "cut",
							value: function(t) {
								return this.range = t, this.state = "cut", this;
							}
						},
						{
							key: "isCopy",
							value: function() {
								return "copy" === this.state;
							}
						},
						{
							key: "isCut",
							value: function() {
								return "cut" === this.state;
							}
						},
						{
							key: "isClear",
							value: function() {
								return "clear" === this.state;
							}
						},
						{
							key: "clear",
							value: function() {
								this.range = null, this.state = "clear";
							}
						}
					]) && O(e.prototype, n), r && O(e, r), t;
				}();
				function x(t, e) {
					if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
				}
				function E(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function j(t, e, n) {
					return e && E(t.prototype, e), n && E(t, n), t;
				}
				var _ = function() {
					function t(e, n, r) {
						x(this, t), this.ci = e, this.operator = n, this.value = r;
					}
					return j(t, [
						{
							key: "set",
							value: function(t, e) {
								this.operator = t, this.value = e;
							}
						},
						{
							key: "includes",
							value: function(t) {
								var e = this.operator, n = this.value;
								return "all" === e || "in" === e && n.includes(t);
							}
						},
						{
							key: "vlength",
							value: function() {
								var t = this.operator, e = this.value;
								return "in" === t ? e.length : 0;
							}
						},
						{
							key: "getData",
							value: function() {
								return {
									ci: this.ci,
									operator: this.operator,
									value: this.value
								};
							}
						}
					]), t;
				}(), C = function() {
					function t(e, n) {
						x(this, t), this.ci = e, this.order = n;
					}
					return j(t, [{
						key: "asc",
						value: function() {
							return "asc" === this.order;
						}
					}, {
						key: "desc",
						value: function() {
							return "desc" === this.order;
						}
					}]), t;
				}(), T = function() {
					function t() {
						x(this, t), this.ref = null, this.filters = [], this.sort = null;
					}
					return j(t, [
						{
							key: "setData",
							value: function(t) {
								var e = t.ref, n = t.filters, r = t.sort;
								null != e && (this.ref = e, this.filters = n.map(function(t) {
									return new _(t.ci, t.operator, t.value);
								}), r && (this.sort = new C(r.ci, r.order)));
							}
						},
						{
							key: "getData",
							value: function() {
								if (this.active()) {
									var t = this.ref, e = this.filters, n = this.sort;
									return {
										ref: t,
										filters: e.map(function(t) {
											return t.getData();
										}),
										sort: n
									};
								}
								return {};
							}
						},
						{
							key: "addFilter",
							value: function(t, e, n) {
								var r = this.getFilter(t);
								null == r ? this.filters.push(new _(t, e, n)) : r.set(e, n);
							}
						},
						{
							key: "setSort",
							value: function(t, e) {
								this.sort = e ? new C(t, e) : null;
							}
						},
						{
							key: "includes",
							value: function(t, e) {
								return !!this.active() && this.hrange().includes(t, e);
							}
						},
						{
							key: "getSort",
							value: function(t) {
								var e = this.sort;
								return e && e.ci === t ? e : null;
							}
						},
						{
							key: "getFilter",
							value: function(t) {
								for (var e = this.filters, n = 0; n < e.length; n += 1) if (e[n].ci === t) return e[n];
								return null;
							}
						},
						{
							key: "filteredRows",
							value: function(t) {
								var e = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
								if (this.active()) for (var r = this.range(), i = r.sri, o = r.eri, a = this.filters, l = i + 1; l <= o; l += 1) for (var c = 0; c < a.length; c += 1) {
									var s = a[c], u = t(l, s.ci), f = u ? u.text : "";
									if (!s.includes(f)) {
										e.add(l);
										break;
									}
									n.add(l);
								}
								return {
									rset: e,
									fset: n
								};
							}
						},
						{
							key: "items",
							value: function(t, e) {
								var n = {};
								if (this.active()) for (var r = this.range(), i = r.sri, o = r.eri, a = i + 1; a <= o; a += 1) {
									var l = e(a, t);
									if (null === l || /^\s*$/.test(l.text)) n[""] = (n[""] || 0) + 1;
									else {
										var c = l.text;
										n[c] = (n[c] || 0) + 1;
									}
								}
								return n;
							}
						},
						{
							key: "range",
							value: function() {
								return v.valueOf(this.ref);
							}
						},
						{
							key: "hrange",
							value: function() {
								var t = this.range();
								return t.eri = t.sri, t;
							}
						},
						{
							key: "clear",
							value: function() {
								this.ref = null, this.filters = [], this.sort = null;
							}
						},
						{
							key: "active",
							value: function() {
								return null !== this.ref;
							}
						}
					]), t;
				}();
				function P(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				var A = function() {
					function t() {
						var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : [];
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this._ = e;
					}
					var e = t, n, r;
					return (n = [
						{
							key: "forEach",
							value: function(t) {
								this._.forEach(t);
							}
						},
						{
							key: "deleteWithin",
							value: function(t) {
								this._ = this._.filter(function(e) {
									return !e.within(t);
								});
							}
						},
						{
							key: "getFirstIncludes",
							value: function(t, e) {
								for (var n = 0; n < this._.length; n += 1) {
									var r = this._[n];
									if (r.includes(t, e)) return r;
								}
								return null;
							}
						},
						{
							key: "filterIntersects",
							value: function(e) {
								return new t(this._.filter(function(t) {
									return t.intersects(e);
								}));
							}
						},
						{
							key: "intersects",
							value: function(t) {
								for (var e = 0; e < this._.length; e += 1) if (this._[e].intersects(t)) return !0;
								return !1;
							}
						},
						{
							key: "union",
							value: function(t) {
								var e = t;
								return this._.forEach(function(t) {
									t.intersects(e) && (e = t.union(e));
								}), e;
							}
						},
						{
							key: "add",
							value: function(t) {
								this.deleteWithin(t), this._.push(t);
							}
						},
						{
							key: "shift",
							value: function(t, e, n, r) {
								this._.forEach(function(i) {
									var o = i.sri, a = i.sci, l = i.eri, c = i.eci, s = i;
									"row" === t ? o >= e ? (s.sri += n, s.eri += n) : o < e && e <= l && (s.eri += n, r(o, a, n, 0)) : "column" === t && (a >= e ? (s.sci += n, s.eci += n) : a < e && e <= c && (s.eci += n, r(o, a, 0, n)));
								});
							}
						},
						{
							key: "move",
							value: function(t, e, n) {
								this._.forEach(function(r) {
									var i = r;
									i.within(t) && (i.eri += e, i.sri += e, i.sci += n, i.eci += n);
								});
							}
						},
						{
							key: "setData",
							value: function(t) {
								return this._ = t.map(function(t) {
									return v.valueOf(t);
								}), this;
							}
						},
						{
							key: "getData",
							value: function() {
								return this._.map(function(t) {
									return t.toString();
								});
							}
						}
					]) && P(e.prototype, n), r && P(e, r), t;
				}();
				var R = function t() {
					for (var e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : {}, n = arguments.length, r = new Array(n > 1 ? n - 1 : 0), i = 1; i < n; i++) r[i - 1] = arguments[i];
					return r.forEach(function(n) {
						Object.keys(n).forEach(function(r) {
							var i = n[r];
							"string" == typeof i || "number" == typeof i || "boolean" == typeof i ? e[r] = i : "function" != typeof i && !Array.isArray(i) && i instanceof Object ? (e[r] = e[r] || {}, t(e[r], i)) : e[r] = i;
						});
					}), e;
				};
				function I(t) {
					for (var e = "".concat(t), n = 0, r = !1, i = 0; i < e.length; i += 1) !0 === r && (n += 1), "." === e.charAt(i) && (r = !0);
					return n;
				}
				function D(t, e, n) {
					if (Number.isNaN(e) || Number.isNaN(n)) return e + t + n;
					var r = I(e), i = I(n), o = Number(e), a = Number(n), l = 0;
					if ("-" === t) l = o - a;
					else if ("+" === t) l = o + a;
					else if ("*" === t) l = o * a;
					else if ("/" === t) return I(l = o / a) > 5 ? l.toFixed(2) : l;
					return l.toFixed(Math.max(r, i));
				}
				var z = {
					cloneDeep: function(t) {
						return JSON.parse(JSON.stringify(t));
					},
					merge: function() {
						for (var t = arguments.length, e = new Array(t), n = 0; n < t; n++) e[n] = arguments[n];
						return R.apply(void 0, [{}].concat(e));
					},
					equals: function t(e, n) {
						var r = Object.keys(e);
						if (r.length !== Object.keys(n).length) return !1;
						for (var i = 0; i < r.length; i += 1) {
							var o = r[i], a = e[o], l = n[o];
							if (void 0 === l) return !1;
							if ("string" == typeof a || "number" == typeof a || "boolean" == typeof a) {
								if (a !== l) return !1;
							} else if (Array.isArray(a)) {
								if (a.length !== l.length) return !1;
								for (var c = 0; c < a.length; c += 1) if (!t(a[c], l[c])) return !1;
							} else if ("function" != typeof a && !Array.isArray(a) && a instanceof Object && !t(a, l)) return !1;
						}
						return !0;
					},
					arrayEquals: function(t, e) {
						if (t.length !== e.length) return !1;
						for (var n = 0; n < t.length; n += 1) if (t[n] !== e[n]) return !1;
						return !0;
					},
					sum: function(t) {
						var e = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : function(t) {
							return t;
						}, n = 0, r = 0;
						return Object.keys(t).forEach(function(i) {
							n += e(t[i], i), r += 1;
						}), [n, r];
					},
					rangeEach: function(t, e, n) {
						for (var r = t; r < e; r += 1) n(r);
					},
					rangeSum: function(t, e, n) {
						for (var r = 0, i = t; i < e; i += 1) r += n(i);
						return r;
					},
					rangeReduceIf: function(t, e, n, r, i, o) {
						for (var a = n, l = r, c = t; c < e && !(a > i); c += 1) a += l = o(c);
						return [
							c,
							a - l,
							l
						];
					},
					deleteProperty: function(t, e) {
						var n = t["".concat(e)];
						return delete t["".concat(e)], n;
					},
					numberCalc: D
				};
				function H(t, e) {
					return function(t) {
						if (Array.isArray(t)) return t;
					}(t) || function(t, e) {
						var n = [], r = !0, i = !1, o = void 0;
						try {
							for (var a, l = t[Symbol.iterator](); !(r = (a = l.next()).done) && (n.push(a.value), !e || n.length !== e); r = !0);
						} catch (t) {
							i = !0, o = t;
						} finally {
							try {
								r || null == l.return || l.return();
							} finally {
								if (i) throw o;
							}
						}
						return n;
					}(t, e) || function() {
						throw new TypeError("Invalid attempt to destructure non-iterable instance");
					}();
				}
				function M(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				var N = function() {
					function t(e) {
						var n = e.len, r = e.height;
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this._ = {}, this.len = n, this.height = r;
					}
					var e = t, n, r;
					return (n = [
						{
							key: "getHeight",
							value: function(t) {
								if (this.isHide(t)) return 0;
								var e = this.get(t);
								return e && e.height ? e.height : this.height;
							}
						},
						{
							key: "setHeight",
							value: function(t, e) {
								this.getOrNew(t).height = e;
							}
						},
						{
							key: "unhide",
							value: function(t) {
								for (var e = t; e > 0 && (e -= 1, this.isHide(e));) this.setHide(e, !1);
							}
						},
						{
							key: "isHide",
							value: function(t) {
								var e = this.get(t);
								return e && e.hide;
							}
						},
						{
							key: "setHide",
							value: function(t, e) {
								var n = this.getOrNew(t);
								!0 === e ? n.hide = !0 : delete n.hide;
							}
						},
						{
							key: "setStyle",
							value: function(t, e) {
								this.getOrNew(t).style = e;
							}
						},
						{
							key: "sumHeight",
							value: function(t, e, n) {
								var r = this;
								return z.rangeSum(t, e, function(t) {
									return n && n.has(t) ? 0 : r.getHeight(t);
								});
							}
						},
						{
							key: "totalHeight",
							value: function() {
								return this.sumHeight(0, this.len);
							}
						},
						{
							key: "get",
							value: function(t) {
								return this._[t];
							}
						},
						{
							key: "getOrNew",
							value: function(t) {
								return this._[t] = this._[t] || { cells: {} }, this._[t];
							}
						},
						{
							key: "getCell",
							value: function(t, e) {
								var n = this.get(t);
								return void 0 !== n && void 0 !== n.cells && void 0 !== n.cells[e] ? n.cells[e] : null;
							}
						},
						{
							key: "getCellMerge",
							value: function(t, e) {
								var n = this.getCell(t, e);
								return n && n.merge ? n.merge : [0, 0];
							}
						},
						{
							key: "getCellOrNew",
							value: function(t, e) {
								var n = this.getOrNew(t);
								return n.cells[e] = n.cells[e] || {}, n.cells[e];
							}
						},
						{
							key: "setCell",
							value: function(t, e, n) {
								var r = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : "all", i = this.getOrNew(t);
								"all" === r ? i.cells[e] = n : "text" === r ? (i.cells[e] = i.cells[e] || {}, i.cells[e].text = n.text) : "format" === r && (i.cells[e] = i.cells[e] || {}, i.cells[e].style = n.style, n.merge && (i.cells[e].merge = n.merge));
							}
						},
						{
							key: "setCellText",
							value: function(t, e, n) {
								var r = this.getCellOrNew(t, e);
								!1 !== r.editable && (r.text = n);
							}
						},
						{
							key: "copyPaste",
							value: function(t, e, n) {
								var r = arguments.length > 3 && void 0 !== arguments[3] && arguments[3], i = arguments.length > 4 && void 0 !== arguments[4] ? arguments[4] : function() {}, o = t.sri, a = t.sci, l = t.eri, c = t.eci, s = e.sri, u = e.sci, f = e.eri, h = e.eci, y = H(t.size(), 2), v = y[0], b = y[1], m = H(e.size(), 2), w = m[0], k = m[1], O = !0, S = 0;
								(f < o || h < a) && (O = !1, S = f < o ? w : k);
								for (var x = o; x <= l; x += 1) if (this._[x]) {
									for (var E = a; E <= c; E += 1) if (this._[x].cells && this._[x].cells[E]) for (var j = s; j <= f; j += v) for (var _ = u; _ <= h; _ += b) {
										var C = j + (x - o), T = _ + (E - a), P = z.cloneDeep(this._[x].cells[E]);
										r && P && P.text && P.text.length > 0 && function() {
											var t = P.text, e = _ - u + (j - s) + 2;
											if (O || (e -= S + 1), "=" === t[0]) P.text = t.replace(/[a-zA-Z]{1,3}\d+/g, function(t) {
												var n = 0, r = 0;
												return o === s ? n = e - 1 : r = e - 1, /^\d+$/.test(t) ? t : p(t, n, r);
											});
											else if (v <= 1 && b > 1 && (s > l || f < o) || b <= 1 && v > 1 && (u > c || h < a) || v <= 1 && b <= 1) {
												var n = /[\\.\d]+$/.exec(t);
												if (null !== n) {
													var r = Number(n[0]) + e - 1;
													P.text = t.substring(0, n.index) + r;
												}
											}
										}(), this.setCell(C, T, P, n), i(C, T, P);
									}
								}
							}
						},
						{
							key: "cutPaste",
							value: function(t, e) {
								var n = this, r = {};
								this.each(function(i) {
									n.eachCells(i, function(o) {
										var a = parseInt(i, 10), l = parseInt(o, 10);
										t.includes(i, o) && (a = e.sri + (a - t.sri), l = e.sci + (l - t.sci)), r[a] = r[a] || { cells: {} }, r[a].cells[l] = n._[i].cells[o];
									});
								}), this._ = r;
							}
						},
						{
							key: "paste",
							value: function(t, e) {
								var n = this;
								if (!(t.length <= 0)) {
									var r = e.sri, i = e.sci;
									t.forEach(function(t, e) {
										var o = r + e;
										t.forEach(function(t, e) {
											var r = i + e;
											n.setCellText(o, r, t);
										});
									});
								}
							}
						},
						{
							key: "insert",
							value: function(t) {
								var e = this, n = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : 1, r = {};
								this.each(function(i, o) {
									var a = parseInt(i, 10);
									a >= t && (a += n, e.eachCells(i, function(e, r) {
										r.text && "=" === r.text[0] && (r.text = r.text.replace(/[a-zA-Z]{1,3}\d+/g, function(e) {
											return p(e, 0, n, function(e, n) {
												return n >= t;
											});
										}));
									})), r[a] = o;
								}), this._ = r, this.len += n;
							}
						},
						{
							key: "delete",
							value: function(t, e) {
								var n = this, r = e - t + 1, i = {};
								this.each(function(o, a) {
									var l = parseInt(o, 10);
									l < t ? i[l] = a : o > e && (i[l - r] = a, n.eachCells(o, function(t, n) {
										n.text && "=" === n.text[0] && (n.text = n.text.replace(/[a-zA-Z]{1,3}\d+/g, function(t) {
											return p(t, 0, -r, function(t, n) {
												return n > e;
											});
										}));
									}));
								}), this._ = i, this.len -= r;
							}
						},
						{
							key: "insertColumn",
							value: function(t) {
								var e = this, n = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : 1;
								this.each(function(r, i) {
									var o = {};
									e.eachCells(r, function(e, r) {
										var i = parseInt(e, 10);
										i >= t && (i += n, r.text && "=" === r.text[0] && (r.text = r.text.replace(/[a-zA-Z]{1,3}\d+/g, function(e) {
											return p(e, n, 0, function(e) {
												return e >= t;
											});
										}))), o[i] = r;
									}), i.cells = o;
								});
							}
						},
						{
							key: "deleteColumn",
							value: function(t, e) {
								var n = this, r = e - t + 1;
								this.each(function(i, o) {
									var a = {};
									n.eachCells(i, function(n, i) {
										var o = parseInt(n, 10);
										o < t ? a[o] = i : o > e && (a[o - r] = i, i.text && "=" === i.text[0] && (i.text = i.text.replace(/[a-zA-Z]{1,3}\d+/g, function(t) {
											return p(t, -r, 0, function(t) {
												return t > e;
											});
										})));
									}), o.cells = a;
								});
							}
						},
						{
							key: "deleteCells",
							value: function(t) {
								var e = this, n = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : "all";
								t.each(function(t, r) {
									e.deleteCell(t, r, n);
								});
							}
						},
						{
							key: "deleteCell",
							value: function(t, e) {
								var n = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : "all", r = this.get(t);
								if (null !== r) {
									var i = this.getCell(t, e);
									null !== i && !1 !== i.editable && ("all" === n ? delete r.cells[e] : "text" === n ? (i.text && delete i.text, i.value && delete i.value) : "format" === n ? (void 0 !== i.style && delete i.style, i.merge && delete i.merge) : "merge" === n && i.merge && delete i.merge);
								}
							}
						},
						{
							key: "maxCell",
							value: function() {
								var t = Object.keys(this._), e = t[t.length - 1], n = this._[e];
								if (n) {
									var r = n.cells, i = Object.keys(r), o = i[i.length - 1];
									return [parseInt(e, 10), parseInt(o, 10)];
								}
								return [0, 0];
							}
						},
						{
							key: "each",
							value: function(t) {
								Object.entries(this._).forEach(function(e) {
									var n = H(e, 2);
									t(n[0], n[1]);
								});
							}
						},
						{
							key: "eachCells",
							value: function(t, e) {
								this._[t] && this._[t].cells && Object.entries(this._[t].cells).forEach(function(t) {
									var n = H(t, 2);
									e(n[0], n[1]);
								});
							}
						},
						{
							key: "setData",
							value: function(t) {
								t.len && (this.len = t.len, delete t.len), this._ = t;
							}
						},
						{
							key: "getData",
							value: function() {
								var t = this.len;
								return Object.assign({ len: t }, this._);
							}
						}
					]) && M(e.prototype, n), r && M(e, r), t;
				}();
				function F(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				var W = function() {
					function t(e) {
						var n = e.len, r = e.width, i = e.indexWidth, o = e.minWidth;
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this._ = {}, this.len = n, this.width = r, this.indexWidth = i, this.minWidth = o;
					}
					var e = t, n, r;
					return (n = [
						{
							key: "setData",
							value: function(t) {
								t.len && (this.len = t.len, delete t.len), this._ = t;
							}
						},
						{
							key: "getData",
							value: function() {
								var t = this.len;
								return Object.assign({ len: t }, this._);
							}
						},
						{
							key: "getWidth",
							value: function(t) {
								if (this.isHide(t)) return 0;
								var e = this._[t];
								return e && e.width ? e.width : this.width;
							}
						},
						{
							key: "getOrNew",
							value: function(t) {
								return this._[t] = this._[t] || {}, this._[t];
							}
						},
						{
							key: "setWidth",
							value: function(t, e) {
								this.getOrNew(t).width = e;
							}
						},
						{
							key: "unhide",
							value: function(t) {
								for (var e = t; e > 0 && (e -= 1, this.isHide(e));) this.setHide(e, !1);
							}
						},
						{
							key: "isHide",
							value: function(t) {
								var e = this._[t];
								return e && e.hide;
							}
						},
						{
							key: "setHide",
							value: function(t, e) {
								var n = this.getOrNew(t);
								!0 === e ? n.hide = !0 : delete n.hide;
							}
						},
						{
							key: "setStyle",
							value: function(t, e) {
								this.getOrNew(t).style = e;
							}
						},
						{
							key: "sumWidth",
							value: function(t, e) {
								var n = this;
								return z.rangeSum(t, e, function(t) {
									return n.getWidth(t);
								});
							}
						},
						{
							key: "totalWidth",
							value: function() {
								return this.sumWidth(0, this.len);
							}
						}
					]) && F(e.prototype, n), r && F(e, r), t;
				}(), V = ["en"], q = { en: {
					toolbar: {
						undo: "Undo",
						redo: "Redo",
						print: "Print",
						paintformat: "Paint format",
						clearformat: "Clear format",
						format: "Format",
						fontName: "Font",
						fontSize: "Font size",
						fontBold: "Font bold",
						fontItalic: "Font italic",
						underline: "Underline",
						strike: "Strike",
						color: "Text color",
						bgcolor: "Fill color",
						border: "Borders",
						merge: "Merge cells",
						align: "Horizontal align",
						valign: "Vertical align",
						textwrap: "Text wrapping",
						freeze: "Freeze cell",
						autofilter: "Filter",
						formula: "Functions",
						more: "More"
					},
					contextmenu: {
						copy: "Copy",
						cut: "Cut",
						paste: "Paste",
						pasteValue: "Paste values only",
						pasteFormat: "Paste format only",
						hide: "Hide",
						insertRow: "Insert row",
						insertColumn: "Insert column",
						deleteSheet: "Delete",
						deleteRow: "Delete row",
						deleteColumn: "Delete column",
						deleteCell: "Delete cell",
						deleteCellText: "Delete cell text",
						validation: "Data validations",
						cellprintable: "Enable export",
						cellnonprintable: "Disable export",
						celleditable: "Enable editing",
						cellnoneditable: "Disable editing"
					},
					print: {
						size: "Paper size",
						orientation: "Page orientation",
						orientations: ["Landscape", "Portrait"]
					},
					format: {
						normal: "Normal",
						text: "Plain Text",
						number: "Number",
						percent: "Percent",
						rmb: "RMB",
						usd: "USD",
						eur: "EUR",
						date: "Date",
						time: "Time",
						datetime: "Date time",
						duration: "Duration"
					},
					formula: {
						sum: "Sum",
						average: "Average",
						max: "Max",
						min: "Min",
						_if: "IF",
						and: "AND",
						or: "OR",
						concat: "Concat"
					},
					validation: {
						required: "it must be required",
						notMatch: "it not match its validation rule",
						between: "it is between {} and {}",
						notBetween: "it is not between {} and {}",
						notIn: "it is not in list",
						equal: "it equal to {}",
						notEqual: "it not equal to {}",
						lessThan: "it less than {}",
						lessThanEqual: "it less than or equal to {}",
						greaterThan: "it greater than {}",
						greaterThanEqual: "it greater than or equal to {}"
					},
					error: { pasteForMergedCell: "Unable to do this for merged cells" },
					calendar: {
						weeks: [
							"Sun",
							"Mon",
							"Tue",
							"Wed",
							"Thu",
							"Fri",
							"Sat"
						],
						months: [
							"January",
							"February",
							"March",
							"April",
							"May",
							"June",
							"July",
							"August",
							"September",
							"October",
							"November",
							"December"
						]
					},
					button: {
						next: "Next",
						cancel: "Cancel",
						remove: "Remove",
						save: "Save",
						ok: "OK"
					},
					sort: {
						desc: "Sort Z -> A",
						asc: "Sort A -> Z"
					},
					filter: { empty: "empty" },
					dataValidation: {
						mode: "Mode",
						range: "Cell Range",
						criteria: "Criteria",
						modeType: {
							cell: "Cell",
							column: "Colun",
							row: "Row"
						},
						type: {
							list: "List",
							number: "Number",
							date: "Date",
							phone: "Phone",
							email: "Email"
						},
						operator: {
							be: "between",
							nbe: "not betwwen",
							lt: "less than",
							lte: "less than or equal to",
							gt: "greater than",
							gte: "greater than or equal to",
							eq: "equal to",
							neq: "not equal to"
						}
					}
				} };
				function B(t, e) {
					if (e) for (var n = 0, r = V; n < r.length; n++) {
						var i = r[n];
						if (!e[i]) break;
						for (var o = e[i], a = t.match(/(?:\\.|[^.])+/g), l = 0; l < a.length; l += 1) {
							var c = o[a[l]];
							if (!c) break;
							if (l === a.length - 1) return c;
							o = c;
						}
					}
				}
				function L(t) {
					var e = B(t, q);
					return !e && window && window.x_spreadsheet && window.x_spreadsheet.$messages && (e = B(t, window.x_spreadsheet.$messages)), e || "";
				}
				function U(t) {
					return function() {
						return L(t);
					};
				}
				function Y(t, e) {
					arguments.length > 2 && void 0 !== arguments[2] && arguments[2] ? V = [t] : V.unshift(t), e && (q[t] = e);
				}
				function $(t, e) {
					return function(t) {
						if (Array.isArray(t)) return t;
					}(t) || function(t, e) {
						var n = [], r = !0, i = !1, o = void 0;
						try {
							for (var a, l = t[Symbol.iterator](); !(r = (a = l.next()).done) && (n.push(a.value), !e || n.length !== e); r = !0);
						} catch (t) {
							i = !0, o = t;
						} finally {
							try {
								r || null == l.return || l.return();
							} finally {
								if (i) throw o;
							}
						}
						return n;
					}(t, e) || function() {
						throw new TypeError("Invalid attempt to destructure non-iterable instance");
					}();
				}
				function X(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				var Z = {
					phone: /^[1-9]\d{10}$/,
					email: /w+([-+.]w+)*@w+([-.]w+)*.w+([-.]w+)*/
				};
				function K(t, e) {
					var n = "";
					if (!t) {
						for (var r = arguments.length, i = new Array(r > 2 ? r - 2 : 0), o = 2; o < r; o++) i[o - 2] = arguments[o];
						n = L.apply(void 0, ["validation.".concat(e)].concat(i));
					}
					return [t, n];
				}
				var J = function() {
					function t(e, n, r, i) {
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.required = n, this.value = r, this.type = e, this.operator = i, this.message = "";
					}
					var e = t, n, r;
					return (n = [
						{
							key: "parseValue",
							value: function(t) {
								var e = this.type;
								return "date" === e ? new Date(t) : "number" === e ? Number(t) : t;
							}
						},
						{
							key: "equals",
							value: function(t) {
								var e = this.type === t.type && this.required === t.required && this.operator === t.operator;
								return e && (e = Array.isArray(this.value) ? z.arrayEquals(this.value, t.value) : this.value === t.value), e;
							}
						},
						{
							key: "values",
							value: function() {
								return this.value.split(",");
							}
						},
						{
							key: "validate",
							value: function(t) {
								var e = this.required, n = this.operator, r = this.value, i = this.type;
								if (e && /^\s*$/.test(t)) return K(!1, "required");
								if (/^\s*$/.test(t)) return [!0];
								if (Z[i] && !Z[i].test(t)) return K(!1, "notMatch");
								if ("list" === i) return K(this.values().includes(t), "notIn");
								if (n) {
									var o = this.parseValue(t);
									if ("be" === n) {
										var a = $(r, 2), l = a[0], c = a[1];
										return K(o >= this.parseValue(l) && o <= this.parseValue(c), "between", l, c);
									}
									if ("nbe" === n) {
										var s = $(r, 2), u = s[0], f = s[1];
										return K(o < this.parseValue(u) || o > this.parseValue(f), "notBetween", u, f);
									}
									if ("eq" === n) return K(o === this.parseValue(r), "equal", r);
									if ("neq" === n) return K(o !== this.parseValue(r), "notEqual", r);
									if ("lt" === n) return K(o < this.parseValue(r), "lessThan", r);
									if ("lte" === n) return K(o <= this.parseValue(r), "lessThanEqual", r);
									if ("gt" === n) return K(o > this.parseValue(r), "greaterThan", r);
									if ("gte" === n) return K(o >= this.parseValue(r), "greaterThanEqual", r);
								}
								return [!0];
							}
						}
					]) && X(e.prototype, n), r && X(e, r), t;
				}();
				function G(t, e) {
					return function(t) {
						if (Array.isArray(t)) return t;
					}(t) || function(t, e) {
						var n = [], r = !0, i = !1, o = void 0;
						try {
							for (var a, l = t[Symbol.iterator](); !(r = (a = l.next()).done) && (n.push(a.value), !e || n.length !== e); r = !0);
						} catch (t) {
							i = !0, o = t;
						} finally {
							try {
								r || null == l.return || l.return();
							} finally {
								if (i) throw o;
							}
						}
						return n;
					}(t, e) || function() {
						throw new TypeError("Invalid attempt to destructure non-iterable instance");
					}();
				}
				function Q(t, e) {
					if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
				}
				function tt(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function et(t, e, n) {
					return e && tt(t.prototype, e), n && tt(t, n), t;
				}
				var nt = function() {
					function t(e, n, r) {
						Q(this, t), this.refs = n, this.mode = e, this.validator = r;
					}
					return et(t, [
						{
							key: "includes",
							value: function(t, e) {
								for (var n = this.refs, r = 0; r < n.length; r += 1) if (v.valueOf(n[r]).includes(t, e)) return !0;
								return !1;
							}
						},
						{
							key: "addRef",
							value: function(t) {
								this.remove(v.valueOf(t)), this.refs.push(t);
							}
						},
						{
							key: "remove",
							value: function(t) {
								var e = [];
								this.refs.forEach(function(n) {
									var r = v.valueOf(n);
									r.intersects(t) ? r.difference(t).forEach(function(t) {
										return e.push(t.toString());
									}) : e.push(n);
								}), this.refs = e;
							}
						},
						{
							key: "getData",
							value: function() {
								var t = this.refs, e = this.mode, n = this.validator;
								return {
									refs: t,
									mode: e,
									type: n.type,
									required: n.required,
									operator: n.operator,
									value: n.value
								};
							}
						}
					], [{
						key: "valueOf",
						value: function(e) {
							var n = e.refs, r = e.mode, i = e.type, o = e.required, a = e.operator;
							return new t(r, n, new J(i, o, e.value, a));
						}
					}]), t;
				}(), rt = function() {
					function t() {
						Q(this, t), this._ = [], this.errors = /* @__PURE__ */ new Map();
					}
					return et(t, [
						{
							key: "getError",
							value: function(t, e) {
								return this.errors.get("".concat(t, "_").concat(e));
							}
						},
						{
							key: "validate",
							value: function(t, e, n) {
								var r = this.get(t, e), i = "".concat(t, "_").concat(e), o = this.errors;
								if (null !== r) {
									var a = G(r.validator.validate(n), 2), l = a[0], c = a[1];
									l ? o.delete(i) : o.set(i, c);
								} else o.delete(i);
								return !0;
							}
						},
						{
							key: "add",
							value: function(t, e, n) {
								var l = new J(n.type, n.required, n.value, n.operator), c = this.getByValidator(l);
								null !== c ? c.addRef(e) : this._.push(new nt(t, [e], l));
							}
						},
						{
							key: "getByValidator",
							value: function(t) {
								for (var e = 0; e < this._.length; e += 1) {
									var n = this._[e];
									if (n.validator.equals(t)) return n;
								}
								return null;
							}
						},
						{
							key: "get",
							value: function(t, e) {
								for (var n = 0; n < this._.length; n += 1) {
									var r = this._[n];
									if (r.includes(t, e)) return r;
								}
								return null;
							}
						},
						{
							key: "remove",
							value: function(t) {
								this.each(function(e) {
									e.remove(t);
								});
							}
						},
						{
							key: "each",
							value: function(t) {
								this._.forEach(function(e) {
									return t(e);
								});
							}
						},
						{
							key: "getData",
							value: function() {
								return this._.filter(function(t) {
									return t.refs.length > 0;
								}).map(function(t) {
									return t.getData();
								});
							}
						},
						{
							key: "setData",
							value: function(t) {
								this._ = t.map(function(t) {
									return nt.valueOf(t);
								});
							}
						}
					]), t;
				}();
				function it(t) {
					return function(t) {
						if (Array.isArray(t)) {
							for (var e = 0, n = new Array(t.length); e < t.length; e++) n[e] = t[e];
							return n;
						}
					}(t) || function(t) {
						if (Symbol.iterator in Object(t) || "[object Arguments]" === Object.prototype.toString.call(t)) return Array.from(t);
					}(t) || function() {
						throw new TypeError("Invalid attempt to spread non-iterable instance");
					}();
				}
				function ot(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function at(t, e) {
					return function(t) {
						if (Array.isArray(t)) return t;
					}(t) || function(t, e) {
						var n = [], r = !0, i = !1, o = void 0;
						try {
							for (var a, l = t[Symbol.iterator](); !(r = (a = l.next()).done) && (n.push(a.value), !e || n.length !== e); r = !0);
						} catch (t) {
							i = !0, o = t;
						} finally {
							try {
								r || null == l.return || l.return();
							} finally {
								if (i) throw o;
							}
						}
						return n;
					}(t, e) || function() {
						throw new TypeError("Invalid attempt to destructure non-iterable instance");
					}();
				}
				var lt = {
					mode: "edit",
					view: {
						height: function() {
							return document.documentElement.clientHeight;
						},
						width: function() {
							return document.documentElement.clientWidth;
						}
					},
					showGrid: !0,
					showToolbar: !0,
					showContextmenu: !0,
					showBottomBar: !0,
					row: {
						len: 100,
						height: 25
					},
					col: {
						len: 26,
						width: 100,
						indexWidth: 60,
						minWidth: 60
					},
					style: {
						bgcolor: "#ffffff",
						align: "left",
						valign: "middle",
						textwrap: !1,
						strike: !1,
						underline: !1,
						color: "#0a0a0a",
						font: {
							name: "Arial",
							size: 10,
							bold: !1,
							italic: !1
						},
						format: "normal"
					}
				}, ct = function(t, e) {
					return Object.prototype.hasOwnProperty.call(t, e);
				};
				function st(t, e) {
					var n = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : function() {}, r = this.merges, i = e.clone(), o = at(t.size(), 2), a = o[0], l = o[1], c = at(e.size(), 2), s = c[0], u = c[1];
					return a > s && (i.eri = e.sri + a - 1), l > u && (i.eci = e.sci + l - 1), !r.intersects(i) || (n(L("error.pasteForMergedCell")), !1);
				}
				function ut(t, e, n) {
					var r = arguments.length > 3 && void 0 !== arguments[3] && arguments[3], i = this.rows, o = this.merges;
					"all" !== n && "format" !== n || (i.deleteCells(e, n), o.deleteWithin(e)), i.copyPaste(t, e, n, r, function(t, e, n) {
						if (n && n.merge) {
							var r = at(n.merge, 2), i = r[0], a = r[1];
							if (i <= 0 && a <= 0) return;
							o.add(new v(t, e, t + i, e + a));
						}
					});
				}
				function ft(t, e) {
					var n = this.clipboard, r = this.rows, i = this.merges;
					r.cutPaste(t, e), i.move(t, e.sri - t.sri, e.sci - t.sci), n.clear();
				}
				function ht(t, e, n) {
					var r = this.styles, i = this.rows.getCellOrNew(t, e), o = {};
					void 0 !== i.style && (o = z.cloneDeep(r[i.style])), o = z.merge(o, { border: n }), i.style = this.addStyle(o);
				}
				var pt = function() {
					function t(e, n) {
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.settings = z.merge(lt, n || {}), this.name = e || "sheet", this.freeze = [0, 0], this.styles = [], this.merges = new A(), this.rows = new N(this.settings.row), this.cols = new W(this.settings.col), this.validations = new rt(), this.hyperlinks = {}, this.comments = {}, this.selector = new g(), this.scroll = new m(), this.history = new k(), this.clipboard = new S(), this.autoFilter = new T(), this.change = function() {}, this.exceptRowSet = /* @__PURE__ */ new Set(), this.sortedRowMap = /* @__PURE__ */ new Map(), this.unsortedRowMap = /* @__PURE__ */ new Map();
					}
					var e = t, n, r;
					return (n = [
						{
							key: "addValidation",
							value: function(t, e, n) {
								var r = this;
								this.changeData(function() {
									r.validations.add(t, e, n);
								});
							}
						},
						{
							key: "removeValidation",
							value: function() {
								var t = this, e = this.selector.range;
								this.changeData(function() {
									t.validations.remove(e);
								});
							}
						},
						{
							key: "getSelectedValidator",
							value: function() {
								var t = this.selector, e = t.ri, n = t.ci, r = this.validations.get(e, n);
								return r ? r.validator : null;
							}
						},
						{
							key: "getSelectedValidation",
							value: function() {
								var t = this.selector, e = t.ri, n = t.ci, r = t.range, i = this.validations.get(e, n), o = { ref: r.toString() };
								return null !== i && (o.mode = i.mode, o.validator = i.validator), o;
							}
						},
						{
							key: "canUndo",
							value: function() {
								return this.history.canUndo();
							}
						},
						{
							key: "canRedo",
							value: function() {
								return this.history.canRedo();
							}
						},
						{
							key: "undo",
							value: function() {
								var t = this;
								this.history.undo(this.getData(), function(e) {
									t.setData(e);
								});
							}
						},
						{
							key: "redo",
							value: function() {
								var t = this;
								this.history.redo(this.getData(), function(e) {
									t.setData(e);
								});
							}
						},
						{
							key: "copy",
							value: function() {
								this.clipboard.copy(this.selector.range);
							}
						},
						{
							key: "copyToSystemClipboard",
							value: function() {
								if (void 0 !== navigator.clipboard) {
									for (var t = "", e = this.rows.getData(), n = this.selector.range.sri; n <= this.selector.range.eri; n += 1) {
										if (ct(e, n)) {
											for (var r = this.selector.range.sci; r <= this.selector.range.eci; r += 1) if (r > this.selector.range.sci && (t += "	"), ct(e[n].cells, r)) {
												var i = String(e[n].cells[r].text);
												-1 === i.indexOf("\n") && -1 === i.indexOf("	") && -1 === i.indexOf("\"") ? t += i : t += "\"".concat(i, "\"");
											}
										} else for (var o = this.selector.range.sci; o <= this.selector.range.eci; o += 1) t += "	";
										t += "\n";
									}
									navigator.clipboard.writeText(t).then(function() {}, function(e) {
										console.log("text copy to the system clipboard error  ", t, e);
									});
								}
							}
						},
						{
							key: "cut",
							value: function() {
								this.clipboard.cut(this.selector.range);
							}
						},
						{
							key: "paste",
							value: function() {
								var t = this, e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : "all", n = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : function() {}, r = this.clipboard, i = this.selector;
								return !r.isClear() && !!st.call(this, r.range, i.range, n) && (this.changeData(function() {
									r.isCopy() ? ut.call(t, r.range, i.range, e) : r.isCut() && ft.call(t, r.range, i.range);
								}), !0);
							}
						},
						{
							key: "pasteFromText",
							value: function(t) {
								var e = t.split("\r\n").map(function(t) {
									return t.replace(/"/g, "").split("	");
								});
								e.length > 0 && (e.length -= 1);
								var n = this.rows, r = this.selector;
								this.changeData(function() {
									n.paste(e, r.range);
								});
							}
						},
						{
							key: "autofill",
							value: function(t, e) {
								var n = this, r = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : function() {}, i = this.selector.range;
								return !!st.call(this, i, t, r) && (this.changeData(function() {
									ut.call(n, i, t, e, !0);
								}), !0);
							}
						},
						{
							key: "clearClipboard",
							value: function() {
								this.clipboard.clear();
							}
						},
						{
							key: "calSelectedRangeByEnd",
							value: function(t, e) {
								var n = this.selector, r = this.rows, i = this.cols, o = this.merges, a = n.range, l = a.sri, c = a.sci, s = a.eri, u = a.eci, f = n.ri, h = n.ci, p = t, d = e;
								return t < 0 && (p = r.len - 1), e < 0 && (d = i.len - 1), p > f ? (l = f, s = p) : (l = p, s = f), d > h ? (c = h, u = d) : (c = d, u = h), n.range = o.union(new v(l, c, s, u)), n.range = o.union(n.range), n.range;
							}
						},
						{
							key: "calSelectedRangeByStart",
							value: function(t, e) {
								var n = this.selector, r = this.rows, i = this.cols, o = this.merges.getFirstIncludes(t, e);
								return null === o && (o = new v(t, e, t, e), -1 === t && (o.sri = 0, o.eri = r.len - 1), -1 === e && (o.sci = 0, o.eci = i.len - 1)), n.range = o, o;
							}
						},
						{
							key: "setSelectedCellAttr",
							value: function(t, e) {
								var n = this;
								this.changeData(function() {
									var r = n.selector, i = n.styles, o = n.rows;
									if ("merge" === t) e ? n.merge() : n.unmerge();
									else if ("border" === t) (function(t) {
										var e = this, n = t.mode, r = t.style, i = t.color, o = this.styles, a = this.selector, l = this.rows, c = a.range, s = c.sri, u = c.sci, f = c.eri, h = c.eci, p = !this.isSignleSelected();
										if (p || "inside" !== n && "horizontal" !== n && "vertical" !== n) if ("outside" !== n || p) {
											if ("none" === n) a.range.each(function(t, n) {
												var r = l.getCell(t, n);
												if (r && void 0 !== r.style) {
													var i = z.cloneDeep(o[r.style]);
													delete i.border, r.style = e.addStyle(i);
												}
											});
											else if ("all" === n || "inside" === n || "outside" === n || "horizontal" === n || "vertical" === n) (function() {
												for (var t = [], o = s; o <= f; o += 1) for (var a = u; a <= h; a += 1) {
													for (var c = [], d = 0; d < t.length; d += 1) {
														var y = at(t[d], 4), v = y[0], b = y[1], g = y[2], m = y[3];
														if (o === v + g + 1 && c.push(d), v <= o && o <= v + g && a === b) {
															a += m + 1;
															break;
														}
													}
													if (c.forEach(function(e) {
														return t.splice(e, 1);
													}), a > h) break;
													var w = l.getCell(o, a), k = 0, O = 0;
													if (w && w.merge) {
														var S = at(w.merge, 2);
														k = S[0], O = S[1], t.push([
															o,
															a,
															k,
															O
														]);
													}
													var x = k > 0 && o + k === f, E = O > 0 && a + O === h, j = {};
													"all" === n ? j = {
														bottom: [r, i],
														top: [r, i],
														left: [r, i],
														right: [r, i]
													} : "inside" === n ? (!E && a < h && (j.right = [r, i]), !x && o < f && (j.bottom = [r, i])) : "horizontal" === n ? !x && o < f && (j.bottom = [r, i]) : "vertical" === n ? !E && a < h && (j.right = [r, i]) : "outside" === n && p && (s === o && (j.top = [r, i]), (x || f === o) && (j.bottom = [r, i]), u === a && (j.left = [r, i]), (E || h === a) && (j.right = [r, i])), Object.keys(j).length > 0 && ht.call(e, o, a, j), a += O;
												}
											})();
											else if ("top" === n || "bottom" === n) for (var d = u; d <= h; d += 1) "top" === n && (ht.call(this, s, d, { top: [r, i] }), d += l.getCellMerge(s, d)[1]), "bottom" === n && (ht.call(this, f, d, { bottom: [r, i] }), d += l.getCellMerge(f, d)[1]);
											else if ("left" === n || "right" === n) for (var y = s; y <= f; y += 1) "left" === n && (ht.call(this, y, u, { left: [r, i] }), y += l.getCellMerge(y, u)[0]), "right" === n && (ht.call(this, y, h, { right: [r, i] }), y += l.getCellMerge(y, h)[0]);
										} else ht.call(this, s, u, {
											top: [r, i],
											bottom: [r, i],
											left: [r, i],
											right: [r, i]
										});
									}).call(n, e);
									else if ("formula" === t) {
										var a = r.ri, l = r.ci, c = r.range;
										if (r.multiple()) {
											var s = at(r.size(), 2), u = s[0], f = s[1], p = c.sri, d = c.sci, y = c.eri, v = c.eci;
											if (u > 1) for (var b = d; b <= v; b += 1) o.getCellOrNew(y + 1, b).text = "=".concat(e, "(").concat(h(b, p), ":").concat(h(b, y), ")");
											else if (f > 1) o.getCellOrNew(a, v + 1).text = "=".concat(e, "(").concat(h(d, a), ":").concat(h(v, a), ")");
										} else o.getCellOrNew(a, l).text = "=".concat(e, "()");
									} else r.range.each(function(r, a) {
										var l = o.getCellOrNew(r, a), c = {};
										if (void 0 !== l.style && (c = z.cloneDeep(i[l.style])), "format" === t) c.format = e, l.style = n.addStyle(c);
										else if ("font-bold" === t || "font-italic" === t || "font-name" === t || "font-size" === t) {
											var s = {};
											s[t.split("-")[1]] = e, c.font = Object.assign(c.font || {}, s), l.style = n.addStyle(c);
										} else "strike" === t || "textwrap" === t || "underline" === t || "align" === t || "valign" === t || "color" === t || "bgcolor" === t ? (c[t] = e, l.style = n.addStyle(c)) : l[t] = e;
									});
								});
							}
						},
						{
							key: "setSelectedCellText",
							value: function(t) {
								var e = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : "input", n = this.autoFilter, r = this.selector, i = this.rows, o = r.ri, a = r.ci, l = o;
								this.unsortedRowMap.has(o) && (l = this.unsortedRowMap.get(o));
								var c = i.getCell(l, a), s = c ? c.text : "";
								if (this.setCellText(l, a, t, e), n.active()) {
									var u = n.getFilter(a);
									if (u) {
										var f = u.value.findIndex(function(t) {
											return t === s;
										});
										f >= 0 && u.value.splice(f, 1, t);
									}
								}
							}
						},
						{
							key: "getSelectedCell",
							value: function() {
								var t = this.selector, e = t.ri, n = t.ci, r = e;
								return this.unsortedRowMap.has(e) && (r = this.unsortedRowMap.get(e)), this.rows.getCell(r, n);
							}
						},
						{
							key: "xyInSelectedRect",
							value: function(t, e) {
								var n = this.getSelectedRect(), r = n.left, i = n.top, o = n.width, a = n.height, l = t - this.cols.indexWidth, c = e - this.rows.height;
								return l > r && l < r + o && c > i && c < i + a;
							}
						},
						{
							key: "getSelectedRect",
							value: function() {
								return this.getRect(this.selector.range);
							}
						},
						{
							key: "getClipboardRect",
							value: function() {
								var t = this.clipboard;
								return t.isClear() ? {
									left: -100,
									top: -100
								} : this.getRect(t.range);
							}
						},
						{
							key: "getRect",
							value: function(t) {
								var e = this.scroll, n = this.rows, r = this.cols, i = this.exceptRowSet, o = t.sri, a = t.sci, l = t.eri, c = t.eci;
								if (o < 0 && a < 0) return {
									left: 0,
									l: 0,
									top: 0,
									t: 0,
									scroll: e
								};
								var s = r.sumWidth(0, a), u = n.sumHeight(0, o, i), f = n.sumHeight(o, l + 1, i), h = r.sumWidth(a, c + 1), p = s - e.x, d = u - e.y, y = this.freezeTotalHeight(), v = this.freezeTotalWidth();
								return v > 0 && v > s && (p = s), y > 0 && y > u && (d = u), {
									l: s,
									t: u,
									left: p,
									top: d,
									height: f,
									width: h,
									scroll: e
								};
							}
						},
						{
							key: "getCellRectByXY",
							value: function(t, e) {
								var n = this.scroll, r = this.merges, i = this.rows, o = this.cols, a = function(t, e) {
									var n = this.rows, r = this.freezeTotalHeight(), i = n.height;
									r + n.height < t && (i -= e);
									for (var o = this.exceptRowSet, a = 0, l = i, c = n.height; a < n.len && !(l > t); a += 1) o.has(a) || (l += c = n.getHeight(a));
									return (l -= c) <= 0 ? {
										ri: -1,
										top: 0,
										height: c
									} : {
										ri: a - 1,
										top: l,
										height: c
									};
								}.call(this, e, n.y), l = a.ri, c = a.top, s = a.height, u = function(t, e) {
									var n = this.cols, r = this.freezeTotalWidth(), i = n.indexWidth;
									r + n.indexWidth < t && (i -= e);
									var o = at(z.rangeReduceIf(0, n.len, i, n.indexWidth, t, function(t) {
										return n.getWidth(t);
									}), 3), a = o[0], l = o[1], c = o[2];
									return l <= 0 ? {
										ci: -1,
										left: 0,
										width: n.indexWidth
									} : {
										ci: a - 1,
										left: l,
										width: c
									};
								}.call(this, t, n.x), f = u.ci, h = u.left, p = u.width;
								if (-1 === f && (p = o.totalWidth()), -1 === l && (s = i.totalHeight()), l >= 0 || f >= 0) {
									var d = r.getFirstIncludes(l, f);
									if (d) {
										l = d.sri, f = d.sci;
										var y = this.cellRect(l, f);
										h = y.left, c = y.top, p = y.width, s = y.height;
									}
								}
								return {
									ri: l,
									ci: f,
									left: h,
									top: c,
									width: p,
									height: s
								};
							}
						},
						{
							key: "isSignleSelected",
							value: function() {
								var t = this.selector.range, e = t.sri, n = t.sci, r = t.eri, i = t.eci, o = this.getCell(e, n);
								if (o && o.merge) {
									var a = at(o.merge, 2), l = a[0], c = a[1];
									if (e + l === r && n + c === i) return !0;
								}
								return !this.selector.multiple();
							}
						},
						{
							key: "canUnmerge",
							value: function() {
								var t = this.selector.range, e = t.sri, n = t.sci, r = t.eri, i = t.eci, o = this.getCell(e, n);
								if (o && o.merge) {
									var a = at(o.merge, 2), l = a[0], c = a[1];
									if (e + l === r && n + c === i) return !0;
								}
								return !1;
							}
						},
						{
							key: "merge",
							value: function() {
								var t = this, e = this.selector, n = this.rows;
								if (!this.isSignleSelected()) {
									var r = at(e.size(), 2), i = r[0], o = r[1];
									if (i > 1 || o > 1) {
										var a = e.range, l = a.sri, c = a.sci;
										this.changeData(function() {
											var r = n.getCellOrNew(l, c);
											r.merge = [i - 1, o - 1], t.merges.add(e.range), t.rows.deleteCells(e.range), t.rows.setCell(l, c, r);
										});
									}
								}
							}
						},
						{
							key: "unmerge",
							value: function() {
								var t = this, e = this.selector;
								if (this.isSignleSelected()) {
									var n = e.range, r = n.sri, i = n.sci;
									this.changeData(function() {
										t.rows.deleteCell(r, i, "merge"), t.merges.deleteWithin(e.range);
									});
								}
							}
						},
						{
							key: "canAutofilter",
							value: function() {
								return !this.autoFilter.active();
							}
						},
						{
							key: "autofilter",
							value: function() {
								var t = this, e = this.autoFilter, n = this.selector;
								this.changeData(function() {
									e.active() ? (e.clear(), t.exceptRowSet = /* @__PURE__ */ new Set(), t.sortedRowMap = /* @__PURE__ */ new Map(), t.unsortedRowMap = /* @__PURE__ */ new Map()) : e.ref = n.range.toString();
								});
							}
						},
						{
							key: "setAutoFilter",
							value: function(t, e, n, r) {
								var i = this.autoFilter;
								i.addFilter(t, n, r), i.setSort(t, e), this.resetAutoFilter();
							}
						},
						{
							key: "resetAutoFilter",
							value: function() {
								var t = this, e = this.autoFilter, n = this.rows;
								if (e.active()) {
									var r = e.sort, i = e.filteredRows(function(t, e) {
										return n.getCell(t, e);
									}), o = i.rset, a = i.fset, l = Array.from(a), c = Array.from(a);
									r && l.sort(function(t, e) {
										return "asc" === r.order ? t - e : "desc" === r.order ? e - t : 0;
									}), this.exceptRowSet = o, this.sortedRowMap = /* @__PURE__ */ new Map(), this.unsortedRowMap = /* @__PURE__ */ new Map(), l.forEach(function(e, n) {
										t.sortedRowMap.set(c[n], e), t.unsortedRowMap.set(e, c[n]);
									});
								}
							}
						},
						{
							key: "deleteCell",
							value: function() {
								var t = this, e = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : "all", n = this.selector;
								this.changeData(function() {
									t.rows.deleteCells(n.range, e), "all" !== e && "format" !== e || t.merges.deleteWithin(n.range);
								});
							}
						},
						{
							key: "insert",
							value: function(t) {
								var e = this, n = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : 1;
								this.changeData(function() {
									var r = e.selector.range, i = r.sri, o = r.sci, a = e.rows, l = e.merges, c = e.cols, s = i;
									"row" === t ? a.insert(i, n) : "column" === t && (a.insertColumn(o, n), s = o, c.len += 1), l.shift(t, s, n, function(t, e, n, r) {
										var i = a.getCell(t, e);
										i.merge[0] += n, i.merge[1] += r;
									});
								});
							}
						},
						{
							key: "delete",
							value: function(t) {
								var e = this;
								this.changeData(function() {
									var n = e.rows, r = e.merges, i = e.selector, o = e.cols, a = i.range, l = i.range, c = l.sri, s = l.sci, u = l.eri, f = l.eci, h = at(i.range.size(), 2), p = h[0], d = h[1], y = c, v = p;
									"row" === t ? n.delete(c, u) : "column" === t && (n.deleteColumn(s, f), y = a.sci, v = d, o.len -= 1), r.shift(t, y, -v, function(t, e, r, i) {
										var o = n.getCell(t, e);
										o.merge[0] += r, o.merge[1] += i, 0 === o.merge[0] && 0 === o.merge[1] && delete o.merge;
									});
								});
							}
						},
						{
							key: "scrollx",
							value: function(t, e) {
								var n = this.scroll, r = this.freeze, i = this.cols, o = at(r, 2)[1], a = at(z.rangeReduceIf(o, i.len, 0, 0, t, function(t) {
									return i.getWidth(t);
								}), 3), l = a[0], c = a[1], s = a[2], u = c;
								t > 0 && (u += s), n.x !== u && (n.ci = t > 0 ? l : 0, n.x = u, e());
							}
						},
						{
							key: "scrolly",
							value: function(t, e) {
								var n = this.scroll, r = this.freeze, i = this.rows, o = at(r, 1)[0], a = at(z.rangeReduceIf(o, i.len, 0, 0, t, function(t) {
									return i.getHeight(t);
								}), 3), l = a[0], c = a[1], s = a[2], u = c;
								t > 0 && (u += s), n.y !== u && (n.ri = t > 0 ? l : 0, n.y = u, e());
							}
						},
						{
							key: "cellRect",
							value: function(t, e) {
								var n = this.rows, r = this.cols, i = r.sumWidth(0, e), o = n.sumHeight(0, t), a = n.getCell(t, e), l = r.getWidth(e), c = n.getHeight(t);
								if (null !== a && a.merge) {
									var s = at(a.merge, 2), u = s[0], f = s[1];
									if (u > 0) for (var h = 1; h <= u; h += 1) c += n.getHeight(t + h);
									if (f > 0) for (var p = 1; p <= f; p += 1) l += r.getWidth(e + p);
								}
								return {
									left: i,
									top: o,
									width: l,
									height: c,
									cell: a
								};
							}
						},
						{
							key: "getCell",
							value: function(t, e) {
								return this.rows.getCell(t, e);
							}
						},
						{
							key: "getCellTextOrDefault",
							value: function(t, e) {
								var n = this.getCell(t, e);
								return n && n.text ? n.text : "";
							}
						},
						{
							key: "getCellStyle",
							value: function(t, e) {
								var n = this.getCell(t, e);
								return n && void 0 !== n.style ? this.styles[n.style] : null;
							}
						},
						{
							key: "getCellStyleOrDefault",
							value: function(t, e) {
								var n = this.styles, r = this.rows.getCell(t, e), i = r && void 0 !== r.style ? n[r.style] : {};
								return z.merge(this.defaultStyle(), i);
							}
						},
						{
							key: "getSelectedCellStyle",
							value: function() {
								var t = this.selector, e = t.ri, n = t.ci;
								return this.getCellStyleOrDefault(e, n);
							}
						},
						{
							key: "setCellText",
							value: function(t, e, n, r) {
								var i = this.rows, o = this.history, a = this.validations;
								"finished" === r ? (i.setCellText(t, e, ""), o.add(this.getData()), i.setCellText(t, e, n)) : (i.setCellText(t, e, n), this.change(this.getData())), a.validate(t, e, n);
							}
						},
						{
							key: "freezeIsActive",
							value: function() {
								var t = at(this.freeze, 2), e = t[0], n = t[1];
								return e > 0 || n > 0;
							}
						},
						{
							key: "setFreeze",
							value: function(t, e) {
								var n = this;
								this.changeData(function() {
									n.freeze = [t, e];
								});
							}
						},
						{
							key: "freezeTotalWidth",
							value: function() {
								return this.cols.sumWidth(0, this.freeze[1]);
							}
						},
						{
							key: "freezeTotalHeight",
							value: function() {
								return this.rows.sumHeight(0, this.freeze[0]);
							}
						},
						{
							key: "setRowHeight",
							value: function(t, e) {
								var n = this;
								this.changeData(function() {
									n.rows.setHeight(t, e);
								});
							}
						},
						{
							key: "setColWidth",
							value: function(t, e) {
								var n = this;
								this.changeData(function() {
									n.cols.setWidth(t, e);
								});
							}
						},
						{
							key: "viewHeight",
							value: function() {
								var t = this.settings, e = t.view, n = t.showToolbar, r = t.showBottomBar, i = e.height();
								return r && (i -= 41), n && (i -= 41), i;
							}
						},
						{
							key: "viewWidth",
							value: function() {
								return this.settings.view.width();
							}
						},
						{
							key: "freezeViewRange",
							value: function() {
								var t = at(this.freeze, 2), e = t[0], n = t[1];
								return new v(0, 0, e - 1, n - 1, this.freezeTotalWidth(), this.freezeTotalHeight());
							}
						},
						{
							key: "contentRange",
							value: function() {
								var t = this.rows, e = this.cols, n = at(t.maxCell(), 2), r = n[0], i = n[1], o = t.sumHeight(0, r + 1);
								return new v(0, 0, r, i, e.sumWidth(0, i + 1), o);
							}
						},
						{
							key: "exceptRowTotalHeight",
							value: function(t, e) {
								var n = this.exceptRowSet, r = this.rows, i = Array.from(n), o = 0;
								return i.forEach(function(n) {
									if (n < t || n > e) {
										var i = r.getHeight(n);
										o += i;
									}
								}), o;
							}
						},
						{
							key: "viewRange",
							value: function() {
								var t = this.scroll, e = this.rows, n = this.cols, r = this.freeze, i = this.exceptRowSet, o = t.ri, a = t.ci;
								o <= 0 && (o = at(r, 1)[0]);
								a <= 0 && (a = at(r, 2)[1]);
								for (var l = 0, c = 0, s = [e.len, n.len], u = s[0], f = s[1], h = o; h < e.len && (i.has(h) || (c += e.getHeight(h), u = h), !(c > this.viewHeight())); h += 1);
								for (var p = a; p < n.len && (f = p, !((l += n.getWidth(p)) > this.viewWidth())); p += 1);
								return new v(o, a, u, f, l, c);
							}
						},
						{
							key: "eachMergesInView",
							value: function(t, e) {
								this.merges.filterIntersects(t).forEach(function(t) {
									return e(t);
								});
							}
						},
						{
							key: "hideRowsOrCols",
							value: function() {
								var t = this.rows, e = this.cols, n = this.selector, r = at(n.size(), 2), i = r[0], o = r[1], a = n.range, l = a.sri, c = a.sci, s = a.eri, u = a.eci;
								if (i === t.len) for (var f = c; f <= u; f += 1) e.setHide(f, !0);
								else if (o === e.len) for (var h = l; h <= s; h += 1) t.setHide(h, !0);
							}
						},
						{
							key: "unhideRowsOrCols",
							value: function(t, e) {
								this["".concat(t, "s")].unhide(e);
							}
						},
						{
							key: "rowEach",
							value: function(t, e, n) {
								for (var r = 0, i = this.rows, o = this.exceptRowSet, a = it(o), l = 0, c = 0; c < a.length; c += 1) a[c] < t && (l += 1);
								for (var s = t + l; s <= e + l; s += 1) if (o.has(s)) l += 1;
								else {
									var u = i.getHeight(s);
									if (u > 0 && (n(s, r, u), (r += u) > this.viewHeight())) break;
								}
							}
						},
						{
							key: "colEach",
							value: function(t, e, n) {
								for (var r = 0, i = this.cols, o = t; o <= e; o += 1) {
									var a = i.getWidth(o);
									if (a > 0 && (n(o, r, a), (r += a) > this.viewWidth())) break;
								}
							}
						},
						{
							key: "defaultStyle",
							value: function() {
								return this.settings.style;
							}
						},
						{
							key: "addStyle",
							value: function(t) {
								for (var e = this.styles, n = 0; n < e.length; n += 1) {
									var r = e[n];
									if (z.equals(r, t)) return n;
								}
								return e.push(t), e.length - 1;
							}
						},
						{
							key: "changeData",
							value: function(t) {
								this.history.add(this.getData()), t(), this.change(this.getData());
							}
						},
						{
							key: "setData",
							value: function(t) {
								var e = this;
								return Object.keys(t).forEach(function(n) {
									if ("merges" === n || "rows" === n || "cols" === n || "validations" === n) e[n].setData(t[n]);
									else if ("freeze" === n) {
										var r = at(f(t[n]), 2), i = r[0];
										e.freeze = [r[1], i];
									} else "autofilter" === n ? e.autoFilter.setData(t[n]) : void 0 !== t[n] && (e[n] = t[n]);
								}), this;
							}
						},
						{
							key: "getData",
							value: function() {
								var t = this.name, e = this.freeze, n = this.styles, r = this.merges, i = this.rows, o = this.cols, a = this.validations, l = this.autoFilter;
								return {
									name: t,
									freeze: h(e[1], e[0]),
									styles: n,
									merges: r.getData(),
									rows: i.getData(),
									cols: o.getData(),
									validations: a.getData(),
									autofilter: l.getData()
								};
							}
						}
					]) && ot(e.prototype, n), r && ot(e, r), t;
				}();
				function dt(t) {
					return function(t) {
						if (Array.isArray(t)) {
							for (var e = 0, n = new Array(t.length); e < t.length; e++) n[e] = t[e];
							return n;
						}
					}(t) || function(t) {
						if (Symbol.iterator in Object(t) || "[object Arguments]" === Object.prototype.toString.call(t)) return Array.from(t);
					}(t) || function() {
						throw new TypeError("Invalid attempt to spread non-iterable instance");
					}();
				}
				function yt(t, e, n) {
					t.addEventListener(e, n);
				}
				function vt(t, e, n) {
					t.removeEventListener(e, n);
				}
				function bt(t) {
					t.xclickoutside && (vt(window.document.body, "click", t.xclickoutside), delete t.xclickoutside);
				}
				function gt(t, e) {
					t.xclickoutside = function(n) {
						2 === n.detail || t.contains(n.target) || (e ? e(t) : (t.hide(), bt(t)));
					}, yt(window.document.body, "click", t.xclickoutside);
				}
				function mt(t, e, n) {
					yt(t, "mousemove", e), t.xEvtUp = function(r) {
						vt(t, "mousemove", e), vt(t, "mouseup", t.xEvtUp), n(r);
					}, yt(t, "mouseup", t.xEvtUp);
				}
				function wt(t, e, n, r) {
					Math.abs(t) > Math.abs(e) ? r(t > 0 ? "right" : "left", t, n) : r(e > 0 ? "down" : "up", e, n);
				}
				var kt = "x-spreadsheet";
				window.devicePixelRatio;
				function Ot(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				var St = function() {
					function t() {
						var e = this, n = arguments.length > 0 && void 0 !== arguments[0] && arguments[0], r = arguments.length > 1 ? arguments[1] : void 0;
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.moving = !1, this.vertical = n, this.el = a("div", "".concat(kt, "-resizer ").concat(n ? "vertical" : "horizontal")).children(this.unhideHoverEl = a("div", "".concat(kt, "-resizer-hover")).on("dblclick.stop", function(t) {
							return e.mousedblclickHandler(t);
						}).css("position", "absolute").hide(), this.hoverEl = a("div", "".concat(kt, "-resizer-hover")).on("mousedown.stop", function(t) {
							return e.mousedownHandler(t);
						}), this.lineEl = a("div", "".concat(kt, "-resizer-line")).hide()).hide(), this.cRect = null, this.finishedFn = null, this.minDistance = r, this.unhideFn = function() {};
					}
					var e = t, n, r;
					return (n = [
						{
							key: "showUnhide",
							value: function(t) {
								this.unhideIndex = t, this.unhideHoverEl.show();
							}
						},
						{
							key: "hideUnhide",
							value: function() {
								this.unhideHoverEl.hide();
							}
						},
						{
							key: "show",
							value: function(t, e) {
								var n = this.moving, r = this.vertical, i = this.hoverEl, o = this.lineEl, a = this.el, l = this.unhideHoverEl;
								if (!n) {
									this.cRect = t;
									var c = t.left, s = t.top, u = t.width, f = t.height;
									a.offset({
										left: r ? c + u - 5 : c,
										top: r ? s : s + f - 5
									}).show(), i.offset({
										width: r ? 5 : u,
										height: r ? f : 5
									}), o.offset({
										width: r ? 0 : e.width,
										height: r ? e.height : 0
									}), l.offset({
										left: r ? 5 - u : c,
										top: r ? s : 5 - f,
										width: r ? 5 : u,
										height: r ? f : 5
									});
								}
							}
						},
						{
							key: "hide",
							value: function() {
								this.el.offset({
									left: 0,
									top: 0
								}).hide(), this.hideUnhide();
							}
						},
						{
							key: "mousedblclickHandler",
							value: function() {
								this.unhideIndex && this.unhideFn(this.unhideIndex);
							}
						},
						{
							key: "mousedownHandler",
							value: function(t) {
								var e = this, n = t, r = this.el, i = this.lineEl, o = this.cRect, a = this.vertical, l = this.minDistance, c = a ? o.width : o.height;
								i.show(), mt(window, function(t) {
									e.moving = !0, null !== n && 1 === t.buttons && (a ? (c += t.movementX) > l && r.css("left", "".concat(o.left + c, "px")) : (c += t.movementY) > l && r.css("top", "".concat(o.top + c, "px")), n = t);
								}, function() {
									n = null, i.hide(), e.moving = !1, e.hide(), e.finishedFn && (c < l && (c = l), e.finishedFn(o, c));
								});
							}
						}
					]) && Ot(e.prototype, n), r && Ot(e, r), t;
				}();
				function xt(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				var Et = function() {
					function t(e) {
						var n = this;
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.vertical = e, this.moveFn = null, this.el = a("div", "".concat(kt, "-scrollbar ").concat(e ? "vertical" : "horizontal")).child(this.contentEl = a("div", "")).on("mousemove.stop", function() {}).on("scroll.stop", function(t) {
							var e = t.target, r = e.scrollTop, i = e.scrollLeft;
							n.moveFn && n.moveFn(n.vertical ? r : i, t);
						});
					}
					var e = t, n, r;
					return (n = [
						{
							key: "move",
							value: function(t) {
								return this.el.scroll(t), this;
							}
						},
						{
							key: "scroll",
							value: function() {
								return this.el.scroll();
							}
						},
						{
							key: "set",
							value: function(t, e) {
								var n = t - 1;
								if (e > n) {
									var r = this.vertical ? "height" : "width";
									this.el.css(r, "".concat(n - 15, "px")).show(), this.contentEl.css(this.vertical ? "width" : "height", "1px").css(r, "".concat(e, "px"));
								} else this.el.hide();
								return this;
							}
						}
					]) && xt(e.prototype, n), r && xt(e, r), t;
				}();
				function jt(t, e) {
					if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
				}
				function _t(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function Ct(t, e, n) {
					return e && _t(t.prototype, e), n && _t(t, n), t;
				}
				var Tt = 10, Pt = function() {
					function t() {
						var e = this, n = arguments.length > 0 && void 0 !== arguments[0] && arguments[0];
						jt(this, t), this.useHideInput = n, this.inputChange = function() {}, this.cornerEl = a("div", "".concat(kt, "-selector-corner")), this.areaEl = a("div", "".concat(kt, "-selector-area")).child(this.cornerEl).hide(), this.clipboardEl = a("div", "".concat(kt, "-selector-clipboard")).hide(), this.autofillEl = a("div", "".concat(kt, "-selector-autofill")).hide(), this.el = a("div", "".concat(kt, "-selector")).css("z-index", "".concat(Tt)).children(this.areaEl, this.clipboardEl, this.autofillEl).hide(), n && (this.hideInput = a("input", "").on("compositionend", function(t) {
							e.inputChange(t.target.value);
						}), this.el.child(this.hideInputDiv = a("div", "hide-input").child(this.hideInput)), this.el.child(this.hideInputDiv = a("div", "hide-input").child(this.hideInput))), Tt += 1;
					}
					return Ct(t, [
						{
							key: "setOffset",
							value: function(t) {
								return this.el.offset(t).show(), this;
							}
						},
						{
							key: "hide",
							value: function() {
								return this.el.hide(), this;
							}
						},
						{
							key: "setAreaOffset",
							value: function(t) {
								var e = t.left, n = t.top, r = {
									width: t.width - 3 + .8,
									height: t.height - 3 + .8,
									left: e - .8,
									top: n - .8
								};
								this.areaEl.offset(r).show(), this.useHideInput && (this.hideInputDiv.offset(r), this.hideInput.val("").focus());
							}
						},
						{
							key: "setClipboardOffset",
							value: function(t) {
								var e = t.left, n = t.top, r = t.width, i = t.height;
								this.clipboardEl.offset({
									left: e,
									top: n,
									width: r - 5,
									height: i - 5
								});
							}
						},
						{
							key: "showAutofill",
							value: function(t) {
								var e = t.left, n = t.top, r = t.width, i = t.height;
								this.autofillEl.offset({
									width: r - 3,
									height: i - 3,
									left: e,
									top: n
								}).show();
							}
						},
						{
							key: "hideAutofill",
							value: function() {
								this.autofillEl.hide();
							}
						},
						{
							key: "showClipboard",
							value: function() {
								this.clipboardEl.show();
							}
						},
						{
							key: "hideClipboard",
							value: function() {
								this.clipboardEl.hide();
							}
						}
					]), t;
				}();
				function At(t) {
					var e = this.data, n = t.left, r = t.top, i = t.width, o = t.height, a = t.scroll, l = t.l, c = t.t, s = e.freezeTotalWidth(), u = e.freezeTotalHeight(), f = n - s;
					s > l && (f -= a.x);
					var h = r - u;
					return u > c && (h -= a.y), {
						left: f,
						top: h,
						width: i,
						height: o
					};
				}
				function Rt(t) {
					var e = this.data, n = t.left, r = t.width, i = t.height, o = t.l, a = t.t, l = t.scroll, c = e.freezeTotalWidth(), s = n - c;
					return c > o && (s -= l.x), {
						left: s,
						top: a,
						width: r,
						height: i
					};
				}
				function It(t) {
					var e = this.data, n = t.top, r = t.width, i = t.height, o = t.l, a = t.t, l = t.scroll, c = e.freezeTotalHeight(), s = n - c;
					return c > a && (s -= l.y), {
						left: o,
						top: s,
						width: r,
						height: i
					};
				}
				function Dt(t) {
					this.br.setAreaOffset(At.call(this, t));
				}
				function zt(t) {
					this.t.setAreaOffset(Rt.call(this, t));
				}
				function Ht(t) {
					this.l.setAreaOffset(It.call(this, t));
				}
				function Mt(t) {
					this.l.setClipboardOffset(It.call(this, t));
				}
				function Nt(t) {
					this.br.setClipboardOffset(At.call(this, t));
				}
				function Ft(t) {
					this.t.setClipboardOffset(Rt.call(this, t));
				}
				function Wt(t) {
					Dt.call(this, t), function(t) {
						this.tl.setAreaOffset(t);
					}.call(this, t), zt.call(this, t), Ht.call(this, t);
				}
				function Vt(t) {
					Nt.call(this, t), function(t) {
						this.tl.setClipboardOffset(t);
					}.call(this, t), Ft.call(this, t), Mt.call(this, t);
				}
				var qt = function() {
					function t(e) {
						var n = this;
						jt(this, t), this.inputChange = function() {}, this.data = e, this.br = new Pt(!0), this.t = new Pt(), this.l = new Pt(), this.tl = new Pt(), this.br.inputChange = function(t) {
							n.inputChange(t);
						}, this.br.el.show(), this.offset = null, this.areaOffset = null, this.indexes = null, this.range = null, this.arange = null, this.el = a("div", "".concat(kt, "-selectors")).children(this.tl.el, this.t.el, this.l.el, this.br.el).hide(), this.lastri = -1, this.lastci = -1, Tt += 1;
					}
					return Ct(t, [
						{
							key: "resetData",
							value: function(t) {
								this.data = t, this.range = t.selector.range, this.resetAreaOffset();
							}
						},
						{
							key: "hide",
							value: function() {
								this.el.hide();
							}
						},
						{
							key: "resetOffset",
							value: function() {
								var t = this.data, e = this.tl, n = this.t, r = this.l, i = this.br, o = t.freezeTotalHeight(), a = t.freezeTotalWidth();
								o > 0 || a > 0 ? (e.setOffset({
									width: a,
									height: o
								}), n.setOffset({
									left: a,
									height: o
								}), r.setOffset({
									top: o,
									width: a
								}), i.setOffset({
									left: a,
									top: o
								})) : (e.hide(), n.hide(), r.hide(), i.setOffset({
									left: 0,
									top: 0
								}));
							}
						},
						{
							key: "resetAreaOffset",
							value: function() {
								var t = this.data.getSelectedRect(), e = this.data.getClipboardRect();
								Wt.call(this, t), Vt.call(this, e), this.resetOffset();
							}
						},
						{
							key: "resetBRTAreaOffset",
							value: function() {
								var t = this.data.getSelectedRect(), e = this.data.getClipboardRect();
								Dt.call(this, t), zt.call(this, t), Nt.call(this, e), Ft.call(this, e), this.resetOffset();
							}
						},
						{
							key: "resetBRLAreaOffset",
							value: function() {
								var t = this.data.getSelectedRect(), e = this.data.getClipboardRect();
								Dt.call(this, t), Ht.call(this, t), Nt.call(this, e), Mt.call(this, e), this.resetOffset();
							}
						},
						{
							key: "set",
							value: function(t, e) {
								var n = !(arguments.length > 2 && void 0 !== arguments[2]) || arguments[2], r = this.data, i = r.calSelectedRangeByStart(t, e), o = i.sri, a = i.sci;
								if (n) {
									var l = t, c = e;
									t < 0 && (l = 0), e < 0 && (c = 0), r.selector.setIndexes(l, c), this.indexes = [l, c];
								}
								this.moveIndexes = [o, a], this.range = i, this.resetAreaOffset(), this.el.show();
							}
						},
						{
							key: "setEnd",
							value: function(t, e) {
								var n = !(arguments.length > 2 && void 0 !== arguments[2]) || arguments[2], r = this.data, i = this.lastri, o = this.lastci;
								if (n) {
									if (t === i && e === o) return;
									this.lastri = t, this.lastci = e;
								}
								this.range = r.calSelectedRangeByEnd(t, e), Wt.call(this, this.data.getSelectedRect());
							}
						},
						{
							key: "reset",
							value: function() {
								var t = this.data.selector.range, e = t.eri, n = t.eci;
								this.setEnd(e, n);
							}
						},
						{
							key: "showAutofill",
							value: function(t, e) {
								if (-1 !== t || -1 !== e) {
									var n = this.range, r = n.sri, i = n.sci, o = n.eri, a = n.eci, l = t, c = e, s = r - t, u = o - t, f = a - e;
									if (i - e > 0) this.arange = new v(r, c, o, i - 1);
									else if (s > 0) this.arange = new v(l, i, r - 1, a);
									else if (f < 0) this.arange = new v(r, a + 1, o, c);
									else {
										if (!(u < 0)) return void (this.arange = null);
										this.arange = new v(o + 1, i, l, a);
									}
									if (null !== this.arange) {
										var h = this.data.getRect(this.arange);
										h.width += 2, h.height += 2;
										var p = this.br, d = this.l, y = this.t, b = this.tl;
										p.showAutofill(At.call(this, h)), d.showAutofill(It.call(this, h)), y.showAutofill(Rt.call(this, h)), b.showAutofill(h);
									}
								}
							}
						},
						{
							key: "hideAutofill",
							value: function() {
								var t = this;
								[
									"br",
									"l",
									"t",
									"tl"
								].forEach(function(e) {
									t[e].hideAutofill();
								});
							}
						},
						{
							key: "showClipboard",
							value: function() {
								var t = this, e = this.data.getClipboardRect();
								Vt.call(this, e), [
									"br",
									"l",
									"t",
									"tl"
								].forEach(function(e) {
									t[e].showClipboard();
								});
							}
						},
						{
							key: "hideClipboard",
							value: function() {
								var t = this;
								[
									"br",
									"l",
									"t",
									"tl"
								].forEach(function(e) {
									t[e].hideClipboard();
								});
							}
						}
					]), t;
				}();
				function Bt(t) {
					return function(t) {
						if (Array.isArray(t)) {
							for (var e = 0, n = new Array(t.length); e < t.length; e++) n[e] = t[e];
							return n;
						}
					}(t) || function(t) {
						if (Symbol.iterator in Object(t) || "[object Arguments]" === Object.prototype.toString.call(t)) return Array.from(t);
					}(t) || function() {
						throw new TypeError("Invalid attempt to spread non-iterable instance");
					}();
				}
				function Lt(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function Ut(t) {
					t.preventDefault();
					var e = this.filterItems;
					e.length <= 0 || (t.stopPropagation(), this.itemIndex < 0 && (this.itemIndex = 0), e[this.itemIndex].el.click(), this.hide());
				}
				var Yt = function() {
					function t(e, n) {
						var r = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : "200px";
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.filterItems = [], this.items = e, this.el = a("div", "".concat(kt, "-suggest")).css("width", r).hide(), this.itemClick = n, this.itemIndex = -1;
					}
					var e = t, n, r;
					return (n = [
						{
							key: "setOffset",
							value: function(t) {
								this.el.cssRemoveKeys("top", "bottom").offset(t);
							}
						},
						{
							key: "hide",
							value: function() {
								var t = this.el;
								this.filterItems = [], this.itemIndex = -1, t.hide(), bt(this.el.parent());
							}
						},
						{
							key: "setItems",
							value: function(t) {
								this.items = t;
							}
						},
						{
							key: "search",
							value: function(t) {
								var e, n = this, r = this.items;
								if (/^\s*$/.test(t) || (r = r.filter(function(e) {
									return (e.key || e).startsWith(t.toUpperCase());
								})), r = r.map(function(t) {
									var e = t.title;
									e ? "function" == typeof e && (e = e()) : e = t;
									var r = a("div", "".concat(kt, "-item")).child(e).on("click.stop", function() {
										n.itemClick(t), n.hide();
									});
									return t.label && r.child(a("div", "label").html(t.label)), r;
								}), this.filterItems = r, !(r.length <= 0)) {
									var i = this.el;
									(e = i.html("")).children.apply(e, Bt(r)).show(), gt(i.parent(), function() {
										n.hide();
									});
								}
							}
						},
						{
							key: "bindInputEvents",
							value: function(t) {
								var e = this;
								t.on("keydown", function(t) {
									return function(t) {
										var e = t.keyCode;
										switch (t.ctrlKey && t.stopPropagation(), e) {
											case 37:
												t.stopPropagation();
												break;
											case 38:
												(function(t) {
													t.preventDefault(), t.stopPropagation();
													var e = this.filterItems;
													e.length <= 0 || (this.itemIndex >= 0 && e[this.itemIndex].toggle(), this.itemIndex -= 1, this.itemIndex < 0 && (this.itemIndex = e.length - 1), e[this.itemIndex].toggle());
												}).call(this, t);
												break;
											case 39:
												t.stopPropagation();
												break;
											case 40:
												(function(t) {
													t.stopPropagation();
													var e = this.filterItems;
													e.length <= 0 || (this.itemIndex >= 0 && e[this.itemIndex].toggle(), this.itemIndex += 1, this.itemIndex > e.length - 1 && (this.itemIndex = 0), e[this.itemIndex].toggle());
												}).call(this, t);
												break;
											case 13:
											case 9:
												Ut.call(this, t);
												break;
											default: t.stopPropagation();
										}
									}.call(e, t);
								});
							}
						}
					]) && Lt(e.prototype, n), r && Lt(e, r), t;
				}();
				function $t(t) {
					return ($t = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function Xt(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function Zt(t, e) {
					return !e || "object" !== $t(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function Kt(t) {
					return (Kt = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function Jt(t, e) {
					return (Jt = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var Gt = function(t) {
					function e(t) {
						var n;
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), (n = Zt(this, Kt(e).call(this, "div", "".concat(kt, "-icon")))).iconNameEl = a("div", "".concat(kt, "-icon-img ").concat(t)), n.child(n.iconNameEl), n;
					}
					var n, r, i;
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && Jt(t, e);
					}(e, o), n = e, (r = [{
						key: "setName",
						value: function(t) {
							this.iconNameEl.className("".concat(kt, "-icon-img ").concat(t));
						}
					}]) && Xt(n.prototype, r), i && Xt(n, i), e;
				}();
				function Qt(t) {
					return function(t) {
						if (Array.isArray(t)) {
							for (var e = 0, n = new Array(t.length); e < t.length; e++) n[e] = t[e];
							return n;
						}
					}(t) || function(t) {
						if (Symbol.iterator in Object(t) || "[object Arguments]" === Object.prototype.toString.call(t)) return Array.from(t);
					}(t) || function() {
						throw new TypeError("Invalid attempt to spread non-iterable instance");
					}();
				}
				function te(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function ee(t, e) {
					t.setMonth(t.getMonth() + e);
				}
				function ne(t, e) {
					var n = new Date(t);
					return n.setDate(e - t.getDay() + 1), n;
				}
				var re = function() {
					function t(e) {
						var n, r = this;
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.value = e, this.cvalue = new Date(e), this.headerLeftEl = a("div", "calendar-header-left"), this.bodyEl = a("tbody", ""), this.buildAll(), this.el = a("div", "x-spreadsheet-calendar").children(a("div", "calendar-header").children(this.headerLeftEl, a("div", "calendar-header-right").children(a("a", "calendar-prev").on("click.stop", function() {
							return r.prev();
						}).child(new Gt("chevron-left")), a("a", "calendar-next").on("click.stop", function() {
							return r.next();
						}).child(new Gt("chevron-right")))), a("table", "calendar-body").children(a("thead", "").child((n = a("tr", "")).children.apply(n, Qt(L("calendar.weeks").map(function(t) {
							return a("th", "cell").child(t);
						})))), this.bodyEl)), this.selectChange = function() {};
					}
					var e = t, n, r;
					return (n = [
						{
							key: "setValue",
							value: function(t) {
								this.value = t, this.cvalue = new Date(t), this.buildAll();
							}
						},
						{
							key: "prev",
							value: function() {
								ee(this.value, -1), this.buildAll();
							}
						},
						{
							key: "next",
							value: function() {
								ee(this.value, 1), this.buildAll();
							}
						},
						{
							key: "buildAll",
							value: function() {
								this.buildHeaderLeft(), this.buildBody();
							}
						},
						{
							key: "buildHeaderLeft",
							value: function() {
								var t = this.value;
								this.headerLeftEl.html("".concat(L("calendar.months")[t.getMonth()], " ").concat(t.getFullYear()));
							}
						},
						{
							key: "buildBody",
							value: function() {
								var t, e = this, n = this.value, r = this.cvalue, i = this.bodyEl, o = function(t, e, n) {
									for (var r = new Date(t, e, 1, 23, 59, 59), i = [
										[],
										[],
										[],
										[],
										[],
										[]
									], o = 0; o < 6; o += 1) for (var a = 0; a < 7; a += 1) {
										var l = ne(r, 7 * o + a), c = l.getMonth() !== e, s = l.getMonth() === n.getMonth() && l.getDate() === n.getDate();
										i[o][a] = {
											d: l,
											disabled: c,
											active: s
										};
									}
									return i;
								}(n.getFullYear(), n.getMonth(), r).map(function(t) {
									var n, r = t.map(function(t) {
										var n = "cell";
										return t.disabled && (n += " disabled"), t.active && (n += " active"), a("td", "").child(a("div", n).on("click.stop", function() {
											e.selectChange(t.d);
										}).child(t.d.getDate().toString()));
									});
									return (n = a("tr", "")).children.apply(n, Qt(r));
								});
								(t = i.html("")).children.apply(t, Qt(o));
							}
						}
					]) && te(e.prototype, n), r && te(e, r), t;
				}();
				function ie(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				var oe = function() {
					function t() {
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.calendar = new re(/* @__PURE__ */ new Date()), this.el = a("div", "".concat(kt, "-datepicker")).child(this.calendar.el).hide();
					}
					var e = t, n, r;
					return (n = [
						{
							key: "setValue",
							value: function(t) {
								var e = this.calendar;
								return "string" == typeof t ? /^\d{4}-\d{1,2}-\d{1,2}$/.test(t) && e.setValue(new Date(t.replace(/* @__PURE__ */ new RegExp("-", "g"), "/"))) : t instanceof Date && e.setValue(t), this;
							}
						},
						{
							key: "change",
							value: function(t) {
								var e = this;
								this.calendar.selectChange = function(n) {
									t(n), e.hide();
								};
							}
						},
						{
							key: "show",
							value: function() {
								this.el.show();
							}
						},
						{
							key: "hide",
							value: function() {
								this.el.hide();
							}
						}
					]) && ie(e.prototype, n), r && ie(e, r), t;
				}();
				function ae(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function le(t) {
					return function(t) {
						if (Array.isArray(t)) {
							for (var e = 0, n = new Array(t.length); e < t.length; e++) n[e] = t[e];
							return n;
						}
					}(t) || function(t) {
						if (Symbol.iterator in Object(t) || "[object Arguments]" === Object.prototype.toString.call(t)) return Array.from(t);
					}(t) || function() {
						throw new TypeError("Invalid attempt to spread non-iterable instance");
					}();
				}
				function ce() {
					var t = this.inputText;
					if (!/^\s*$/.test(t)) {
						var e = this.textlineEl, n = this.textEl, r = this.areaOffset, i = t.split("\n"), o = Math.max.apply(Math, le(i.map(function(t) {
							return t.length;
						}))), a = e.offset().width / t.length, l = (o + 1) * a + 5, c = this.viewFn().width - r.left - a, s = i.length;
						if (l > r.width) {
							var u = l;
							l > c && (u = c, s += parseInt(l / c, 10), s += l % c > 0 ? 1 : 0), n.css("width", "".concat(u, "px"));
						}
						(s *= this.rowHeight) > r.height && n.css("height", "".concat(s, "px"));
					}
				}
				function se(t) {
					var e = t.keyCode, n = t.altKey;
					13 !== e && 9 !== e && t.stopPropagation(), 13 === e && n && (function(t, e) {
						var n = t.target, r = n.value, i = n.selectionEnd, o = "".concat(r.slice(0, i)).concat(e).concat(r.slice(i));
						n.value = o, n.setSelectionRange(i + 1, i + 1), this.inputText = o, this.textlineEl.html(o), ce.call(this);
					}.call(this, t, "\n"), t.stopPropagation()), 13 !== e || n || t.preventDefault();
				}
				function ue(t, e) {
					var n = this.textEl, r = this.textlineEl;
					n.el.blur(), n.val(t), r.html(t), function(t) {
						var e = this.textEl.el;
						setTimeout(function() {
							e.focus(), e.setSelectionRange(t, t);
						}, 0);
					}.call(this, e);
				}
				var fe = function() {
					function t(e, n, r) {
						var i = this;
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.viewFn = n, this.rowHeight = r, this.formulas = e, this.suggest = new Yt(e, function(t) {
							(function(t) {
								var e = this.inputText, n = this.validator, r = 0;
								if (n && "list" === n.type) this.inputText = t, r = this.inputText.length;
								else {
									var i = e.lastIndexOf("="), o = e.substring(0, i + 1), a = e.substring(i + 1);
									a = -1 !== a.indexOf(")") ? a.substring(a.indexOf(")")) : "", this.inputText = "".concat(o + t.key, "("), r = this.inputText.length, this.inputText += ")".concat(a);
								}
								ue.call(this, this.inputText, r);
							}).call(i, t);
						}), this.datepicker = new oe(), this.datepicker.change(function(t) {
							i.setText(function(t) {
								var e = t.getMonth() + 1, n = t.getDate();
								return e < 10 && (e = "0".concat(e)), n < 10 && (n = "0".concat(n)), "".concat(t.getFullYear(), "-").concat(e, "-").concat(n);
							}(t)), i.clear();
						}), this.areaEl = a("div", "".concat(kt, "-editor-area")).children(this.textEl = a("textarea", "").on("input", function(t) {
							return function(t) {
								var e = t.target.value, n = this.suggest, r = this.textlineEl, i = this.validator, o = this.cell;
								if (null !== o) if ("editable" in o && !0 === o.editable || void 0 === o.editable) {
									if (this.inputText = e, i) "list" === i.type ? n.search(e) : n.hide();
									else {
										var a = e.lastIndexOf("=");
										-1 !== a ? n.search(e.substring(a + 1)) : n.hide();
									}
									r.html(e), ce.call(this), this.change("input", e);
								} else t.target.value = o.text;
								else {
									if (this.inputText = e, i) "list" === i.type ? n.search(e) : n.hide();
									else {
										var l = e.lastIndexOf("=");
										-1 !== l ? n.search(e.substring(l + 1)) : n.hide();
									}
									r.html(e), ce.call(this), this.change("input", e);
								}
							}.call(i, t);
						}).on("paste.stop", function() {}).on("keydown", function(t) {
							return se.call(i, t);
						}), this.textlineEl = a("div", "textline"), this.suggest.el, this.datepicker.el).on("mousemove.stop", function() {}).on("mousedown.stop", function() {}), this.el = a("div", "".concat(kt, "-editor")).child(this.areaEl).hide(), this.suggest.bindInputEvents(this.textEl), this.areaOffset = null, this.freeze = {
							w: 0,
							h: 0
						}, this.cell = null, this.inputText = "", this.change = function() {};
					}
					var e = t, n, r;
					return (n = [
						{
							key: "setFreezeLengths",
							value: function(t, e) {
								this.freeze.w = t, this.freeze.h = e;
							}
						},
						{
							key: "clear",
							value: function() {
								"" !== this.inputText && this.change("finished", this.inputText), this.cell = null, this.areaOffset = null, this.inputText = "", this.el.hide(), this.textEl.val(""), this.textlineEl.html(""), function() {
									this.suggest.setItems(this.formulas);
								}.call(this), this.datepicker.hide();
							}
						},
						{
							key: "setOffset",
							value: function(t) {
								var e = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : "top", n = this.textEl, r = this.areaEl, i = this.suggest, o = this.freeze, a = this.el;
								if (t) {
									this.areaOffset = t;
									var l = t.left, c = t.top, s = t.width, u = t.height, f = t.l, h = t.t, p = {
										left: 0,
										top: 0
									};
									o.w > f && o.h > h || (o.w < f && o.h < h ? (p.left = o.w, p.top = o.h) : o.w > f ? p.top = o.h : o.h > h && (p.left = o.w)), a.offset(p), r.offset({
										left: l - p.left - .8,
										top: c - p.top - .8
									}), n.offset({
										width: s - 9 + .8,
										height: u - 3 + .8
									});
									var d = { left: 0 };
									d[e] = u, i.setOffset(d), i.hide();
								}
							}
						},
						{
							key: "setCell",
							value: function(t, e) {
								var n = this.el, r = this.datepicker, i = this.suggest;
								n.show(), this.cell = t;
								var o = t && t.text || "";
								if (this.setText(o), this.validator = e, e) {
									var a = e.type;
									"date" === a && (r.show(), /^\s*$/.test(o) || r.setValue(o)), "list" === a && (i.setItems(e.values()), i.search(""));
								}
							}
						},
						{
							key: "setText",
							value: function(t) {
								this.inputText = t, ue.call(this, t, t.length), ce.call(this);
							}
						}
					]) && ae(e.prototype, n), r && ae(e, r), t;
				}();
				function he(t) {
					return (he = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function pe(t, e) {
					return !e || "object" !== he(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function de(t) {
					return (de = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function ye(t, e) {
					return (ye = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var ve = function(t) {
					function e(t) {
						var n, r = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : "";
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), (n = pe(this, de(e).call(this, "div", "".concat(kt, "-button ").concat(r)))).child(L("button.".concat(t))), n;
					}
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && ye(t, e);
					}(e, o), e;
				}();
				function be(t) {
					return function(t) {
						if (Array.isArray(t)) {
							for (var e = 0, n = new Array(t.length); e < t.length; e++) n[e] = t[e];
							return n;
						}
					}(t) || function(t) {
						if (Symbol.iterator in Object(t) || "[object Arguments]" === Object.prototype.toString.call(t)) return Array.from(t);
					}(t) || function() {
						throw new TypeError("Invalid attempt to spread non-iterable instance");
					}();
				}
				function ge(t, e) {
					return function(t) {
						if (Array.isArray(t)) return t;
					}(t) || function(t, e) {
						var n = [], r = !0, i = !1, o = void 0;
						try {
							for (var a, l = t[Symbol.iterator](); !(r = (a = l.next()).done) && (n.push(a.value), !e || n.length !== e); r = !0);
						} catch (t) {
							i = !0, o = t;
						} finally {
							try {
								r || null == l.return || l.return();
							} finally {
								if (i) throw o;
							}
						}
						return n;
					}(t, e) || function() {
						throw new TypeError("Invalid attempt to destructure non-iterable instance");
					}();
				}
				function me(t, e) {
					if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
				}
				function we(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function ke(t, e, n) {
					return e && we(t.prototype, e), n && we(t, n), t;
				}
				function Oe() {
					return window.devicePixelRatio || 1;
				}
				function Se() {
					return Oe() - .5;
				}
				function xe(t) {
					return parseInt(t * Oe(), 10);
				}
				function Ee(t) {
					var e = xe(t);
					return e > 0 ? e - .5 : .5;
				}
				var je = function() {
					function t(e, n, r, i) {
						var o = arguments.length > 4 && void 0 !== arguments[4] ? arguments[4] : 0;
						me(this, t), this.x = e, this.y = n, this.width = r, this.height = i, this.padding = o, this.bgcolor = "#ffffff", this.borderTop = null, this.borderRight = null, this.borderBottom = null, this.borderLeft = null;
					}
					return ke(t, [
						{
							key: "setBorders",
							value: function(t) {
								var e = t.top, n = t.bottom, r = t.left, i = t.right;
								e && (this.borderTop = e), i && (this.borderRight = i), n && (this.borderBottom = n), r && (this.borderLeft = r);
							}
						},
						{
							key: "innerWidth",
							value: function() {
								return this.width - 2 * this.padding - 2;
							}
						},
						{
							key: "innerHeight",
							value: function() {
								return this.height - 2 * this.padding - 2;
							}
						},
						{
							key: "textx",
							value: function(t) {
								var e = this.width, n = this.padding, r = this.x;
								return "left" === t ? r += n : "center" === t ? r += e / 2 : "right" === t && (r += e - n), r;
							}
						},
						{
							key: "texty",
							value: function(t, e) {
								var n = this.height, r = this.padding, i = this.y;
								return "top" === t ? i += r : "middle" === t ? i += n / 2 - e / 2 : "bottom" === t && (i += n - r - e), i;
							}
						},
						{
							key: "topxys",
							value: function() {
								var t = this.x, e = this.y;
								return [[t, e], [t + this.width, e]];
							}
						},
						{
							key: "rightxys",
							value: function() {
								var t = this.x, e = this.y, n = this.width;
								return [[t + n, e], [t + n, e + this.height]];
							}
						},
						{
							key: "bottomxys",
							value: function() {
								var t = this.x, e = this.y, n = this.width, r = this.height;
								return [[t, e + r], [t + n, e + r]];
							}
						},
						{
							key: "leftxys",
							value: function() {
								var t = this.x, e = this.y;
								return [[t, e], [t, e + this.height]];
							}
						}
					]), t;
				}();
				function _e(t, e, n, r, i, o, a) {
					var l = {
						x: 0,
						y: 0
					};
					"underline" === t ? l.y = "bottom" === i ? 0 : "top" === i ? -(o + 2) : -o / 2 : "strike" === t && ("bottom" === i ? l.y = o / 2 : "top" === i && (l.y = -(o / 2 + 2))), "center" === r ? l.x = a / 2 : "right" === r && (l.x = a), this.line([e - l.x, n - l.y], [e - l.x + a, n - l.y]);
				}
				var Ce = function() {
					function t(e, n, r) {
						me(this, t), this.el = e, this.ctx = e.getContext("2d"), this.resize(n, r), this.ctx.scale(Oe(), Oe());
					}
					return ke(t, [
						{
							key: "resize",
							value: function(t, e) {
								this.el.style.width = "".concat(t, "px"), this.el.style.height = "".concat(e, "px"), this.el.width = xe(t), this.el.height = xe(e);
							}
						},
						{
							key: "clear",
							value: function() {
								var t = this.el, e = t.width, n = t.height;
								return this.ctx.clearRect(0, 0, e, n), this;
							}
						},
						{
							key: "attr",
							value: function(t) {
								return Object.assign(this.ctx, t), this;
							}
						},
						{
							key: "save",
							value: function() {
								return this.ctx.save(), this.ctx.beginPath(), this;
							}
						},
						{
							key: "restore",
							value: function() {
								return this.ctx.restore(), this;
							}
						},
						{
							key: "beginPath",
							value: function() {
								return this.ctx.beginPath(), this;
							}
						},
						{
							key: "translate",
							value: function(t, e) {
								return this.ctx.translate(xe(t), xe(e)), this;
							}
						},
						{
							key: "scale",
							value: function(t, e) {
								return this.ctx.scale(t, e), this;
							}
						},
						{
							key: "clearRect",
							value: function(t, e, n, r) {
								return this.ctx.clearRect(t, e, n, r), this;
							}
						},
						{
							key: "fillRect",
							value: function(t, e, n, r) {
								return this.ctx.fillRect(xe(t) - .5, xe(e) - .5, xe(n), xe(r)), this;
							}
						},
						{
							key: "fillText",
							value: function(t, e, n) {
								return this.ctx.fillText(t, xe(e), xe(n)), this;
							}
						},
						{
							key: "text",
							value: function(t, e) {
								var n = this, r = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : {}, i = !(arguments.length > 3 && void 0 !== arguments[3]) || arguments[3], o = this.ctx, a = r.align, l = r.valign, c = r.font, s = r.color, u = r.strike, f = r.underline, h = e.textx(a);
								o.save(), o.beginPath(), this.attr({
									textAlign: a,
									textBaseline: l,
									font: "".concat(c.italic ? "italic" : "", " ").concat(c.bold ? "bold" : "", " ").concat(xe(c.size), "px ").concat(c.name),
									fillStyle: s,
									strokeStyle: s
								});
								var p = "".concat(t).split("\n"), d = e.innerWidth(), y = [];
								p.forEach(function(t) {
									var e = o.measureText(t).width;
									if (i && e > xe(d)) {
										for (var n = {
											w: 0,
											len: 0,
											start: 0
										}, r = 0; r < t.length; r += 1) n.w >= xe(d) && (y.push(t.substr(n.start, n.len)), n = {
											w: 0,
											len: 0,
											start: r
										}), n.len += 1, n.w += o.measureText(t[r]).width + 1;
										n.len > 0 && y.push(t.substr(n.start, n.len));
									} else y.push(t);
								});
								var v = (y.length - 1) * (c.size + 2), b = e.texty(l, v);
								return y.forEach(function(t) {
									var e = o.measureText(t).width;
									n.fillText(t, h, b), u && _e.call(n, "strike", h, b, a, l, c.size, e), f && _e.call(n, "underline", h, b, a, l, c.size, e), b += c.size + 2;
								}), o.restore(), this;
							}
						},
						{
							key: "border",
							value: function(t, e) {
								var n = this.ctx;
								return n.lineWidth = Se, n.strokeStyle = e, "medium" === t ? n.lineWidth = xe(2) - .5 : "thick" === t ? n.lineWidth = xe(3) : "dashed" === t ? n.setLineDash([xe(3), xe(2)]) : "dotted" === t ? n.setLineDash([xe(1), xe(1)]) : "double" === t && n.setLineDash([xe(2), 0]), this;
							}
						},
						{
							key: "line",
							value: function() {
								var t = this.ctx;
								if (arguments.length > 1) {
									t.beginPath();
									var n = ge(arguments.length <= 0 ? void 0 : arguments[0], 2), r = n[0], i = n[1];
									t.moveTo(Ee(r), Ee(i));
									for (var o = 1; o < arguments.length; o += 1) {
										var l = ge(o < 0 || arguments.length <= o ? void 0 : arguments[o], 2), c = l[0], s = l[1];
										t.lineTo(Ee(c), Ee(s));
									}
									t.stroke();
								}
								return this;
							}
						},
						{
							key: "strokeBorders",
							value: function(t) {
								var e = this.ctx;
								e.save();
								var n = t.borderTop, r = t.borderRight, i = t.borderBottom, o = t.borderLeft;
								n && (this.border.apply(this, be(n)), this.line.apply(this, be(t.topxys()))), r && (this.border.apply(this, be(r)), this.line.apply(this, be(t.rightxys()))), i && (this.border.apply(this, be(i)), this.line.apply(this, be(t.bottomxys()))), o && (this.border.apply(this, be(o)), this.line.apply(this, be(t.leftxys()))), e.restore();
							}
						},
						{
							key: "dropdown",
							value: function(t) {
								var e = this.ctx, n = t.x, r = t.y, i = n + t.width - 15, o = r + t.height - 15;
								e.save(), e.beginPath(), e.moveTo(xe(i), xe(o)), e.lineTo(xe(i + 8), xe(o)), e.lineTo(xe(i + 4), xe(o + 6)), e.closePath(), e.fillStyle = "rgba(0, 0, 0, .45)", e.fill(), e.restore();
							}
						},
						{
							key: "error",
							value: function(t) {
								var e = this.ctx, n = t.x, r = t.y, i = n + t.width - 1;
								e.save(), e.beginPath(), e.moveTo(xe(i - 8), xe(r - 1)), e.lineTo(xe(i), xe(r - 1)), e.lineTo(xe(i), xe(r + 8)), e.closePath(), e.fillStyle = "rgba(255, 0, 0, .65)", e.fill(), e.restore();
							}
						},
						{
							key: "frozen",
							value: function(t) {
								var e = this.ctx, n = t.x, r = t.y, i = n + t.width - 1;
								e.save(), e.beginPath(), e.moveTo(xe(i - 8), xe(r - 1)), e.lineTo(xe(i), xe(r - 1)), e.lineTo(xe(i), xe(r + 8)), e.closePath(), e.fillStyle = "rgba(0, 255, 0, .85)", e.fill(), e.restore();
							}
						},
						{
							key: "rect",
							value: function(t, e) {
								var n = this.ctx, r = t.x, i = t.y, o = t.width, a = t.height, l = t.bgcolor;
								n.save(), n.beginPath(), n.fillStyle = l || "#fff", n.rect(Ee(r + 1), Ee(i + 1), xe(o - 2), xe(a - 2)), n.clip(), n.fill(), e(), n.restore();
							}
						}
					]), t;
				}(), Te = [
					{
						key: "Arial",
						title: "Arial"
					},
					{
						key: "Helvetica",
						title: "Helvetica"
					},
					{
						key: "Source Sans Pro",
						title: "Source Sans Pro"
					},
					{
						key: "Comic Sans MS",
						title: "Comic Sans MS"
					},
					{
						key: "Courier New",
						title: "Courier New"
					},
					{
						key: "Verdana",
						title: "Verdana"
					},
					{
						key: "Lato",
						title: "Lato"
					}
				], Pe = [
					{
						pt: 7.5,
						px: 10
					},
					{
						pt: 8,
						px: 11
					},
					{
						pt: 9,
						px: 12
					},
					{
						pt: 10,
						px: 13
					},
					{
						pt: 10.5,
						px: 14
					},
					{
						pt: 11,
						px: 15
					},
					{
						pt: 12,
						px: 16
					},
					{
						pt: 14,
						px: 18.7
					},
					{
						pt: 15,
						px: 20
					},
					{
						pt: 16,
						px: 21.3
					},
					{
						pt: 18,
						px: 24
					},
					{
						pt: 22,
						px: 29.3
					},
					{
						pt: 24,
						px: 32
					},
					{
						pt: 26,
						px: 34.7
					},
					{
						pt: 36,
						px: 48
					},
					{
						pt: 42,
						px: 56
					}
				];
				function Ae(t, e) {
					return function(t) {
						if (Array.isArray(t)) return t;
					}(t) || function(t, e) {
						var n = [], r = !0, i = !1, o = void 0;
						try {
							for (var a, l = t[Symbol.iterator](); !(r = (a = l.next()).done) && (n.push(a.value), !e || n.length !== e); r = !0);
						} catch (t) {
							i = !0, o = t;
						} finally {
							try {
								r || null == l.return || l.return();
							} finally {
								if (i) throw o;
							}
						}
						return n;
					}(t, e) || function() {
						throw new TypeError("Invalid attempt to destructure non-iterable instance");
					}();
				}
				var Re = function(t) {
					for (var e = [], n = [], r = [], i = 0, o = "", a = 1, l = "", c = 0; c < t.length; c += 1) {
						var s = t.charAt(c);
						if (" " !== s) {
							if (s >= "a" && s <= "z") r.push(s.toUpperCase());
							else if (s >= "0" && s <= "9" || s >= "A" && s <= "Z" || "." === s) r.push(s);
							else if ("\"" === s) {
								for (c += 1; "\"" !== t.charAt(c);) r.push(t.charAt(c)), c += 1;
								n.push("\"".concat(r.join(""))), r = [];
							} else if ("-" === s && /[+\-*/,(]/.test(l)) r.push(s);
							else {
								if ("(" !== s && r.length > 0 && n.push(r.join("")), ")" === s) {
									var u = e.pop();
									if (2 === i) try {
										for (var p = Ae(f(n.pop()), 2), d = p[0], y = p[1], v = Ae(f(n.pop()), 2), b = v[0], g = v[1], m = 0, w = b; w <= d; w += 1) for (var k = g; k <= y; k += 1) n.push(h(w, k)), m += 1;
										n.push([u, m]);
									} catch (t) {}
									else if (1 === i || 3 === i) 3 === i && n.push(o), n.push([u, a]), a = 1;
									else for (; "(" !== u && (n.push(u), !(e.length <= 0));) u = e.pop();
									i = 0;
								} else if ("=" === s || ">" === s || "<" === s) {
									var O = t.charAt(c + 1);
									o = s, "=" !== O && "-" !== O || (o += O, c += 1), i = 3;
								} else if (":" === s) i = 2;
								else if ("," === s) 3 === i && n.push(o), i = 1, a += 1;
								else if ("(" === s && r.length > 0) e.push(r.join(""));
								else {
									if (e.length > 0 && ("+" === s || "-" === s)) {
										var S = e[e.length - 1];
										if ("(" !== S && n.push(e.pop()), "*" === S || "/" === S) for (; e.length > 0 && "(" !== (S = e[e.length - 1]);) n.push(e.pop());
									} else if (e.length > 0) {
										var x = e[e.length - 1];
										"*" !== x && "/" !== x || n.push(e.pop());
									}
									e.push(s);
								}
								r = [];
							}
							l = s;
						}
					}
					for (r.length > 0 && n.push(r.join("")); e.length > 0;) n.push(e.pop());
					return n;
				}, Ie = function(t, e) {
					var n = Ae(t, 1)[0], r = t;
					if ("\"" === n) return t.substring(1);
					var i = 1;
					if ("-" === n && (r = t.substring(1), i = -1), r[0] >= "0" && r[0] <= "9") return i * Number(r);
					var o = Ae(f(r), 2);
					return i * e(o[0], o[1]);
				}, De = function(t, e, n, r) {
					for (var i = [], o = 0; o < t.length; o += 1) {
						var a = t[o], l = a[0];
						if ("+" === a) {
							var c = i.pop();
							i.push(D("+", i.pop(), c));
						} else if ("-" === a) if (1 === i.length) {
							var s = i.pop();
							i.push(D("*", s, -1));
						} else {
							var u = i.pop();
							i.push(D("-", i.pop(), u));
						}
						else if ("*" === a) i.push(D("*", i.pop(), i.pop()));
						else if ("/" === a) {
							var f = i.pop();
							i.push(D("/", i.pop(), f));
						} else if ("=" === l || ">" === l || "<" === l) {
							var h = i.pop();
							Number.isNaN(h) || (h = Number(h));
							var p = i.pop();
							Number.isNaN(p) || (p = Number(p));
							var d = !1;
							"=" === l ? d = p === h : ">" === a ? d = p > h : ">=" === a ? d = p >= h : "<" === a ? d = p < h : "<=" === a && (d = p <= h), i.push(d);
						} else if (Array.isArray(a)) {
							for (var y = Ae(a, 2), v = y[0], b = y[1], g = [], m = 0; m < b; m += 1) g.push(i.pop());
							i.push(e[v].render(g.reverse()));
						} else {
							if (r.includes(a)) return 0;
							(l >= "a" && l <= "z" || l >= "A" && l <= "Z") && r.push(a), i.push(Ie(a, n)), r.pop();
						}
					}
					return i[0];
				}, ze = { render: function t(e, n, r) {
					var i = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : [];
					if ("=" === e[0]) {
						var o = Re(e.substring(1));
						return o.length <= 0 ? e : De(o, n, function(e, o) {
							return t(r(e, o), n, r, i);
						}, i);
					}
					return e;
				} };
				function He(t, e) {
					return function(t) {
						if (Array.isArray(t)) return t;
					}(t) || function(t, e) {
						var n = [], r = !0, i = !1, o = void 0;
						try {
							for (var a, l = t[Symbol.iterator](); !(r = (a = l.next()).done) && (n.push(a.value), !e || n.length !== e); r = !0);
						} catch (t) {
							i = !0, o = t;
						} finally {
							try {
								r || null == l.return || l.return();
							} finally {
								if (i) throw o;
							}
						}
						return n;
					}(t, e) || function() {
						throw new TypeError("Invalid attempt to destructure non-iterable instance");
					}();
				}
				function Me(t) {
					return function(t) {
						if (Array.isArray(t)) {
							for (var e = 0, n = new Array(t.length); e < t.length; e++) n[e] = t[e];
							return n;
						}
					}(t) || function(t) {
						if (Symbol.iterator in Object(t) || "[object Arguments]" === Object.prototype.toString.call(t)) return Array.from(t);
					}(t) || function() {
						throw new TypeError("Invalid attempt to spread non-iterable instance");
					}();
				}
				var Ne = [
					{
						key: "SUM",
						title: U("formula.sum"),
						render: function(t) {
							return t.reduce(function(t, e) {
								return D("+", t, e);
							}, 0);
						}
					},
					{
						key: "AVERAGE",
						title: U("formula.average"),
						render: function(t) {
							return t.reduce(function(t, e) {
								return Number(t) + Number(e);
							}, 0) / t.length;
						}
					},
					{
						key: "MAX",
						title: U("formula.max"),
						render: function(t) {
							return Math.max.apply(Math, Me(t.map(function(t) {
								return Number(t);
							})));
						}
					},
					{
						key: "MIN",
						title: U("formula.min"),
						render: function(t) {
							return Math.min.apply(Math, Me(t.map(function(t) {
								return Number(t);
							})));
						}
					},
					{
						key: "IF",
						title: U("formula._if"),
						render: function(t) {
							var e = He(t, 3), n = e[0], r = e[1], i = e[2];
							return n ? r : i;
						}
					},
					{
						key: "AND",
						title: U("formula.and"),
						render: function(t) {
							return t.every(function(t) {
								return t;
							});
						}
					},
					{
						key: "OR",
						title: U("formula.or"),
						render: function(t) {
							return t.some(function(t) {
								return t;
							});
						}
					},
					{
						key: "CONCAT",
						title: U("formula.concat"),
						render: function(t) {
							return t.join("");
						}
					}
				], Fe = Ne, We = {};
				function Ve(t) {
					return function(t) {
						if (Array.isArray(t)) {
							for (var e = 0, n = new Array(t.length); e < t.length; e++) n[e] = t[e];
							return n;
						}
					}(t) || Be(t) || function() {
						throw new TypeError("Invalid attempt to spread non-iterable instance");
					}();
				}
				function qe(t) {
					return function(t) {
						if (Array.isArray(t)) return t;
					}(t) || Be(t) || function() {
						throw new TypeError("Invalid attempt to destructure non-iterable instance");
					}();
				}
				function Be(t) {
					if (Symbol.iterator in Object(t) || "[object Arguments]" === Object.prototype.toString.call(t)) return Array.from(t);
				}
				Ne.forEach(function(t) {
					We[t.key] = t;
				});
				var Le = function(t) {
					return t;
				}, Ue = function(t) {
					if (/^(-?\d*.?\d*)$/.test(t)) {
						var e = qe(Number(t).toFixed(2).toString().split("\\.")), n = e[0], r = e.slice(1);
						return [n.replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1,")].concat(Ve(r));
					}
					return t;
				}, Ye = [
					{
						key: "normal",
						title: U("format.normal"),
						type: "string",
						render: Le
					},
					{
						key: "text",
						title: U("format.text"),
						type: "string",
						render: Le
					},
					{
						key: "number",
						title: U("format.number"),
						type: "number",
						label: "1,000.12",
						render: Ue
					},
					{
						key: "percent",
						title: U("format.percent"),
						type: "number",
						label: "10.12%",
						render: function(t) {
							return "".concat(t, "%");
						}
					},
					{
						key: "rmb",
						title: U("format.rmb"),
						type: "number",
						label: "￥10.00",
						render: function(t) {
							return "￥".concat(Ue(t));
						}
					},
					{
						key: "usd",
						title: U("format.usd"),
						type: "number",
						label: "$10.00",
						render: function(t) {
							return "$".concat(Ue(t));
						}
					},
					{
						key: "eur",
						title: U("format.eur"),
						type: "number",
						label: "€10.00",
						render: function(t) {
							return "€".concat(Ue(t));
						}
					},
					{
						key: "date",
						title: U("format.date"),
						type: "date",
						label: "26/09/2008",
						render: Le
					},
					{
						key: "time",
						title: U("format.time"),
						type: "date",
						label: "15:59:00",
						render: Le
					},
					{
						key: "datetime",
						title: U("format.datetime"),
						type: "date",
						label: "26/09/2008 15:59:00",
						render: Le
					},
					{
						key: "duration",
						title: U("format.duration"),
						type: "date",
						label: "24:01:00",
						render: Le
					}
				], $e = {};
				function Xe(t, e) {
					return function(t) {
						if (Array.isArray(t)) return t;
					}(t) || function(t, e) {
						var n = [], r = !0, i = !1, o = void 0;
						try {
							for (var a, l = t[Symbol.iterator](); !(r = (a = l.next()).done) && (n.push(a.value), !e || n.length !== e); r = !0);
						} catch (t) {
							i = !0, o = t;
						} finally {
							try {
								r || null == l.return || l.return();
							} finally {
								if (i) throw o;
							}
						}
						return n;
					}(t, e) || function() {
						throw new TypeError("Invalid attempt to destructure non-iterable instance");
					}();
				}
				function Ze(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				Ye.forEach(function(t) {
					$e[t.key] = t;
				});
				var Ke = 5, Je = { fillStyle: "#f4f5f8" }, Ge = {
					fillStyle: "#fff",
					lineWidth: Se,
					strokeStyle: "#e6e6e6"
				};
				function Qe(t, e, n) {
					var r = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : 0, i = t.cellRect(e, n), o = i.left, a = i.top, l = i.width, c = i.height;
					return new je(o, a + r, l, c, Ke);
				}
				function tn(t, e, n, r) {
					var i = arguments.length > 4 && void 0 !== arguments[4] ? arguments[4] : 0, o = e.sortedRowMap, a = e.rows, l = e.cols;
					if (!a.isHide(n) && !l.isHide(r)) {
						var c = n;
						o.has(n) && (c = o.get(n));
						var s = e.getCell(c, r);
						if (null !== s) {
							var u = !1;
							"editable" in s && !1 === s.editable && (u = !0);
							var f = e.getCellStyleOrDefault(c, r), h = Qe(e, n, r, i);
							h.bgcolor = f.bgcolor, void 0 !== f.border && (h.setBorders(f.border), t.strokeBorders(h)), t.rect(h, function() {
								var i = "";
								i = e.settings.evalPaused ? s.text || "" : ze.render(s.text || "", We, function(t, n) {
									return e.getCellTextOrDefault(n, t);
								}), f.format && (i = $e[f.format].render(i));
								var o = Object.assign({}, f.font);
								o.size = function(t) {
									for (var e = 0; e < Pe.length; e += 1) {
										var n = Pe[e];
										if (n.pt === t) return n.px;
									}
									return t;
								}(o.size), t.text(i, h, {
									align: f.align,
									valign: f.valign,
									font: o,
									color: f.color,
									strike: f.strike,
									underline: f.underline
								}, f.textwrap), e.validations.getError(n, r) && t.error(h), u && t.frozen(h);
							});
						}
					}
				}
				function en(t, e, n, r, i) {
					var o = this.draw, a = this.data;
					o.save(), o.translate(e, n).translate(r, i);
					var l = a.exceptRowSet, c = a.exceptRowTotalHeight(t.sri, t.eri);
					o.save(), o.translate(0, -c), t.each(function(t, e) {
						tn(o, a, t, e);
					}, function(t) {
						return function(t) {
							var e = l.has(t);
							if (e) {
								var n = a.rows.getHeight(t);
								o.translate(0, -n);
							}
							return !e;
						}(t);
					}), o.restore();
					var s = /* @__PURE__ */ new Set();
					o.save(), o.translate(0, -c), a.eachMergesInView(t, function(t) {
						var e = t.sri, n = t.sci, r = t.eri;
						if (l.has(e)) {
							if (!s.has(e)) {
								s.add(e);
								var i = a.rows.sumHeight(e, r + 1);
								o.translate(0, -i);
							}
						} else tn(o, a, e, n);
					}), o.restore(), function(t) {
						var e = this.data, n = this.draw;
						if (t) {
							var r = e.autoFilter;
							if (!r.active()) return;
							var i = r.hrange();
							t.intersects(i) && i.each(function(t, r) {
								var i = Qe(e, t, r);
								n.dropdown(i);
							});
						}
					}.call(this, t), o.restore();
				}
				function nn(t, e, n, r) {
					var i = this.draw;
					i.save(), i.attr({ fillStyle: "rgba(75, 137, 255, 0.08)" }).fillRect(t, e, n, r), i.restore();
				}
				function rn(t, e, n, r, i, o) {
					var a = this, l = this.draw, c = this.data, u = e.h, f = e.w, h = o + r, p = i + n;
					l.save(), l.attr(Je), "all" !== t && "left" !== t || l.fillRect(0, h, n, u), "all" !== t && "top" !== t || l.fillRect(p, 0, f, r);
					var d = c.selector.range, y = d.sri, v = d.sci, b = d.eri, g = d.eci;
					l.attr({
						textAlign: "center",
						textBaseline: "middle",
						font: "500 ".concat(xe(12), "px Source Sans Pro"),
						fillStyle: "#585757",
						lineWidth: Se(),
						strokeStyle: "#e6e6e6"
					}), "all" !== t && "left" !== t || (c.rowEach(e.sri, e.eri, function(t, e, r) {
						var i = h + e, o = t;
						l.line([0, i], [n, i]), y <= o && o < b + 1 && nn.call(a, 0, i, n, r), l.fillText(o + 1, n / 2, i + r / 2), t > 0 && c.rows.isHide(t - 1) && (l.save(), l.attr({ strokeStyle: "#c6c6c6" }), l.line([5, i + 5], [n - 5, i + 5]), l.restore());
					}), l.line([0, u + h], [n, u + h]), l.line([n, h], [n, u + h])), "all" !== t && "top" !== t || (c.colEach(e.sci, e.eci, function(t, e, n) {
						var i = p + e, o = t;
						l.line([i, 0], [i, r]), v <= o && o < g + 1 && nn.call(a, i, 0, n, r), l.fillText(s(o), i + n / 2, r / 2), t > 0 && c.cols.isHide(t - 1) && (l.save(), l.attr({ strokeStyle: "#c6c6c6" }), l.line([i + 5, 5], [i + 5, r - 5]), l.restore());
					}), l.line([f + p, 0], [f + p, r]), l.line([0, r], [f + p, r])), l.restore();
				}
				function on(t, e, n, r, i) {
					var o = t.sri, a = t.sci, l = t.eri, c = t.eci, s = t.w, u = t.h, f = this.draw, h = this.data, p = h.settings;
					f.save(), f.attr(Ge).translate(e + r, n + i), p.showGrid ? (h.rowEach(o, l, function(t, e, n) {
						t !== o && f.line([0, e], [s, e]), t === l && f.line([0, e + n], [s, e + n]);
					}), h.colEach(a, c, function(t, e, n) {
						t !== a && f.line([e, 0], [e, u]), t === c && f.line([e + n, 0], [e + n, u]);
					}), f.restore()) : f.restore();
				}
				var an = function() {
					function t(e, n) {
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.el = e, this.draw = new Ce(e, n.viewWidth(), n.viewHeight()), this.data = n;
					}
					var e = t, n, r;
					return (n = [
						{
							key: "resetData",
							value: function(t) {
								this.data = t, this.render();
							}
						},
						{
							key: "render",
							value: function() {
								var t = this.data, e = t.rows, n = t.cols.indexWidth, r = e.height;
								this.draw.resize(t.viewWidth(), t.viewHeight()), this.clear();
								var i = t.viewRange(), o = t.freezeTotalWidth(), a = t.freezeTotalHeight(), l = t.scroll, c = l.x, s = l.y;
								on.call(this, i, n, r, o, a), en.call(this, i, n, r, -c, -s), rn.call(this, "all", i, n, r, o, a), function(t, e) {
									var n = this.draw;
									n.save(), n.attr({ fillStyle: "#f4f5f8" }).fillRect(0, 0, t, e), n.restore();
								}.call(this, n, r);
								var u = Xe(t.freeze, 2), f = u[0], h = u[1];
								if (f > 0 || h > 0) {
									if (f > 0) {
										var p = i.clone();
										p.sri = 0, p.eri = f - 1, p.h = a, on.call(this, p, n, r, o, 0), en.call(this, p, n, r, -c, 0), rn.call(this, "top", p, n, r, o, 0);
									}
									if (h > 0) {
										var d = i.clone();
										d.sci = 0, d.eci = h - 1, d.w = o, on.call(this, d, n, r, 0, a), rn.call(this, "left", d, n, r, 0, a), en.call(this, d, n, r, 0, -s);
									}
									var y = t.freezeViewRange();
									on.call(this, y, n, r, 0, 0), rn.call(this, "all", y, n, r, 0, 0), en.call(this, y, n, r, 0, 0), function(t, e, n, r) {
										var i = this.draw, o = this.data, a = o.viewWidth() - t, l = o.viewHeight() - e;
										i.save().translate(t, e).attr({ strokeStyle: "rgba(75, 137, 255, .6)" }), i.line([0, r], [a, r]), i.line([n, 0], [n, l]), i.restore();
									}.call(this, n, r, o, a);
								}
							}
						},
						{
							key: "clear",
							value: function() {
								this.draw.clear();
							}
						}
					]) && Ze(e.prototype, n), r && Ze(e, r), t;
				}();
				function ln(t) {
					return function(t) {
						if (Array.isArray(t)) {
							for (var e = 0, n = new Array(t.length); e < t.length; e++) n[e] = t[e];
							return n;
						}
					}(t) || function(t) {
						if (Symbol.iterator in Object(t) || "[object Arguments]" === Object.prototype.toString.call(t)) return Array.from(t);
					}(t) || function() {
						throw new TypeError("Invalid attempt to spread non-iterable instance");
					}();
				}
				function cn(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				var sn = [
					[
						"A3",
						11.69,
						16.54
					],
					[
						"A4",
						8.27,
						11.69
					],
					[
						"A5",
						5.83,
						8.27
					],
					[
						"B4",
						9.84,
						13.9
					],
					[
						"B5",
						6.93,
						9.84
					]
				], un = ["landscape", "portrait"];
				function fn(t) {
					return parseInt(96 * t, 10);
				}
				function hn(t) {
					"cancel" === t ? this.el.hide() : this.toPrint();
				}
				var pn = function() {
					function t(e) {
						var n, r;
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.paper = {
							w: fn(sn[0][1]),
							h: fn(sn[0][2]),
							padding: 50,
							orientation: un[0],
							get width() {
								return "landscape" === this.orientation ? this.h : this.w;
							},
							get height() {
								return "landscape" === this.orientation ? this.w : this.h;
							}
						}, this.data = e, this.el = a("div", "".concat(kt, "-print")).children(a("div", "".concat(kt, "-print-bar")).children(a("div", "-title").child("Print settings"), a("div", "-right").children(a("div", "".concat(kt, "-buttons")).children(new ve("cancel").on("click", hn.bind(this, "cancel")), new ve("next", "primary").on("click", hn.bind(this, "next"))))), a("div", "".concat(kt, "-print-content")).children(this.contentEl = a("div", "-content"), a("div", "-sider").child(a("form", "").children(a("fieldset", "").children(a("label", "").child("".concat(L("print.size"))), (n = a("select", "")).children.apply(n, ln(sn.map(function(t, e) {
							return a("option", "").attr("value", e).child("".concat(t[0], " ( ").concat(t[1], "''x").concat(t[2], "'' )"));
						}))).on("change", function(t) {
							var e = this.paper, r = sn[t.target.value];
							e.w = fn(r[1]), e.h = fn(r[2]), this.preview();
						}.bind(this))), a("fieldset", "").children(a("label", "").child("".concat(L("print.orientation"))), (r = a("select", "")).children.apply(r, ln(un.map(function(t, e) {
							return a("option", "").attr("value", e).child("".concat(L("print.orientations")[e]));
						}))).on("change", function(t) {
							var e = this.paper;
							e.orientation = un[t.target.value], this.preview();
						}.bind(this))))))).hide();
					}
					var e = t, n, r;
					return (n = [
						{
							key: "resetData",
							value: function(t) {
								this.data = t;
							}
						},
						{
							key: "preview",
							value: function() {
								var t = this, e = this.data, n = this.paper, r = n.width, i = n.height, o = n.padding, l = r - 2 * o, c = i - 2 * o, s = e.contentRange(), u = parseInt(s.h / c, 10) + 1, f = l / s.w, h = o, p = o;
								f > 1 && (h += (l - s.w) / 2);
								var d = 0, y = 0;
								this.contentEl.html(""), this.canvases = [];
								for (var v = {
									sri: 0,
									sci: 0,
									eri: 0,
									eci: 0
								}, b = function(n) {
									var o = 0, l = 0, u = a("div", "".concat(kt, "-canvas-card")), b = a("canvas", "".concat(kt, "-canvas"));
									t.canvases.push(b.el);
									var g = new Ce(b.el, r, i);
									for (g.save(), g.translate(h, p), f < 1 && g.scale(f, f); d <= s.eri; d += 1) {
										var m = e.rows.getHeight(d);
										if (!((o += m) < c)) {
											l = -(o - m);
											break;
										}
										for (var w = 0; w <= s.eci; w += 1) tn(g, e, d, w, y), v.eci = w;
									}
									v.eri = d, g.restore(), g.save(), g.translate(h, p), f < 1 && g.scale(f, f);
									var k = y;
									e.eachMergesInView(v, function(t) {
										tn(g, e, t.sri, t.sci, k);
									}), g.restore(), v.sri = v.eri, v.sci = v.eci, y += l, t.contentEl.child(a("div", "".concat(kt, "-canvas-card-wraper")).child(u.child(b)));
								}, g = 0; g < u; g += 1) b();
								this.el.show();
							}
						},
						{
							key: "toPrint",
							value: function() {
								this.el.hide();
								var t = this.paper, e = a("iframe", "").hide().el;
								window.document.body.appendChild(e);
								var n = e.contentWindow, r = n.document, i = document.createElement("style");
								i.innerHTML = "\n      @page { size: ".concat(t.width, "px ").concat(t.height, "px; };\n      canvas {\n        page-break-before: auto;        \n        page-break-after: always;\n        image-rendering: pixelated;\n      };\n    "), r.head.appendChild(i), this.canvases.forEach(function(t) {
									var e = t.cloneNode(!1);
									e.getContext("2d").drawImage(t, 0, 0), r.body.appendChild(e);
								}), n.print();
							}
						}
					]) && cn(e.prototype, n), r && cn(e, r), t;
				}();
				function dn(t) {
					return function(t) {
						if (Array.isArray(t)) {
							for (var e = 0, n = new Array(t.length); e < t.length; e++) n[e] = t[e];
							return n;
						}
					}(t) || function(t) {
						if (Symbol.iterator in Object(t) || "[object Arguments]" === Object.prototype.toString.call(t)) return Array.from(t);
					}(t) || function() {
						throw new TypeError("Invalid attempt to spread non-iterable instance");
					}();
				}
				function yn(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				var vn = [
					{
						key: "copy",
						title: U("contextmenu.copy"),
						label: "Ctrl+C"
					},
					{
						key: "cut",
						title: U("contextmenu.cut"),
						label: "Ctrl+X"
					},
					{
						key: "paste",
						title: U("contextmenu.paste"),
						label: "Ctrl+V"
					},
					{
						key: "paste-value",
						title: U("contextmenu.pasteValue"),
						label: "Ctrl+Shift+V"
					},
					{
						key: "paste-format",
						title: U("contextmenu.pasteFormat"),
						label: "Ctrl+Alt+V"
					},
					{ key: "divider" },
					{
						key: "insert-row",
						title: U("contextmenu.insertRow")
					},
					{
						key: "insert-column",
						title: U("contextmenu.insertColumn")
					},
					{ key: "divider" },
					{
						key: "delete-row",
						title: U("contextmenu.deleteRow")
					},
					{
						key: "delete-column",
						title: U("contextmenu.deleteColumn")
					},
					{
						key: "delete-cell-text",
						title: U("contextmenu.deleteCellText")
					},
					{
						key: "hide",
						title: U("contextmenu.hide")
					},
					{ key: "divider" },
					{
						key: "validation",
						title: U("contextmenu.validation")
					},
					{ key: "divider" },
					{
						key: "cell-printable",
						title: U("contextmenu.cellprintable")
					},
					{
						key: "cell-non-printable",
						title: U("contextmenu.cellnonprintable")
					},
					{ key: "divider" },
					{
						key: "cell-editable",
						title: U("contextmenu.celleditable")
					},
					{
						key: "cell-non-editable",
						title: U("contextmenu.cellnoneditable")
					}
				];
				function bn() {
					var t = this;
					return vn.map(function(e) {
						return function(t) {
							var e = this;
							return "divider" === t.key ? a("div", "".concat(kt, "-item divider")) : a("div", "".concat(kt, "-item")).on("click", function() {
								e.itemClick(t.key), e.hide();
							}).children(t.title(), a("div", "label").child(t.label || ""));
						}.call(t, e);
					});
				}
				var gn = function() {
					function t(e) {
						var n, r = arguments.length > 1 && void 0 !== arguments[1] && arguments[1];
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.menuItems = bn.call(this), this.el = (n = a("div", "".concat(kt, "-contextmenu"))).children.apply(n, dn(this.menuItems)).hide(), this.viewFn = e, this.itemClick = function() {}, this.isHide = r, this.setMode("range");
					}
					var e = t, n, r;
					return (n = [
						{
							key: "setMode",
							value: function(t) {
								var e = this.menuItems[12];
								"row-col" === t ? e.show() : e.hide();
							}
						},
						{
							key: "hide",
							value: function() {
								var t = this.el;
								t.hide(), bt(t);
							}
						},
						{
							key: "setPosition",
							value: function(t, e) {
								if (!this.isHide) {
									var n = this.el, r = n.show().offset().width, i = this.viewFn(), o = i.height / 2, a = t;
									i.width - t <= r && (a -= r), n.css("left", "".concat(a, "px")), e > o ? n.css("bottom", "".concat(i.height - e, "px")).css("max-height", "".concat(e, "px")).css("top", "auto") : n.css("top", "".concat(e, "px")).css("max-height", "".concat(i.height - e, "px")).css("bottom", "auto"), gt(n);
								}
							}
						}
					]) && yn(e.prototype, n), r && yn(e, r), t;
				}();
				function mn(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				var wn = function() {
					function t(e, n, r) {
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.tip = L("toolbar.".concat(e.replace(/-[a-z]/g, function(t) {
							return t[1].toUpperCase();
						}))), n && (this.tip += " (".concat(n, ")")), this.tag = e, this.shortcut = n, this.value = r, this.el = this.element(), this.change = function() {};
					}
					var e = t, n, r;
					return (n = [{
						key: "element",
						value: function() {
							var t = this.tip;
							return a("div", "".concat(kt, "-toolbar-btn")).on("mouseenter", function(e) {
								(function(t, e) {
									if (!e.classList.contains("active")) {
										var n = e.getBoundingClientRect(), r = n.left, i = n.top, o = n.width, l = n.height, c = a("div", "".concat(kt, "-tooltip")).html(t).show();
										document.body.appendChild(c.el);
										var s = c.box();
										c.css("left", "".concat(r + o / 2 - s.width / 2, "px")).css("top", "".concat(i + l + 2, "px")), yt(e, "mouseleave", function() {
											document.body.contains(c.el) && document.body.removeChild(c.el);
										}), yt(e, "click", function() {
											document.body.contains(c.el) && document.body.removeChild(c.el);
										});
									}
								})(t, e.target);
							}).attr("data-tooltip", t);
						}
					}, {
						key: "setState",
						value: function() {}
					}]) && mn(e.prototype, n), r && mn(e, r), t;
				}();
				function kn(t) {
					return (kn = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function On(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function Sn(t, e) {
					return !e || "object" !== kn(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function xn(t, e, n) {
					return (xn = "undefined" != typeof Reflect && Reflect.get ? Reflect.get : function(t, e, n) {
						var r = function(t, e) {
							for (; !Object.prototype.hasOwnProperty.call(t, e) && null !== (t = En(t)););
							return t;
						}(t, e);
						if (r) {
							var i = Object.getOwnPropertyDescriptor(r, e);
							return i.get ? i.get.call(n) : i.value;
						}
					})(t, e, n || t);
				}
				function En(t) {
					return (En = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function jn(t, e) {
					return (jn = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var _n = function(t) {
					function e() {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), Sn(this, En(e).apply(this, arguments));
					}
					var n, r, i;
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && jn(t, e);
					}(e, wn), n = e, (r = [
						{
							key: "dropdown",
							value: function() {}
						},
						{
							key: "getValue",
							value: function(t) {
								return t;
							}
						},
						{
							key: "element",
							value: function() {
								var t = this, n = this.tag;
								return this.dd = this.dropdown(), this.dd.change = function(e) {
									return t.change(n, t.getValue(e));
								}, xn(En(e.prototype), "element", this).call(this).child(this.dd);
							}
						},
						{
							key: "setState",
							value: function(t) {
								t && (this.value = t, this.dd.setTitle(t));
							}
						}
					]) && On(n.prototype, r), i && On(n, i), e;
				}();
				function Cn(t) {
					return (Cn = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function Tn(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function Pn(t, e) {
					return !e || "object" !== Cn(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function An(t) {
					return (An = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function Rn(t, e) {
					return (Rn = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var In = function(t) {
					function e(t, n, r, i) {
						var o, l;
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, e), (l = Pn(this, An(e).call(this, "div", "".concat(kt, "-dropdown ").concat(i)))).title = t, l.change = function() {}, l.headerClick = function() {}, "string" == typeof t ? l.title = a("div", "".concat(kt, "-dropdown-title")).child(t) : r && l.title.addClass("arrow-left"), l.contentEl = a("div", "".concat(kt, "-dropdown-content")).css("width", n).hide();
						for (var c = arguments.length, s = new Array(c > 4 ? c - 4 : 0), u = 4; u < c; u++) s[u - 4] = arguments[u];
						return (o = l).setContentChildren.apply(o, s), l.headerEl = a("div", "".concat(kt, "-dropdown-header")), l.headerEl.on("click", function() {
							"block" !== l.contentEl.css("display") ? l.show() : l.hide();
						}).children(l.title, r ? a("div", "".concat(kt, "-icon arrow-right")).child(a("div", "".concat(kt, "-icon-img arrow-down"))) : ""), l.children(l.headerEl, l.contentEl), l;
					}
					var n, r, i;
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && Rn(t, e);
					}(e, o), n = e, (r = [
						{
							key: "setContentChildren",
							value: function() {
								var t;
								(this.contentEl.html(""), arguments.length > 0) && (t = this.contentEl).children.apply(t, arguments);
							}
						},
						{
							key: "setTitle",
							value: function(t) {
								this.title.html(t), this.hide();
							}
						},
						{
							key: "show",
							value: function() {
								var t = this;
								this.contentEl.show(), this.parent().active(), gt(this.parent(), function() {
									t.hide();
								});
							}
						},
						{
							key: "hide",
							value: function() {
								this.parent().active(!1), this.contentEl.hide(), bt(this.parent());
							}
						}
					]) && Tn(n.prototype, r), i && Tn(n, i), e;
				}();
				function Dn(t) {
					return (Dn = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function zn(t) {
					return function(t) {
						if (Array.isArray(t)) {
							for (var e = 0, n = new Array(t.length); e < t.length; e++) n[e] = t[e];
							return n;
						}
					}(t) || function(t) {
						if (Symbol.iterator in Object(t) || "[object Arguments]" === Object.prototype.toString.call(t)) return Array.from(t);
					}(t) || function() {
						throw new TypeError("Invalid attempt to spread non-iterable instance");
					}();
				}
				function Hn(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function Mn(t, e) {
					return !e || "object" !== Dn(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function Nn(t) {
					return (Nn = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function Fn(t, e) {
					return (Fn = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var Wn = function(t) {
					function e(t, n) {
						var r, i;
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, e);
						var o = new Gt("align-".concat(n)), l = t.map(function(t) {
							return (e = "align-".concat(t), a("div", "".concat(kt, "-item")).child(new Gt(e))).on("click", function() {
								i.setTitle(t), i.change(t);
							});
							var e;
						});
						return i = Mn(this, (r = Nn(e)).call.apply(r, [
							this,
							o,
							"auto",
							!0,
							"bottom-left"
						].concat(zn(l))));
					}
					var n, r, i;
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && Fn(t, e);
					}(e, In), n = e, (r = [{
						key: "setTitle",
						value: function(t) {
							this.title.setName("align-".concat(t)), this.hide();
						}
					}]) && Hn(n.prototype, r), i && Hn(n, i), e;
				}();
				function Vn(t) {
					return (Vn = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function qn(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function Bn(t, e) {
					return !e || "object" !== Vn(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function Ln(t) {
					return (Ln = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function Un(t, e) {
					return (Un = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var Yn = function(t) {
					function e(t) {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), Bn(this, Ln(e).call(this, "align", "", t));
					}
					var n, r, i;
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && Un(t, e);
					}(e, _n), n = e, (r = [{
						key: "dropdown",
						value: function() {
							return new Wn([
								"left",
								"center",
								"right"
							], this.value);
						}
					}]) && qn(n.prototype, r), i && qn(n, i), e;
				}();
				function $n(t) {
					return ($n = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function Xn(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function Zn(t, e) {
					return !e || "object" !== $n(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function Kn(t) {
					return (Kn = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function Jn(t, e) {
					return (Jn = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var Gn = function(t) {
					function e(t) {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), Zn(this, Kn(e).call(this, "valign", "", t));
					}
					var n, r, i;
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && Jn(t, e);
					}(e, _n), n = e, (r = [{
						key: "dropdown",
						value: function() {
							return new Wn([
								"top",
								"middle",
								"bottom"
							], this.value);
						}
					}]) && Xn(n.prototype, r), i && Xn(n, i), e;
				}();
				function Qn(t) {
					return (Qn = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function tr(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function er(t, e) {
					return !e || "object" !== Qn(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function nr(t, e, n) {
					return (nr = "undefined" != typeof Reflect && Reflect.get ? Reflect.get : function(t, e, n) {
						var r = function(t, e) {
							for (; !Object.prototype.hasOwnProperty.call(t, e) && null !== (t = rr(t)););
							return t;
						}(t, e);
						if (r) {
							var i = Object.getOwnPropertyDescriptor(r, e);
							return i.get ? i.get.call(n) : i.value;
						}
					})(t, e, n || t);
				}
				function rr(t) {
					return (rr = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function ir(t, e) {
					return (ir = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var or = function(t) {
					function e() {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), er(this, rr(e).apply(this, arguments));
					}
					var n, r, i;
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && ir(t, e);
					}(e, wn), n = e, (r = [
						{
							key: "element",
							value: function() {
								var t = this, n = this.tag;
								return nr(rr(e.prototype), "element", this).call(this).child(new Gt(n)).on("click", function() {
									return t.click();
								});
							}
						},
						{
							key: "click",
							value: function() {
								this.change(this.tag, this.toggle());
							}
						},
						{
							key: "setState",
							value: function(t) {
								this.el.active(t);
							}
						},
						{
							key: "toggle",
							value: function() {
								return this.el.toggle();
							}
						},
						{
							key: "active",
							value: function() {
								return this.el.hasClass("active");
							}
						}
					]) && tr(n.prototype, r), i && tr(n, i), e;
				}();
				function ar(t) {
					return (ar = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function lr(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function cr(t, e) {
					return !e || "object" !== ar(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function sr(t) {
					return (sr = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function ur(t, e) {
					return (ur = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var fr = function(t) {
					function e() {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), cr(this, sr(e).call(this, "autofilter"));
					}
					var n, r, i;
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && ur(t, e);
					}(e, or), n = e, (r = [{
						key: "setState",
						value: function() {}
					}]) && lr(n.prototype, r), i && lr(n, i), e;
				}();
				function hr(t) {
					return (hr = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function pr(t, e) {
					return !e || "object" !== hr(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function dr(t) {
					return (dr = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function yr(t, e) {
					return (yr = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var vr = function(t) {
					function e() {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), pr(this, dr(e).call(this, "font-bold", "Ctrl+B"));
					}
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && yr(t, e);
					}(e, or), e;
				}();
				function br(t) {
					return (br = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function gr(t, e) {
					return !e || "object" !== br(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function mr(t) {
					return (mr = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function wr(t, e) {
					return (wr = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var kr = function(t) {
					function e() {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), gr(this, mr(e).call(this, "font-italic", "Ctrl+I"));
					}
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && wr(t, e);
					}(e, or), e;
				}();
				function Or(t) {
					return (Or = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function Sr(t, e) {
					return !e || "object" !== Or(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function xr(t) {
					return (xr = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function Er(t, e) {
					return (Er = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var jr = function(t) {
					function e() {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), Sr(this, xr(e).call(this, "strike", "Ctrl+U"));
					}
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && Er(t, e);
					}(e, or), e;
				}();
				function _r(t) {
					return (_r = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function Cr(t, e) {
					return !e || "object" !== _r(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function Tr(t) {
					return (Tr = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function Pr(t, e) {
					return (Pr = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var Ar = function(t) {
					function e() {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), Cr(this, Tr(e).call(this, "underline", "Ctrl+U"));
					}
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && Pr(t, e);
					}(e, or), e;
				}();
				function Rr(t) {
					return function(t) {
						if (Array.isArray(t)) {
							for (var e = 0, n = new Array(t.length); e < t.length; e++) n[e] = t[e];
							return n;
						}
					}(t) || function(t) {
						if (Symbol.iterator in Object(t) || "[object Arguments]" === Object.prototype.toString.call(t)) return Array.from(t);
					}(t) || function() {
						throw new TypeError("Invalid attempt to spread non-iterable instance");
					}();
				}
				var Ir = [
					"#ffffff",
					"#000100",
					"#e7e5e6",
					"#445569",
					"#5b9cd6",
					"#ed7d31",
					"#a5a5a5",
					"#ffc001",
					"#4371c6",
					"#71ae47"
				], Dr = [
					[
						"#f2f2f2",
						"#7f7f7f",
						"#d0cecf",
						"#d5dce4",
						"#deeaf6",
						"#fce5d5",
						"#ededed",
						"#fff2cd",
						"#d9e2f3",
						"#e3efd9"
					],
					[
						"#d8d8d8",
						"#595959",
						"#afabac",
						"#adb8ca",
						"#bdd7ee",
						"#f7ccac",
						"#dbdbdb",
						"#ffe59a",
						"#b3c6e7",
						"#c5e0b3"
					],
					[
						"#bfbfbf",
						"#3f3f3f",
						"#756f6f",
						"#8596b0",
						"#9cc2e6",
						"#f4b184",
						"#c9c9c9",
						"#fed964",
						"#8eaada",
						"#a7d08c"
					],
					[
						"#a5a5a5",
						"#262626",
						"#3a3839",
						"#333f4f",
						"#2e75b5",
						"#c45a10",
						"#7b7b7b",
						"#bf8e01",
						"#2f5596",
						"#538136"
					],
					[
						"#7f7f7f",
						"#0c0c0c",
						"#171516",
						"#222a35",
						"#1f4e7a",
						"#843c0a",
						"#525252",
						"#7e6000",
						"#203864",
						"#365624"
					]
				], zr = [
					"#c00000",
					"#fe0000",
					"#fdc101",
					"#ffff01",
					"#93d051",
					"#00b04e",
					"#01b0f1",
					"#0170c1",
					"#012060",
					"#7030a0"
				];
				function Hr(t) {
					var e = this;
					return a("td", "").child(a("div", "".concat(kt, "-color-palette-cell")).on("click.stop", function() {
						return e.change(t);
					}).css("background-color", t));
				}
				var Mr = function t() {
					var e, n, r, i = this;
					(function(t, e) {
						if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
					})(this, t), this.el = a("div", "".concat(kt, "-color-palette")), this.change = function() {};
					var o = a("table", "").children((e = a("tbody", "")).children.apply(e, [(n = a("tr", "".concat(kt, "-theme-color-placeholders"))).children.apply(n, Rr(Ir.map(function(t) {
						return Hr.call(i, t);
					})))].concat(Rr(Dr.map(function(t) {
						var e;
						return (e = a("tr", "".concat(kt, "-theme-colors"))).children.apply(e, Rr(t.map(function(t) {
							return Hr.call(i, t);
						})));
					})), [(r = a("tr", "".concat(kt, "-standard-colors"))).children.apply(r, Rr(zr.map(function(t) {
						return Hr.call(i, t);
					})))])));
					this.el.child(o);
				};
				function Nr(t) {
					return (Nr = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function Fr(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function Wr(t, e) {
					return !e || "object" !== Nr(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function Vr(t) {
					return (Vr = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function qr(t, e) {
					return (qr = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var Br = function(t) {
					function e(t, n) {
						var r;
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, e);
						var i = new Gt(t).css("height", "16px").css("border-bottom", "3px solid ".concat(n)), o = new Mr();
						return o.change = function(t) {
							r.setTitle(t), r.change(t);
						}, r = Wr(this, Vr(e).call(this, i, "auto", !1, "bottom-left", o.el));
					}
					var n, r, i;
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && qr(t, e);
					}(e, In), n = e, (r = [{
						key: "setTitle",
						value: function(t) {
							this.title.css("border-color", t), this.hide();
						}
					}]) && Fr(n.prototype, r), i && Fr(n, i), e;
				}();
				function Lr(t) {
					return (Lr = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function Ur(t) {
					return function(t) {
						if (Array.isArray(t)) {
							for (var e = 0, n = new Array(t.length); e < t.length; e++) n[e] = t[e];
							return n;
						}
					}(t) || function(t) {
						if (Symbol.iterator in Object(t) || "[object Arguments]" === Object.prototype.toString.call(t)) return Array.from(t);
					}(t) || function() {
						throw new TypeError("Invalid attempt to spread non-iterable instance");
					}();
				}
				function Yr(t, e) {
					return !e || "object" !== Lr(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function $r(t) {
					return ($r = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function Xr(t, e) {
					return (Xr = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var Zr = [
					["thin", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"50\" height=\"1\" style=\"user-select: none;\"><line x1=\"0\" y1=\"0.5\" x2=\"50\" y2=\"0.5\" stroke-width=\"1\" stroke=\"black\" style=\"user-select: none;\"></line></svg>"],
					["medium", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"50\" height=\"2\" style=\"user-select: none;\"><line x1=\"0\" y1=\"1.0\" x2=\"50\" y2=\"1.0\" stroke-width=\"2\" stroke=\"black\" style=\"user-select: none;\"></line></svg>"],
					["thick", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"50\" height=\"3\" style=\"user-select: none;\"><line x1=\"0\" y1=\"1.5\" x2=\"50\" y2=\"1.5\" stroke-width=\"3\" stroke=\"black\" style=\"user-select: none;\"></line></svg>"],
					["dashed", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"50\" height=\"1\" style=\"user-select: none;\"><line x1=\"0\" y1=\"0.5\" x2=\"50\" y2=\"0.5\" stroke-width=\"1\" stroke=\"black\" stroke-dasharray=\"2\" style=\"user-select: none;\"></line></svg>"],
					["dotted", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"50\" height=\"1\" style=\"user-select: none;\"><line x1=\"0\" y1=\"0.5\" x2=\"50\" y2=\"0.5\" stroke-width=\"1\" stroke=\"black\" stroke-dasharray=\"1\" style=\"user-select: none;\"></line></svg>"]
				], Kr = function(t) {
					function e(t) {
						var n, r;
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, e);
						var i = new Gt("line-type"), o = 0, l = Zr.map(function(e, n) {
							return a("div", "".concat(kt, "-item state ").concat(t === e[0] ? "checked" : "")).on("click", function() {
								l[o].toggle("checked"), l[n].toggle("checked"), o = n, r.hide(), r.change(e);
							}).child(a("div", "".concat(kt, "-line-type")).html(e[1]));
						});
						return r = Yr(this, (n = $r(e)).call.apply(n, [
							this,
							i,
							"auto",
							!1,
							"bottom-left"
						].concat(Ur(l))));
					}
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && Xr(t, e);
					}(e, In), e;
				}();
				function Jr(t) {
					return function(t) {
						if (Array.isArray(t)) {
							for (var e = 0, n = new Array(t.length); e < t.length; e++) n[e] = t[e];
							return n;
						}
					}(t) || function(t) {
						if (Symbol.iterator in Object(t) || "[object Arguments]" === Object.prototype.toString.call(t)) return Array.from(t);
					}(t) || function() {
						throw new TypeError("Invalid attempt to spread non-iterable instance");
					}();
				}
				function Gr(t, e) {
					return function(t) {
						if (Array.isArray(t)) return t;
					}(t) || function(t, e) {
						var n = [], r = !0, i = !1, o = void 0;
						try {
							for (var a, l = t[Symbol.iterator](); !(r = (a = l.next()).done) && (n.push(a.value), !e || n.length !== e); r = !0);
						} catch (t) {
							i = !0, o = t;
						} finally {
							try {
								r || null == l.return || l.return();
							} finally {
								if (i) throw o;
							}
						}
						return n;
					}(t, e) || function() {
						throw new TypeError("Invalid attempt to destructure non-iterable instance");
					}();
				}
				function Qr() {
					var t;
					return a("table", "").child((t = a("tbody", "")).children.apply(t, arguments));
				}
				function ti(t) {
					var e = this;
					return a("td", "").child(a("div", "".concat(kt, "-border-palette-cell")).child(new Gt("border-".concat(t))).on("click", function() {
						e.mode = t;
						var n = e.mode, r = e.style, i = e.color;
						e.change({
							mode: n,
							style: r,
							color: i
						});
					}));
				}
				var ei = function t() {
					var e, n, r = this;
					(function(t, e) {
						if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
					})(this, t), this.color = "#000", this.style = "thin", this.mode = "all", this.change = function() {}, this.ddColor = new Br("line-color", this.color), this.ddColor.change = function(t) {
						r.color = t;
					}, this.ddType = new Kr(this.style), this.ddType.change = function(t) {
						r.style = Gr(t, 1)[0];
					}, this.el = a("div", "".concat(kt, "-border-palette"));
					var i = Qr(a("tr", "").children(a("td", "".concat(kt, "-border-palette-left")).child(Qr((e = a("tr", "")).children.apply(e, Jr([
						"all",
						"inside",
						"horizontal",
						"vertical",
						"outside"
					].map(function(t) {
						return ti.call(r, t);
					}))), (n = a("tr", "")).children.apply(n, Jr([
						"left",
						"top",
						"right",
						"bottom",
						"none"
					].map(function(t) {
						return ti.call(r, t);
					}))))), a("td", "".concat(kt, "-border-palette-right")).children(a("div", "".concat(kt, "-toolbar-btn")).child(this.ddColor.el), a("div", "".concat(kt, "-toolbar-btn")).child(this.ddType.el))));
					this.el.child(i);
				};
				function ni(t) {
					return (ni = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function ri(t, e) {
					return !e || "object" !== ni(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function ii(t) {
					return (ii = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function oi(t, e) {
					return (oi = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var ai = function(t) {
					function e() {
						var t;
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, e);
						var n = new Gt("border-all"), r = new ei();
						return r.change = function(e) {
							t.change(e), t.hide();
						}, t = ri(this, ii(e).call(this, n, "auto", !1, "bottom-left", r.el));
					}
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && oi(t, e);
					}(e, In), e;
				}();
				function li(t) {
					return (li = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function ci(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function si(t, e) {
					return !e || "object" !== li(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function ui(t) {
					return (ui = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function fi(t, e) {
					return (fi = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var hi = function(t) {
					function e() {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), si(this, ui(e).call(this, "border"));
					}
					var n, r, i;
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && fi(t, e);
					}(e, _n), n = e, (r = [{
						key: "dropdown",
						value: function() {
							return new ai();
						}
					}]) && ci(n.prototype, r), i && ci(n, i), e;
				}();
				function pi(t) {
					return (pi = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function di(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function yi(t, e) {
					return !e || "object" !== pi(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function vi(t, e, n) {
					return (vi = "undefined" != typeof Reflect && Reflect.get ? Reflect.get : function(t, e, n) {
						var r = function(t, e) {
							for (; !Object.prototype.hasOwnProperty.call(t, e) && null !== (t = bi(t)););
							return t;
						}(t, e);
						if (r) {
							var i = Object.getOwnPropertyDescriptor(r, e);
							return i.get ? i.get.call(n) : i.value;
						}
					})(t, e, n || t);
				}
				function bi(t) {
					return (bi = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function gi(t, e) {
					return (gi = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var mi = function(t) {
					function e() {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), yi(this, bi(e).apply(this, arguments));
					}
					var n, r, i;
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && gi(t, e);
					}(e, wn), n = e, (r = [{
						key: "element",
						value: function() {
							var t = this;
							return vi(bi(e.prototype), "element", this).call(this).child(new Gt(this.tag)).on("click", function() {
								return t.change(t.tag);
							});
						}
					}, {
						key: "setState",
						value: function(t) {
							this.el.disabled(t);
						}
					}]) && di(n.prototype, r), i && di(n, i), e;
				}();
				function wi(t) {
					return (wi = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function ki(t, e) {
					return !e || "object" !== wi(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function Oi(t) {
					return (Oi = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function Si(t, e) {
					return (Si = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var xi = function(t) {
					function e() {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), ki(this, Oi(e).call(this, "clearformat"));
					}
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && Si(t, e);
					}(e, mi), e;
				}();
				function Ei(t) {
					return (Ei = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function ji(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function _i(t, e) {
					return !e || "object" !== Ei(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function Ci(t) {
					return (Ci = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function Ti(t, e) {
					return (Ti = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var Pi = function(t) {
					function e() {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), _i(this, Ci(e).call(this, "paintformat"));
					}
					var n, r, i;
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && Ti(t, e);
					}(e, or), n = e, (r = [{
						key: "setState",
						value: function() {}
					}]) && ji(n.prototype, r), i && ji(n, i), e;
				}();
				function Ai(t) {
					return (Ai = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function Ri(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function Ii(t, e) {
					return !e || "object" !== Ai(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function Di(t) {
					return (Di = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function zi(t, e) {
					return (zi = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var Hi = function(t) {
					function e(t) {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), Ii(this, Di(e).call(this, "color", void 0, t));
					}
					var n, r, i;
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && zi(t, e);
					}(e, _n), n = e, (r = [{
						key: "dropdown",
						value: function() {
							return new Br(this.tag, this.value);
						}
					}]) && Ri(n.prototype, r), i && Ri(n, i), e;
				}();
				function Mi(t) {
					return (Mi = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function Ni(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function Fi(t, e) {
					return !e || "object" !== Mi(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function Wi(t) {
					return (Wi = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function Vi(t, e) {
					return (Vi = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var qi = function(t) {
					function e(t) {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), Fi(this, Wi(e).call(this, "bgcolor", void 0, t));
					}
					var n, r, i;
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && Vi(t, e);
					}(e, _n), n = e, (r = [{
						key: "dropdown",
						value: function() {
							return new Br(this.tag, this.value);
						}
					}]) && Ni(n.prototype, r), i && Ni(n, i), e;
				}();
				function Bi(t) {
					return (Bi = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function Li(t) {
					return function(t) {
						if (Array.isArray(t)) {
							for (var e = 0, n = new Array(t.length); e < t.length; e++) n[e] = t[e];
							return n;
						}
					}(t) || function(t) {
						if (Symbol.iterator in Object(t) || "[object Arguments]" === Object.prototype.toString.call(t)) return Array.from(t);
					}(t) || function() {
						throw new TypeError("Invalid attempt to spread non-iterable instance");
					}();
				}
				function Ui(t, e) {
					return !e || "object" !== Bi(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function Yi(t) {
					return (Yi = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function $i(t, e) {
					return ($i = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var Xi = function(t) {
					function e() {
						var t, n;
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, e);
						var r = Pe.map(function(t) {
							return a("div", "".concat(kt, "-item")).on("click", function() {
								n.setTitle("".concat(t.pt)), n.change(t);
							}).child("".concat(t.pt));
						});
						return n = Ui(this, (t = Yi(e)).call.apply(t, [
							this,
							"10",
							"60px",
							!0,
							"bottom-left"
						].concat(Li(r))));
					}
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && $i(t, e);
					}(e, In), e;
				}();
				function Zi(t) {
					return (Zi = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function Ki(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function Ji(t, e) {
					return !e || "object" !== Zi(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function Gi(t) {
					return (Gi = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function Qi(t, e) {
					return (Qi = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var to = function(t) {
					function e() {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), Ji(this, Gi(e).call(this, "font-size"));
					}
					var n, r, i;
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && Qi(t, e);
					}(e, _n), n = e, (r = [{
						key: "getValue",
						value: function(t) {
							return t.pt;
						}
					}, {
						key: "dropdown",
						value: function() {
							return new Xi();
						}
					}]) && Ki(n.prototype, r), i && Ki(n, i), e;
				}();
				function eo(t) {
					return (eo = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function no(t) {
					return function(t) {
						if (Array.isArray(t)) {
							for (var e = 0, n = new Array(t.length); e < t.length; e++) n[e] = t[e];
							return n;
						}
					}(t) || function(t) {
						if (Symbol.iterator in Object(t) || "[object Arguments]" === Object.prototype.toString.call(t)) return Array.from(t);
					}(t) || function() {
						throw new TypeError("Invalid attempt to spread non-iterable instance");
					}();
				}
				function ro(t, e) {
					return !e || "object" !== eo(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function io(t) {
					return (io = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function oo(t, e) {
					return (oo = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var ao = function(t) {
					function e() {
						var t, n;
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, e);
						var r = Te.map(function(t) {
							return a("div", "".concat(kt, "-item")).on("click", function() {
								n.setTitle(t.title), n.change(t);
							}).child(t.title);
						});
						return n = ro(this, (t = io(e)).call.apply(t, [
							this,
							Te[0].title,
							"160px",
							!0,
							"bottom-left"
						].concat(no(r))));
					}
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && oo(t, e);
					}(e, In), e;
				}();
				function lo(t) {
					return (lo = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function co(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function so(t, e) {
					return !e || "object" !== lo(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function uo(t) {
					return (uo = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function fo(t, e) {
					return (fo = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var ho = function(t) {
					function e() {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), so(this, uo(e).call(this, "font-name"));
					}
					var n, r, i;
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && fo(t, e);
					}(e, _n), n = e, (r = [{
						key: "getValue",
						value: function(t) {
							return t.key;
						}
					}, {
						key: "dropdown",
						value: function() {
							return new ao();
						}
					}]) && co(n.prototype, r), i && co(n, i), e;
				}();
				function po(t) {
					return (po = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function yo(t) {
					return function(t) {
						if (Array.isArray(t)) {
							for (var e = 0, n = new Array(t.length); e < t.length; e++) n[e] = t[e];
							return n;
						}
					}(t) || function(t) {
						if (Symbol.iterator in Object(t) || "[object Arguments]" === Object.prototype.toString.call(t)) return Array.from(t);
					}(t) || function() {
						throw new TypeError("Invalid attempt to spread non-iterable instance");
					}();
				}
				function vo(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function bo(t, e) {
					return !e || "object" !== po(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function go(t) {
					return (go = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function mo(t, e) {
					return (mo = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var wo = function(t) {
					function e() {
						var t, n;
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, e);
						var r = Ye.slice(0);
						return r.splice(2, 0, { key: "divider" }), r.splice(8, 0, { key: "divider" }), r = r.map(function(t) {
							var e = a("div", "".concat(kt, "-item"));
							return "divider" === t.key ? e.addClass("divider") : (e.child(t.title()).on("click", function() {
								n.setTitle(t.title()), n.change(t);
							}), t.label && e.child(a("div", "label").html(t.label))), e;
						}), n = bo(this, (t = go(e)).call.apply(t, [
							this,
							"Normal",
							"220px",
							!0,
							"bottom-left"
						].concat(yo(r))));
					}
					var n, r, i;
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && mo(t, e);
					}(e, In), n = e, (r = [{
						key: "setTitle",
						value: function(t) {
							for (var e = 0; e < Ye.length; e += 1) Ye[e].key === t && this.title.html(Ye[e].title());
							this.hide();
						}
					}]) && vo(n.prototype, r), i && vo(n, i), e;
				}();
				function ko(t) {
					return (ko = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function Oo(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function So(t, e) {
					return !e || "object" !== ko(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function xo(t) {
					return (xo = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function Eo(t, e) {
					return (Eo = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var jo = function(t) {
					function e() {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), So(this, xo(e).call(this, "format"));
					}
					var n, r, i;
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && Eo(t, e);
					}(e, _n), n = e, (r = [{
						key: "getValue",
						value: function(t) {
							return t.key;
						}
					}, {
						key: "dropdown",
						value: function() {
							return new wo();
						}
					}]) && Oo(n.prototype, r), i && Oo(n, i), e;
				}();
				function _o(t) {
					return (_o = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function Co(t) {
					return function(t) {
						if (Array.isArray(t)) {
							for (var e = 0, n = new Array(t.length); e < t.length; e++) n[e] = t[e];
							return n;
						}
					}(t) || function(t) {
						if (Symbol.iterator in Object(t) || "[object Arguments]" === Object.prototype.toString.call(t)) return Array.from(t);
					}(t) || function() {
						throw new TypeError("Invalid attempt to spread non-iterable instance");
					}();
				}
				function To(t, e) {
					return !e || "object" !== _o(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function Po(t) {
					return (Po = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function Ao(t, e) {
					return (Ao = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var Ro = function(t) {
					function e() {
						var t, n;
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, e);
						var r = Ne.map(function(t) {
							return a("div", "".concat(kt, "-item")).on("click", function() {
								n.hide(), n.change(t);
							}).child(t.key);
						});
						return n = To(this, (t = Po(e)).call.apply(t, [
							this,
							new Gt("formula"),
							"180px",
							!0,
							"bottom-left"
						].concat(Co(r))));
					}
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && Ao(t, e);
					}(e, In), e;
				}();
				function Io(t) {
					return (Io = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function Do(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function zo(t, e) {
					return !e || "object" !== Io(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function Ho(t) {
					return (Ho = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function Mo(t, e) {
					return (Mo = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var No = function(t) {
					function e() {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), zo(this, Ho(e).call(this, "formula"));
					}
					var n, r, i;
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && Mo(t, e);
					}(e, _n), n = e, (r = [{
						key: "getValue",
						value: function(t) {
							return t.key;
						}
					}, {
						key: "dropdown",
						value: function() {
							return new Ro();
						}
					}]) && Do(n.prototype, r), i && Do(n, i), e;
				}();
				function Fo(t) {
					return (Fo = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function Wo(t, e) {
					return !e || "object" !== Fo(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function Vo(t) {
					return (Vo = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function qo(t, e) {
					return (qo = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var Bo = function(t) {
					function e() {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), Wo(this, Vo(e).call(this, "freeze"));
					}
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && qo(t, e);
					}(e, or), e;
				}();
				function Lo(t) {
					return (Lo = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function Uo(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function Yo(t, e) {
					return !e || "object" !== Lo(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function $o(t) {
					return ($o = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function Xo(t, e) {
					return (Xo = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var Zo = function(t) {
					function e() {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), Yo(this, $o(e).call(this, "merge"));
					}
					var n, r, i;
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && Xo(t, e);
					}(e, or), n = e, (r = [{
						key: "setState",
						value: function(t, e) {
							this.el.active(t).disabled(e);
						}
					}]) && Uo(n.prototype, r), i && Uo(n, i), e;
				}();
				function Ko(t) {
					return (Ko = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function Jo(t, e) {
					return !e || "object" !== Ko(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function Go(t) {
					return (Go = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function Qo(t, e) {
					return (Qo = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var ta = function(t) {
					function e() {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), Jo(this, Go(e).call(this, "redo", "Ctrl+Y"));
					}
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && Qo(t, e);
					}(e, mi), e;
				}();
				function ea(t) {
					return (ea = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function na(t, e) {
					return !e || "object" !== ea(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function ra(t) {
					return (ra = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function ia(t, e) {
					return (ia = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var oa = function(t) {
					function e() {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), na(this, ra(e).call(this, "undo", "Ctrl+Z"));
					}
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && ia(t, e);
					}(e, mi), e;
				}();
				function aa(t) {
					return (aa = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function la(t, e) {
					return !e || "object" !== aa(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function ca(t) {
					return (ca = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function sa(t, e) {
					return (sa = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var ua = function(t) {
					function e() {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), la(this, ca(e).call(this, "print", "Ctrl+P"));
					}
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && sa(t, e);
					}(e, mi), e;
				}();
				function fa(t) {
					return (fa = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function ha(t, e) {
					return !e || "object" !== fa(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function pa(t) {
					return (pa = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function da(t, e) {
					return (da = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var ya = function(t) {
					function e() {
						return function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						}(this, e), ha(this, pa(e).call(this, "textwrap"));
					}
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && da(t, e);
					}(e, or), e;
				}();
				function va(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function ba(t) {
					return (ba = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function ga(t, e) {
					if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
				}
				function ma(t, e) {
					return !e || "object" !== ba(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function wa(t) {
					return (wa = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function ka(t, e) {
					if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
					t.prototype = Object.create(e && e.prototype, { constructor: {
						value: t,
						writable: !0,
						configurable: !0
					} }), e && Oa(t, e);
				}
				function Oa(t, e) {
					return (Oa = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var Sa = function(t) {
					function e() {
						var t;
						ga(this, e);
						var n = new Gt("ellipsis"), r = a("div", "".concat(kt, "-toolbar-more"));
						return (t = ma(this, wa(e).call(this, n, "auto", !1, "bottom-right", r))).moreBtns = r, t.contentEl.css("max-width", "420px"), t;
					}
					return ka(e, In), e;
				}(), xa = function(t) {
					function e() {
						var t;
						return ga(this, e), (t = ma(this, wa(e).call(this, "more"))).el.hide(), t;
					}
					var n, r, i;
					return ka(e, _n), n = e, (r = [
						{
							key: "dropdown",
							value: function() {
								return new Sa();
							}
						},
						{
							key: "show",
							value: function() {
								this.el.show();
							}
						},
						{
							key: "hide",
							value: function() {
								this.el.hide();
							}
						}
					]) && va(n.prototype, r), i && va(n, i), e;
				}();
				function Ea(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function ja(t, e) {
					return function(t) {
						if (Array.isArray(t)) return t;
					}(t) || function(t, e) {
						var n = [], r = !0, i = !1, o = void 0;
						try {
							for (var a, l = t[Symbol.iterator](); !(r = (a = l.next()).done) && (n.push(a.value), !e || n.length !== e); r = !0);
						} catch (t) {
							i = !0, o = t;
						} finally {
							try {
								r || null == l.return || l.return();
							} finally {
								if (i) throw o;
							}
						}
						return n;
					}(t, e) || function() {
						throw new TypeError("Invalid attempt to destructure non-iterable instance");
					}();
				}
				function _a() {
					return a("div", "".concat(kt, "-toolbar-divider"));
				}
				function Ca() {
					var t, e, n = this.el, r = this.btns, i = this.moreEl, o = this.btns2, a = i.dd, l = a.moreBtns, c = a.contentEl;
					n.css("width", "".concat(this.widthFn() - 60, "px"));
					var s = n.box(), u = 160, f = 12, h = [], p = [];
					o.forEach(function(t, e) {
						var n = ja(t, 2), r = n[0], i = n[1];
						u += i, e === o.length - 1 || u < s.width ? h.push(r) : (f += i, p.push(r));
					}), (t = r.html("")).children.apply(t, h), (e = l.html("")).children.apply(e, p), c.css("width", "".concat(f, "px")), p.length > 0 ? i.show() : i.hide();
				}
				var Ta = function() {
					function t(e, n) {
						var r = this, i = arguments.length > 2 && void 0 !== arguments[2] && arguments[2];
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.data = e, this.change = function() {}, this.widthFn = n, this.isHide = i;
						var o = e.defaultStyle();
						this.items = [
							[
								this.undoEl = new oa(),
								this.redoEl = new ta(),
								new ua(),
								this.paintformatEl = new Pi(),
								this.clearformatEl = new xi()
							],
							_a(),
							[this.formatEl = new jo()],
							_a(),
							[this.fontEl = new ho(), this.fontSizeEl = new to()],
							_a(),
							[
								this.boldEl = new vr(),
								this.italicEl = new kr(),
								this.underlineEl = new Ar(),
								this.strikeEl = new jr(),
								this.textColorEl = new Hi(o.color)
							],
							_a(),
							[
								this.fillColorEl = new qi(o.bgcolor),
								this.borderEl = new hi(),
								this.mergeEl = new Zo()
							],
							_a(),
							[
								this.alignEl = new Yn(o.align),
								this.valignEl = new Gn(o.valign),
								this.textwrapEl = new ya()
							],
							_a(),
							[
								this.freezeEl = new Bo(),
								this.autofilterEl = new fr(),
								this.formulaEl = new No(),
								this.moreEl = new xa()
							]
						], this.el = a("div", "".concat(kt, "-toolbar")), this.btns = a("div", "".concat(kt, "-toolbar-btns")), this.items.forEach(function(t) {
							Array.isArray(t) ? t.forEach(function(t) {
								r.btns.child(t.el), t.change = function() {
									r.change.apply(r, arguments);
								};
							}) : r.btns.child(t.el);
						}), this.el.child(this.btns), i ? this.el.hide() : (this.reset(), setTimeout(function() {
							(function() {
								var t = this;
								this.btns2 = [], this.items.forEach(function(e) {
									if (Array.isArray(e)) e.forEach(function(e) {
										var n = e.el, r = n.box(), i = n.computedStyle(), o = i.marginLeft, a = i.marginRight;
										t.btns2.push([n, r.width + parseInt(o, 10) + parseInt(a, 10)]);
									});
									else {
										var n = e.box(), r = e.computedStyle(), i = r.marginLeft, o = r.marginRight;
										t.btns2.push([e, n.width + parseInt(i, 10) + parseInt(o, 10)]);
									}
								});
							}).call(r), Ca.call(r);
						}, 0), yt(window, "resize", function() {
							Ca.call(r);
						}));
					}
					var e = t, n, r;
					return (n = [
						{
							key: "paintformatActive",
							value: function() {
								return this.paintformatEl.active();
							}
						},
						{
							key: "paintformatToggle",
							value: function() {
								this.paintformatEl.toggle();
							}
						},
						{
							key: "trigger",
							value: function(t) {
								this["".concat(t, "El")].click();
							}
						},
						{
							key: "resetData",
							value: function(t) {
								this.data = t, this.reset();
							}
						},
						{
							key: "reset",
							value: function() {
								if (!this.isHide) {
									var t = this.data, e = t.getSelectedCellStyle();
									this.undoEl.setState(!t.canUndo()), this.redoEl.setState(!t.canRedo()), this.mergeEl.setState(t.canUnmerge(), !t.selector.multiple()), this.autofilterEl.setState(!t.canAutofilter());
									var n = e.font, r = e.format;
									this.formatEl.setState(r), this.fontEl.setState(n.name), this.fontSizeEl.setState(n.size), this.boldEl.setState(n.bold), this.italicEl.setState(n.italic), this.underlineEl.setState(e.underline), this.strikeEl.setState(e.strike), this.textColorEl.setState(e.color), this.fillColorEl.setState(e.bgcolor), this.alignEl.setState(e.align), this.valignEl.setState(e.valign), this.textwrapEl.setState(e.textwrap), this.freezeEl.setState(t.freezeIsActive());
								}
							}
						}
					]) && Ea(e.prototype, n), r && Ea(e, r), t;
				}();
				function Pa(t) {
					return function(t) {
						if (Array.isArray(t)) {
							for (var e = 0, n = new Array(t.length); e < t.length; e++) n[e] = t[e];
							return n;
						}
					}(t) || function(t) {
						if (Symbol.iterator in Object(t) || "[object Arguments]" === Object.prototype.toString.call(t)) return Array.from(t);
					}(t) || function() {
						throw new TypeError("Invalid attempt to spread non-iterable instance");
					}();
				}
				function Aa(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				var Ra = function() {
					function t(e, n) {
						var r, i = this, o = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : "600px";
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.title = e, this.el = a("div", "".concat(kt, "-modal")).css("width", o).children(a("div", "".concat(kt, "-modal-header")).children(new Gt("close").on("click.stop", function() {
							return i.hide();
						}), this.title), (r = a("div", "".concat(kt, "-modal-content"))).children.apply(r, Pa(n))).hide();
					}
					var e = t, n, r;
					return (n = [{
						key: "show",
						value: function() {
							var t = this;
							this.dimmer = a("div", "".concat(kt, "-dimmer active")), document.body.appendChild(this.dimmer.el);
							var e = this.el.show().box(), n = e.width, r = e.height, i = document.documentElement, o = i.clientHeight, l = i.clientWidth;
							this.el.offset({
								left: (l - n) / 2,
								top: (o - r) / 3
							}), window.xkeydownEsc = function(e) {
								27 === e.keyCode && t.hide();
							}, yt(window, "keydown", window.xkeydownEsc);
						}
					}, {
						key: "hide",
						value: function() {
							this.el.hide(), document.body.removeChild(this.dimmer.el), vt(window, "keydown", window.xkeydownEsc), delete window.xkeydownEsc;
						}
					}]) && Aa(e.prototype, n), r && Aa(e, r), t;
				}();
				function Ia(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				var Da = function() {
					function t(e, n) {
						var r = this;
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.vchange = function() {}, this.el = a("div", "".concat(kt, "-form-input")), this.input = a("input", "").css("width", e).on("input", function(t) {
							return r.vchange(t);
						}).attr("placeholder", n), this.el.child(this.input);
					}
					var e = t, n, r;
					return (n = [
						{
							key: "focus",
							value: function() {
								var t = this;
								setTimeout(function() {
									t.input.el.focus();
								}, 10);
							}
						},
						{
							key: "hint",
							value: function(t) {
								this.input.attr("placeholder", t);
							}
						},
						{
							key: "val",
							value: function(t) {
								return this.input.val(t);
							}
						}
					]) && Ia(e.prototype, n), r && Ia(e, r), t;
				}();
				function za(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				var Ha = function() {
					function t(e, n, r) {
						var i = this, o = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : function(t) {
							return t;
						}, l = arguments.length > 4 && void 0 !== arguments[4] ? arguments[4] : function() {};
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.key = e, this.getTitle = o, this.vchange = function() {}, this.el = a("div", "".concat(kt, "-form-select")), this.suggest = new Yt(n.map(function(t) {
							return {
								key: t,
								title: i.getTitle(t)
							};
						}), function(t) {
							i.itemClick(t.key), l(t.key), i.vchange(t.key);
						}, r, this.el), this.el.children(this.itemEl = a("div", "input-text").html(this.getTitle(e)), this.suggest.el).on("click", function() {
							return i.show();
						});
					}
					var e = t, n, r;
					return (n = [
						{
							key: "show",
							value: function() {
								this.suggest.search("");
							}
						},
						{
							key: "itemClick",
							value: function(t) {
								this.key = t, this.itemEl.html(this.getTitle(t));
							}
						},
						{
							key: "val",
							value: function(t) {
								return void 0 !== t ? (this.key = t, this.itemEl.html(this.getTitle(t)), this) : this.key;
							}
						}
					]) && za(e.prototype, n), r && za(e, r), t;
				}();
				function Ma(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				var Na = {
					number: /(^\d+$)|(^\d+(\.\d{0,4})?$)/,
					date: /^\d{4}-\d{1,2}-\d{1,2}$/
				}, Fa = function() {
					function t(e, n, r, i) {
						var o = this;
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.label = "", this.rule = n, r && (this.label = a("label", "label").css("width", "".concat(i, "px")).html(r)), this.tip = a("div", "tip").child("tip").hide(), this.input = e, this.input.vchange = function() {
							return o.validate();
						}, this.el = a("div", "".concat(kt, "-form-field")).children(this.label, e.el, this.tip);
					}
					var e = t, n, r;
					return (n = [
						{
							key: "isShow",
							value: function() {
								return "none" !== this.el.css("display");
							}
						},
						{
							key: "show",
							value: function() {
								this.el.show();
							}
						},
						{
							key: "hide",
							value: function() {
								return this.el.hide(), this;
							}
						},
						{
							key: "val",
							value: function(t) {
								return this.input.val(t);
							}
						},
						{
							key: "hint",
							value: function(t) {
								this.input.hint(t);
							}
						},
						{
							key: "validate",
							value: function() {
								var t = this.input, e = this.rule, n = this.tip, r = this.el, i = t.val();
								if (e.required && /^\s*$/.test(i)) return n.html(L("validation.required")), r.addClass("error"), !1;
								if ((e.type || e.pattern) && !(e.pattern || Na[e.type]).test(i)) return n.html(L("validation.notMatch")), r.addClass("error"), !1;
								return r.removeClass("error"), !0;
							}
						}
					]) && Ma(e.prototype, n), r && Ma(e, r), t;
				}();
				function Wa(t) {
					return (Wa = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function Va(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function qa(t, e) {
					return !e || "object" !== Wa(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function Ba(t) {
					return (Ba = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function La(t, e) {
					return (La = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var Ua = 100, Ya = function(t) {
					function e() {
						var t;
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, e);
						var n = new Fa(new Ha("cell", ["cell"], "100%", function(t) {
							return L("dataValidation.modeType.".concat(t));
						}), { required: !0 }, "".concat(L("dataValidation.range"), ":"), Ua), r = new Fa(new Da("120px", "E3 or E3:F12"), {
							required: !0,
							pattern: /^([A-Z]{1,2}[1-9]\d*)(:[A-Z]{1,2}[1-9]\d*)?$/
						}), i = new Fa(new Ha("list", [
							"list",
							"number",
							"date",
							"phone",
							"email"
						], "100%", function(t) {
							return L("dataValidation.type.".concat(t));
						}, function(e) {
							return t.criteriaSelected(e);
						}), { required: !0 }, "".concat(L("dataValidation.criteria"), ":"), Ua), o = new Fa(new Ha("be", [
							"be",
							"nbe",
							"eq",
							"neq",
							"lt",
							"lte",
							"gt",
							"gte"
						], "160px", function(t) {
							return L("dataValidation.operator.".concat(t));
						}, function(e) {
							return t.criteriaOperatorSelected(e);
						}), { required: !0 }).hide(), l = new Fa(new Da("70px", "10"), { required: !0 }).hide(), c = new Fa(new Da("70px", "100"), {
							required: !0,
							type: "number"
						}).hide(), s = new Fa(new Da("120px", "a,b,c"), { required: !0 }), u = new Fa(new Da("70px", "10"), {
							required: !0,
							type: "number"
						}).hide();
						return (t = qa(this, Ba(e).call(this, L("contextmenu.validation"), [
							a("div", "".concat(kt, "-form-fields")).children(n.el, r.el),
							a("div", "".concat(kt, "-form-fields")).children(i.el, o.el, l.el, c.el, u.el, s.el),
							a("div", "".concat(kt, "-buttons")).children(new ve("cancel").on("click", function() {
								return t.btnClick("cancel");
							}), new ve("remove").on("click", function() {
								return t.btnClick("remove");
							}), new ve("save", "primary").on("click", function() {
								return t.btnClick("save");
							}))
						]))).mf = n, t.rf = r, t.cf = i, t.of = o, t.minvf = l, t.maxvf = c, t.vf = u, t.svf = s, t.change = function() {}, t;
					}
					var n, r, i;
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && La(t, e);
					}(e, Ra), n = e, (r = [
						{
							key: "showVf",
							value: function(t) {
								var e = "date" === t ? "2018-11-12" : "10", n = this.vf;
								n.input.hint(e), n.show();
							}
						},
						{
							key: "criteriaSelected",
							value: function(t) {
								var e = this.of, n = this.minvf, r = this.maxvf, i = this.vf, o = this.svf;
								"date" === t || "number" === t ? (e.show(), n.rule.type = t, r.rule.type = t, "date" === t ? (n.hint("2018-11-12"), r.hint("2019-11-12")) : (n.hint("10"), r.hint("100")), n.show(), r.show(), i.hide(), o.hide()) : ("list" === t ? o.show() : o.hide(), i.hide(), e.hide(), n.hide(), r.hide());
							}
						},
						{
							key: "criteriaOperatorSelected",
							value: function(t) {
								if (t) {
									var e = this.minvf, n = this.maxvf, r = this.vf;
									if ("be" === t || "nbe" === t) e.show(), n.show(), r.hide();
									else {
										var i = this.cf.val();
										r.rule.type = i, "date" === i ? r.hint("2018-11-12") : r.hint("10"), r.show(), e.hide(), n.hide();
									}
								}
							}
						},
						{
							key: "btnClick",
							value: function(t) {
								if ("cancel" === t) this.hide();
								else if ("remove" === t) this.change("remove"), this.hide();
								else if ("save" === t) {
									for (var e = [
										"mf",
										"rf",
										"cf",
										"of",
										"svf",
										"vf",
										"minvf",
										"maxvf"
									], n = 0; n < e.length; n += 1) {
										var r = this[e[n]];
										if (r.isShow() && !r.validate()) return;
									}
									var i = this.mf.val(), o = this.rf.val(), a = this.cf.val(), l = this.of.val(), c = this.svf.val();
									"number" !== a && "date" !== a || (c = "be" === l || "nbe" === l ? [this.minvf.val(), this.maxvf.val()] : this.vf.val()), this.change("save", i, o, {
										type: a,
										operator: l,
										required: !1,
										value: c
									}), this.hide();
								}
							}
						},
						{
							key: "setValue",
							value: function(t) {
								if (t) {
									var e = this.mf, n = this.rf, r = this.cf, i = this.of, o = this.svf, a = this.vf, l = this.minvf, c = this.maxvf, s = t.mode, u = t.ref, f = t.validator || { type: "list" }, h = f.type, p = f.operator, d = f.value;
									e.val(s || "cell"), n.val(u), r.val(h), i.val(p), Array.isArray(d) ? (l.val(d[0]), c.val(d[1])) : (o.val(d || ""), a.val(d || "")), this.criteriaSelected(h), this.criteriaOperatorSelected(p);
								}
								this.show();
							}
						}
					]) && Va(n.prototype, r), i && Va(n, i), e;
				}();
				function $a(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function Xa(t) {
					return a("div", "".concat(kt, "-item ").concat(t));
				}
				function Za(t) {
					var e = this;
					return Xa("state").child(L("sort.".concat(t))).on("click.stop", function() {
						return e.itemClick(t);
					});
				}
				function Ka() {
					var t = this.filterhEl, e = this.filterValues, n = this.values;
					t.html("".concat(e.length, " / ").concat(n.length)), t.checked(e.length === n.length);
				}
				var Ja = function() {
					function t() {
						var e = this;
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.filterbEl = a("div", "".concat(kt, "-body")), this.filterhEl = a("div", "".concat(kt, "-header state")).on("click.stop", function() {
							return e.filterClick(0, "all");
						}), this.el = a("div", "".concat(kt, "-sort-filter")).children(this.sortAscEl = Za.call(this, "asc"), this.sortDescEl = Za.call(this, "desc"), Xa("divider"), a("div", "".concat(kt, "-filter")).children(this.filterhEl, this.filterbEl), a("div", "".concat(kt, "-buttons")).children(new ve("cancel").on("click", function() {
							return e.btnClick("cancel");
						}), new ve("ok", "primary").on("click", function() {
							return e.btnClick("ok");
						}))).hide(), this.ci = null, this.sortDesc = null, this.values = null, this.filterValues = [];
					}
					var e = t, n, r;
					return (n = [
						{
							key: "btnClick",
							value: function(t) {
								if ("ok" === t) {
									var e = this.ci, n = this.sort, r = this.filterValues;
									this.ok && this.ok(e, n, "in", r);
								}
								this.hide();
							}
						},
						{
							key: "itemClick",
							value: function(t) {
								this.sort = t;
								var e = this.sortAscEl, n = this.sortDescEl;
								e.checked("asc" === t), n.checked("desc" === t);
							}
						},
						{
							key: "filterClick",
							value: function(t, e) {
								var n = this.filterbEl, r = this.filterValues, i = this.values, o = n.children();
								"all" === e ? o.length === r.length ? (this.filterValues = [], o.forEach(function(t) {
									return a(t).checked(!1);
								})) : (this.filterValues = Array.from(i), o.forEach(function(t) {
									return a(t).checked(!0);
								})) : a(o[t]).toggle("checked") ? r.push(e) : r.splice(r.findIndex(function(t) {
									return t === e;
								}), 1);
								Ka.call(this);
							}
						},
						{
							key: "set",
							value: function(t, e, n, r) {
								this.ci = t;
								var i = this.sortAscEl, o = this.sortDescEl;
								null !== r ? (this.sort = r.order, i.checked(r.asc()), o.checked(r.desc())) : (this.sortDesc = null, i.checked(!1), o.checked(!1)), this.values = Object.keys(e), this.filterValues = n ? Array.from(n.value) : Object.keys(e), function(t) {
									var e = this, n = this.filterbEl, r = this.filterValues;
									n.html(""), Object.keys(t).forEach(function(i, o) {
										var l = t[i], c = r.includes(i) ? "checked" : "";
										n.child(a("div", "".concat(kt, "-item state ").concat(c)).on("click.stop", function() {
											return e.filterClick(o, i);
										}).children("" === i ? L("filter.empty") : i, a("div", "label").html("(".concat(l, ")"))));
									});
								}.call(this, e, n), Ka.call(this);
							}
						},
						{
							key: "setOffset",
							value: function(t) {
								var e = this;
								this.el.offset(t).show();
								var n = 1;
								gt(this.el, function() {
									n <= 0 && e.hide(), n -= 1;
								});
							}
						},
						{
							key: "show",
							value: function() {
								this.el.show();
							}
						},
						{
							key: "hide",
							value: function() {
								this.el.hide(), bt(this.el);
							}
						}
					]) && $a(e.prototype, n), r && $a(e, r), t;
				}();
				function Ga(t, e) {
					var n = a("div", "".concat(kt, "-toast")), r = a("div", "".concat(kt, "-dimmer active"));
					n.children(a("div", "".concat(kt, "-toast-header")).children(new Gt("close").on("click.stop", function() {
						document.body.removeChild(n.el), document.body.removeChild(r.el);
					}), t), a("div", "".concat(kt, "-toast-content")).html(e)), document.body.appendChild(n.el), document.body.appendChild(r.el);
					var i = n.box(), o = i.width, l = i.height, c = document.documentElement, s = c.clientHeight, u = c.clientWidth;
					n.offset({
						left: (u - o) / 2,
						top: (s - l) / 3
					});
				}
				function Qa(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function tl(t, e) {
					return function(t) {
						if (Array.isArray(t)) return t;
					}(t) || function(t, e) {
						var n = [], r = !0, i = !1, o = void 0;
						try {
							for (var a, l = t[Symbol.iterator](); !(r = (a = l.next()).done) && (n.push(a.value), !e || n.length !== e); r = !0);
						} catch (t) {
							i = !0, o = t;
						} finally {
							try {
								r || null == l.return || l.return();
							} finally {
								if (i) throw o;
							}
						}
						return n;
					}(t, e) || function() {
						throw new TypeError("Invalid attempt to destructure non-iterable instance");
					}();
				}
				function el(t, e) {
					var n, r = this;
					return function() {
						for (var i = r, o = arguments.length, a = new Array(o), l = 0; l < o; l++) a[l] = arguments[l];
						var c = a;
						n || (n = setTimeout(function() {
							n = null, t.apply(i, c);
						}, e));
					};
				}
				function nl(t, e, n) {
					var r = !(arguments.length > 3 && void 0 !== arguments[3]) || arguments[3], i = arguments.length > 4 && void 0 !== arguments[4] && arguments[4];
					if (-1 !== e || -1 !== n) {
						var o = this.table, a = this.selector, l = this.toolbar, c = this.data;
						this.contextMenu.setMode(-1 === e || -1 === n ? "row-col" : "range");
						var s = c.getCell(e, n);
						t ? (a.setEnd(e, n, i), this.trigger("cells-selected", s, a.range)) : (a.set(e, n, r), this.trigger("cell-selected", s, e, n)), l.reset(), o.render();
					}
				}
				function rl(t, e) {
					var n = this.selector, r = this.data, i = r.rows, o = r.cols, a = tl(n.indexes, 2), l = a[0], c = a[1], s = n.range, u = s.eri, f = s.eci;
					if (t) {
						var h = tl(n.moveIndexes, 2);
						l = h[0], c = h[1];
					}
					"left" === e ? c > 0 && (c -= 1) : "right" === e ? (f !== c && (c = f), c < o.len - 1 && (c += 1)) : "up" === e ? l > 0 && (l -= 1) : "down" === e ? (u !== l && (l = u), l < i.len - 1 && (l += 1)) : "row-first" === e ? c = 0 : "row-last" === e ? c = o.len - 1 : "col-first" === e ? l = 0 : "col-last" === e && (l = i.len - 1), t && (n.moveIndexes = [l, c]), nl.call(this, t, l, c), function() {
						var t = this.data, e = this.verticalScrollbar, n = this.horizontalScrollbar, r = t.getSelectedRect(), i = r.l, o = r.t, a = r.left, l = r.top, c = r.width, s = r.height, u = this.getTableOffset();
						if (Math.abs(a) + c > u.width) n.move({ left: i + c - u.width });
						else {
							var f = t.freezeTotalWidth();
							a < f && n.move({ left: i - 1 - f });
						}
						if (Math.abs(l) + s > u.height) e.move({ top: o + s - u.height - 1 });
						else {
							var h = t.freezeTotalHeight();
							l < h && e.move({ top: o - 1 - h });
						}
					}.call(this);
				}
				function il() {
					var t = this.data, e = this.verticalScrollbar, n = this.getTableOffset().height, r = t.exceptRowTotalHeight(0, -1);
					e.set(n, t.rows.totalHeight() - r);
				}
				function ol() {
					var t = this.data, e = this.horizontalScrollbar, n = this.getTableOffset().width;
					t && e.set(n, t.cols.totalWidth());
				}
				function al() {
					var t = this.tableEl, e = this.overlayerEl, n = this.overlayerCEl, r = this.table, i = this.toolbar, o = this.selector, a = this.el, l = this.getTableOffset(), c = this.getRect();
					t.attr(c), e.offset(c), n.offset(l), a.css("width", "".concat(c.width, "px")), il.call(this), ol.call(this), function() {
						var t = this.selector, e = this.data, n = this.editor, r = tl(e.freeze, 2), i = r[0], o = r[1];
						if (i > 0 || o > 0) {
							var a = e.freezeTotalWidth(), l = e.freezeTotalHeight();
							n.setFreezeLengths(a, l);
						}
						t.resetAreaOffset();
					}.call(this), r.render(), i.reset(), o.reset();
				}
				function ll() {
					var t = this.data, e = this.selector;
					t.clearClipboard(), e.hideClipboard();
				}
				function cl() {
					var t = this.data, e = this.selector;
					t.copy(), t.copyToSystemClipboard(), e.showClipboard();
				}
				function sl() {
					var t = this.data, e = this.selector;
					t.cut(), e.showClipboard();
				}
				function ul(t, e) {
					var n = this.data;
					if ("read" !== n.settings.mode) {
						if (n.paste(t, function(t) {
							return Ga("Tip", t);
						})) al.call(this);
						else if (e) {
							var r = e.clipboardData.getData("text/plain");
							this.data.pasteFromText(r), al.call(this);
						}
					}
				}
				function fl(t, e) {
					this.data.unhideRowsOrCols(t, e), al.call(this);
				}
				function hl(t) {
					var e = this, n = this.selector, r = this.data, i = this.table, o = this.sortFilter, a = t.offsetX, l = t.offsetY, c = t.target.className === "".concat(kt, "-selector-corner"), s = r.getCellRectByXY(a, l), u = s.left, f = s.top, h = s.width, p = s.height, d = s.ri, y = s.ci, v = r.autoFilter;
					if (v.includes(d, y) && u + h - 20 < a && f + p - 20 < l) {
						var b = v.items(y, function(t, e) {
							return r.rows.getCell(t, e);
						});
						o.hide(), o.set(y, b, v.getFilter(y), v.getSort(y)), o.setOffset({
							left: u,
							top: f + p + 2
						});
						return;
					}
					t.shiftKey || (c ? n.showAutofill(d, y) : nl.call(this, !1, d, y), mt(window, function(t) {
						var i = r.getCellRectByXY(t.offsetX, t.offsetY);
						d = i.ri, y = i.ci, c ? n.showAutofill(d, y) : 1 !== t.buttons || t.shiftKey || nl.call(e, !0, d, y, !0, !0);
					}, function() {
						c && n.arange && "read" !== r.settings.mode && r.autofill(n.arange, "all", function(t) {
							return Ga("Tip", t);
						}) && i.render(), n.hideAutofill(), function() {
							var t = this.toolbar;
							t.paintformatActive() && (ul.call(this, "format"), ll.call(this), t.paintformatToggle());
						}.call(e);
					})), c || 1 !== t.buttons || t.shiftKey && nl.call(this, !0, d, y);
				}
				function pl() {
					var t = this.editor, e = this.data.getSelectedRect(), n = this.getTableOffset(), r = "top";
					e.top > n.height / 2 && (r = "bottom"), t.setOffset(e, r);
				}
				function dl() {
					var t = this.editor, e = this.data;
					"read" !== e.settings.mode && (pl.call(this), t.setCell(e.getSelectedCell(), e.getSelectedValidator()), ll.call(this));
				}
				function yl(t) {
					var e = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : "finished", n = this.data, r = this.table;
					if ("read" !== n.settings.mode) {
						n.setSelectedCellText(t, e);
						var i = n.selector, o = i.ri, a = i.ci;
						"finished" === e ? r.render() : this.trigger("cell-edited", t, o, a);
					}
				}
				function vl(t) {
					var e = this.data;
					"read" !== e.settings.mode && ("insert-row" === t ? e.insert("row") : "delete-row" === t ? e.delete("row") : "insert-column" === t ? e.insert("column") : "delete-column" === t ? e.delete("column") : "delete-cell" === t ? e.deleteCell() : "delete-cell-format" === t ? e.deleteCell("format") : "delete-cell-text" === t ? e.deleteCell("text") : "cell-printable" === t ? e.setSelectedCellAttr("printable", !0) : "cell-non-printable" === t ? e.setSelectedCellAttr("printable", !1) : "cell-editable" === t ? e.setSelectedCellAttr("editable", !0) : "cell-non-editable" === t && e.setSelectedCellAttr("editable", !1), ll.call(this), al.call(this));
				}
				function bl(t, e) {
					var n = this.data;
					if ("undo" === t) this.undo();
					else if ("redo" === t) this.redo();
					else if ("print" === t) this.print.preview();
					else if ("paintformat" === t) !0 === e ? cl.call(this) : ll.call(this);
					else if ("clearformat" === t) vl.call(this, "delete-cell-format");
					else if ("link" === t);
					else if ("chart" === t);
					else if ("autofilter" === t) (function() {
						this.data.autofilter(), al.call(this);
					}).call(this);
					else if ("freeze" === t) if (e) {
						var r = n.selector, i = r.ri, o = r.ci;
						this.freeze(i, o);
					} else this.freeze(0, 0);
					else n.setSelectedCellAttr(t, e), "formula" !== t || n.selector.multiple() || dl.call(this), al.call(this);
				}
				function gl() {
					var t, e, n, r, i, o, a = this, l = this.selector, c = this.overlayerEl, s = this.rowResizer, u = this.colResizer, f = this.verticalScrollbar, h = this.horizontalScrollbar, p = this.editor, d = this.contextMenu, y = this.toolbar, v = this.modalValidation, b = this.sortFilter;
					c.on("mousemove", function(t) {
						(function(t) {
							if (0 === t.buttons && t.target.className !== "".concat(kt, "-resizer-hover")) {
								var e = t.offsetX, n = t.offsetY, r = this.rowResizer, i = this.colResizer, o = this.tableEl, a = this.data, l = a.rows, c = a.cols;
								if (e > c.indexWidth && n > l.height) return r.hide(), void i.hide();
								var s = o.box(), u = a.getCellRectByXY(t.offsetX, t.offsetY);
								u.ri >= 0 && -1 === u.ci ? (u.width = c.indexWidth, r.show(u, { width: s.width }), l.isHide(u.ri - 1) ? r.showUnhide(u.ri) : r.hideUnhide()) : r.hide(), -1 === u.ri && u.ci >= 0 ? (u.height = l.height, i.show(u, { height: s.height }), c.isHide(u.ci - 1) ? i.showUnhide(u.ci) : i.hideUnhide()) : i.hide();
							}
						}).call(a, t);
					}).on("mousedown", function(t) {
						p.clear(), d.hide(), 2 === t.buttons ? (a.data.xyInSelectedRect(t.offsetX, t.offsetY) ? d.setPosition(t.offsetX, t.offsetY) : (hl.call(a, t), d.setPosition(t.offsetX, t.offsetY)), t.stopPropagation()) : 2 === t.detail ? dl.call(a) : hl.call(a, t);
					}).on("mousewheel.stop", function(t) {
						(function(t) {
							var e = this.verticalScrollbar, n = this.horizontalScrollbar, r = this.data, i = e.scroll().top, o = n.scroll().left, a = r.rows, l = r.cols, c = t.deltaY, s = t.deltaX, u = function(t, e) {
								var n = t, r = 0;
								do
									r = e(n), n += 1;
								while (r <= 0);
								return r;
							}, f = function(t) {
								if (t > 0) {
									var n = r.scroll.ri + 1;
									if (n < a.len) {
										var o = u(n, function(t) {
											return a.getHeight(t);
										});
										e.move({ top: i + o - 1 });
									}
								} else {
									var l = r.scroll.ri - 1;
									if (l >= 0) {
										var c = u(l, function(t) {
											return a.getHeight(t);
										});
										e.move({ top: 0 === l ? 0 : i - c });
									}
								}
							}, h = Math.abs(c), p = Math.abs(s), d = Math.max(h, p);
							/Firefox/i.test(window.navigator.userAgent) && el(f(t.detail), 50), d === p && el(function(t) {
								if (t > 0) {
									var e = r.scroll.ci + 1;
									if (e < l.len) {
										var i = u(e, function(t) {
											return l.getWidth(t);
										});
										n.move({ left: o + i - 1 });
									}
								} else {
									var a = r.scroll.ci - 1;
									if (a >= 0) {
										var c = u(a, function(t) {
											return l.getWidth(t);
										});
										n.move({ left: 0 === a ? 0 : o - c });
									}
								}
							}(s), 50), d === h && el(f(c), 50);
						}).call(a, t);
					}).on("mouseout", function(t) {
						var e = t.offsetX;
						t.offsetY <= 0 && u.hide(), e <= 0 && s.hide();
					}), l.inputChange = function(t) {
						yl.call(a, t, "input"), dl.call(a);
					}, t = c.el, n = (e = { move: function(t, e) {
						(function(t, e) {
							var n = this.verticalScrollbar, r = this.horizontalScrollbar, i = n.scroll().top, o = r.scroll().left;
							"left" === t || "right" === t ? r.move({ left: o - e }) : "up" !== t && "down" !== t || n.move({ top: i - e });
						}).call(a, t, e);
					} }).move, r = e.end, i = 0, o = 0, yt(t, "touchstart", function(t) {
						var e = t.touches[0], n = e.pageX, r = e.pageY;
						i = n, o = r;
					}), yt(t, "touchmove", function(t) {
						if (n) {
							var e = t.changedTouches[0], r = e.pageX, a = e.pageY, l = r - i, c = a - o;
							(Math.abs(l) > 10 || Math.abs(c) > 10) && (wt(l, c, t, n), i = r, o = a), t.preventDefault();
						}
					}), yt(t, "touchend", function(t) {
						if (r) {
							var e = t.changedTouches[0], n = e.pageX, a = e.pageY;
							wt(n - i, a - o, t, r);
						}
					}), y.change = function(t, e) {
						return bl.call(a, t, e);
					}, b.ok = function(t, e, n, r) {
						return function(t, e, n, r) {
							this.data.setAutoFilter(t, e, n, r), al.call(this);
						}.call(a, t, e, n, r);
					}, s.finishedFn = function(t, e) {
						(function(t, e) {
							var n = t.ri, r = this.table, i = this.selector;
							this.data.rows.setHeight(n, e), r.render(), i.resetAreaOffset(), il.call(this), pl.call(this);
						}).call(a, t, e);
					}, u.finishedFn = function(t, e) {
						(function(t, e) {
							var n = t.ci, r = this.table, i = this.selector;
							this.data.cols.setWidth(n, e), r.render(), i.resetAreaOffset(), ol.call(this), pl.call(this);
						}).call(a, t, e);
					}, s.unhideFn = function(t) {
						fl.call(a, "row", t);
					}, u.unhideFn = function(t) {
						fl.call(a, "col", t);
					}, f.moveFn = function(t, e) {
						(function(t) {
							var e = this, n = this.data, r = this.table, i = this.selector;
							n.scrolly(t, function() {
								i.resetBRLAreaOffset(), pl.call(e), r.render();
							});
						}).call(a, t, e);
					}, h.moveFn = function(t, e) {
						(function(t) {
							var e = this, n = this.data, r = this.table, i = this.selector;
							n.scrollx(t, function() {
								i.resetBRTAreaOffset(), pl.call(e), r.render();
							});
						}).call(a, t, e);
					}, p.change = function(t, e) {
						yl.call(a, e, t);
					}, v.change = function(t) {
						if ("save" === t) {
							for (var e, n = arguments.length, r = new Array(n > 1 ? n - 1 : 0), i = 1; i < n; i++) r[i - 1] = arguments[i];
							(e = a.data).addValidation.apply(e, r);
						} else a.data.removeValidation();
					}, d.itemClick = function(t) {
						"validation" === t ? v.setValue(a.data.getSelectedValidation()) : "copy" === t ? cl.call(a) : "cut" === t ? sl.call(a) : "paste" === t ? ul.call(a, "all") : "paste-value" === t ? ul.call(a, "text") : "paste-format" === t ? ul.call(a, "format") : "hide" === t ? function() {
							this.data.hideRowsOrCols(), al.call(this);
						}.call(a) : vl.call(a, t);
					}, yt(window, "resize", function() {
						a.reload();
					}), yt(window, "click", function(t) {
						a.focusing = c.contains(t.target);
					}), yt(window, "paste", function(t) {
						a.focusing && (ul.call(a, "all", t), t.preventDefault());
					}), yt(window, "keydown", function(t) {
						if (a.focusing) {
							var e = t.keyCode || t.which, n = t.key, r = t.ctrlKey, i = t.shiftKey, o = t.metaKey;
							if (r || o) switch (e) {
								case 90:
									a.undo(), t.preventDefault();
									break;
								case 89:
									a.redo(), t.preventDefault();
									break;
								case 67:
									cl.call(a), t.preventDefault();
									break;
								case 88:
									sl.call(a), t.preventDefault();
									break;
								case 85:
									y.trigger("underline"), t.preventDefault();
									break;
								case 86: break;
								case 37:
									rl.call(a, i, "row-first"), t.preventDefault();
									break;
								case 38:
									rl.call(a, i, "col-first"), t.preventDefault();
									break;
								case 39:
									rl.call(a, i, "row-last"), t.preventDefault();
									break;
								case 40:
									rl.call(a, i, "col-last"), t.preventDefault();
									break;
								case 32:
									nl.call(a, !1, -1, a.data.selector.ci, !1), t.preventDefault();
									break;
								case 66:
									y.trigger("bold");
									break;
								case 73: y.trigger("italic");
							}
							else {
								switch (e) {
									case 32:
										i && nl.call(a, !1, a.data.selector.ri, -1, !1);
										break;
									case 27:
										d.hide(), ll.call(a);
										break;
									case 37:
										rl.call(a, i, "left"), t.preventDefault();
										break;
									case 38:
										rl.call(a, i, "up"), t.preventDefault();
										break;
									case 39:
										rl.call(a, i, "right"), t.preventDefault();
										break;
									case 40:
										rl.call(a, i, "down"), t.preventDefault();
										break;
									case 9:
										p.clear(), rl.call(a, !1, i ? "left" : "right"), t.preventDefault();
										break;
									case 13:
										p.clear(), rl.call(a, !1, i ? "up" : "down"), t.preventDefault();
										break;
									case 8: vl.call(a, "delete-cell-text"), t.preventDefault();
								}
								"Delete" === n ? (vl.call(a, "delete-cell-text"), t.preventDefault()) : e >= 65 && e <= 90 || e >= 48 && e <= 57 || e >= 96 && e <= 105 || "=" === t.key ? (yl.call(a, t.key, "input"), dl.call(a)) : 113 === e && dl.call(a);
							}
						}
					});
				}
				var ml = function() {
					function t(e, n) {
						var r = this;
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t), this.eventMap = function() {
							var t = /* @__PURE__ */ new Map();
							function e(e, n) {
								var r;
								return t.has(e) && (r = t.get(e), Array.isArray(r) && r.push(n) || !1) || t.set(e, [].concat(n));
							}
							function n(e, n) {
								var r, i;
								return t.has(e) && (r = t.get(e), (i = r.indexOf(n)) >= 0 && r.splice(i, 1) && 0 === t.get(e).length && t.delete(e));
							}
							return {
								get current() {
									return t;
								},
								on: e,
								once: function(t, r) {
									return e(t, function e() {
										for (var i = arguments.length, o = new Array(i), a = 0; a < i; a++) o[a] = arguments[a];
										r.call.apply(r, [null].concat(o)), n(t, e);
									});
								},
								fire: function(e, n) {
									return t.has(e) && function() {
										var r = t.get(e), i = !0, o = !1, a = void 0;
										try {
											for (var l, c = r[Symbol.iterator](); !(i = (l = c.next()).done); i = !0) {
												var s = l.value;
												s.call.apply(s, [null].concat(dt(n)));
											}
										} catch (t) {
											o = !0, a = t;
										} finally {
											try {
												i || null == c.return || c.return();
											} finally {
												if (o) throw a;
											}
										}
									}();
								},
								removeListener: n,
								removeAllListeners: function() {
									t.clear();
								}
							};
						}();
						var i = n.settings, o = i.view, l = i.showToolbar, c = i.showContextmenu;
						this.el = a("div", "".concat(kt, "-sheet")), this.toolbar = new Ta(n, o.width, !l), this.print = new pn(n), e.children(this.toolbar.el, this.el, this.print.el), this.data = n, this.tableEl = a("canvas", "".concat(kt, "-table")), this.rowResizer = new St(!1, n.rows.height), this.colResizer = new St(!0, n.cols.minWidth), this.verticalScrollbar = new Et(!0), this.horizontalScrollbar = new Et(!1), this.editor = new fe(Fe, function() {
							return r.getTableOffset();
						}, n.rows.height), this.modalValidation = new Ya(), this.contextMenu = new gn(function() {
							return r.getRect();
						}, !c), this.selector = new qt(n), this.overlayerCEl = a("div", "".concat(kt, "-overlayer-content")).children(this.editor.el, this.selector.el), this.overlayerEl = a("div", "".concat(kt, "-overlayer")).child(this.overlayerCEl), this.sortFilter = new Ja(), this.el.children(this.tableEl, this.overlayerEl.el, this.rowResizer.el, this.colResizer.el, this.verticalScrollbar.el, this.horizontalScrollbar.el, this.contextMenu.el, this.modalValidation.el, this.sortFilter.el), this.table = new an(this.tableEl.el, n), gl.call(this), al.call(this), nl.call(this, !1, 0, 0);
					}
					var e = t, n, r;
					return (n = [
						{
							key: "on",
							value: function(t, e) {
								return this.eventMap.on(t, e), this;
							}
						},
						{
							key: "trigger",
							value: function(t) {
								for (var e = this.eventMap, n = arguments.length, r = new Array(n > 1 ? n - 1 : 0), i = 1; i < n; i++) r[i - 1] = arguments[i];
								e.fire(t, r);
							}
						},
						{
							key: "resetData",
							value: function(t) {
								this.editor.clear(), this.data = t, il.call(this), ol.call(this), this.toolbar.resetData(t), this.print.resetData(t), this.selector.resetData(t), this.table.resetData(t);
							}
						},
						{
							key: "loadData",
							value: function(t) {
								return this.data.setData(t), al.call(this), this;
							}
						},
						{
							key: "freeze",
							value: function(t, e) {
								return this.data.setFreeze(t, e), al.call(this), this;
							}
						},
						{
							key: "undo",
							value: function() {
								this.data.undo(), al.call(this);
							}
						},
						{
							key: "redo",
							value: function() {
								this.data.redo(), al.call(this);
							}
						},
						{
							key: "reload",
							value: function() {
								return al.call(this), this;
							}
						},
						{
							key: "getRect",
							value: function() {
								var t = this.data;
								return {
									width: t.viewWidth(),
									height: t.viewHeight()
								};
							}
						},
						{
							key: "getTableOffset",
							value: function() {
								var t = this.data, e = t.rows, n = t.cols, r = this.getRect(), i = r.width, o = r.height;
								return {
									width: i - n.indexWidth,
									height: o - e.height,
									left: n.indexWidth,
									top: e.height
								};
							}
						}
					]) && Qa(e.prototype, n), r && Qa(e, r), t;
				}();
				function wl(t, e) {
					return function(t) {
						if (Array.isArray(t)) return t;
					}(t) || function(t, e) {
						var n = [], r = !0, i = !1, o = void 0;
						try {
							for (var a, l = t[Symbol.iterator](); !(r = (a = l.next()).done) && (n.push(a.value), !e || n.length !== e); r = !0);
						} catch (t) {
							i = !0, o = t;
						} finally {
							try {
								r || null == l.return || l.return();
							} finally {
								if (i) throw o;
							}
						}
						return n;
					}(t, e) || function() {
						throw new TypeError("Invalid attempt to destructure non-iterable instance");
					}();
				}
				function kl(t) {
					return (kl = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(t) {
						return typeof t;
					} : function(t) {
						return t && "function" == typeof Symbol && t.constructor === Symbol && t !== Symbol.prototype ? "symbol" : typeof t;
					})(t);
				}
				function Ol(t) {
					return function(t) {
						if (Array.isArray(t)) {
							for (var e = 0, n = new Array(t.length); e < t.length; e++) n[e] = t[e];
							return n;
						}
					}(t) || function(t) {
						if (Symbol.iterator in Object(t) || "[object Arguments]" === Object.prototype.toString.call(t)) return Array.from(t);
					}(t) || function() {
						throw new TypeError("Invalid attempt to spread non-iterable instance");
					}();
				}
				function Sl(t, e) {
					if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
				}
				function xl(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				function El(t, e, n) {
					return e && xl(t.prototype, e), n && xl(t, n), t;
				}
				function jl(t, e) {
					return !e || "object" !== kl(e) && "function" != typeof e ? function(t) {
						if (void 0 === t) throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
						return t;
					}(t) : e;
				}
				function _l(t) {
					return (_l = Object.setPrototypeOf ? Object.getPrototypeOf : function(t) {
						return t.__proto__ || Object.getPrototypeOf(t);
					})(t);
				}
				function Cl(t, e) {
					return (Cl = Object.setPrototypeOf || function(t, e) {
						return t.__proto__ = e, t;
					})(t, e);
				}
				var Tl = function(t) {
					function e(t) {
						var n;
						Sl(this, e);
						var r = new Gt("ellipsis");
						return (n = jl(this, _l(e).call(this, r, "auto", !1, "top-left"))).contentClick = t, n;
					}
					return function(t, e) {
						if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function");
						t.prototype = Object.create(e && e.prototype, { constructor: {
							value: t,
							writable: !0,
							configurable: !0
						} }), e && Cl(t, e);
					}(e, In), El(e, [{
						key: "reset",
						value: function(t) {
							var e = this, n = t.map(function(t, n) {
								return a("div", "".concat(kt, "-item")).css("width", "150px").css("font-weight", "normal").on("click", function() {
									e.contentClick(n), e.hide();
								}).child(t);
							});
							this.setContentChildren.apply(this, Ol(n));
						}
					}, {
						key: "setTitle",
						value: function() {}
					}]), e;
				}(), Pl = [{
					key: "delete",
					title: U("contextmenu.deleteSheet")
				}];
				function Al() {
					var t = this;
					return Pl.map(function(e) {
						return function(t) {
							var e = this;
							return a("div", "".concat(kt, "-item")).child(t.title()).on("click", function() {
								e.itemClick(t.key), e.hide();
							});
						}.call(t, e);
					});
				}
				var Rl = function() {
					function t() {
						var e;
						Sl(this, t), this.el = (e = a("div", "".concat(kt, "-contextmenu")).css("width", "160px")).children.apply(e, Ol(Al.call(this))).hide(), this.itemClick = function() {};
					}
					return El(t, [{
						key: "hide",
						value: function() {
							var t = this.el;
							t.hide(), bt(t);
						}
					}, {
						key: "setOffset",
						value: function(t) {
							var e = this.el;
							e.offset(t), e.show(), gt(e);
						}
					}]), t;
				}(), Il = function() {
					function t() {
						var e = this, n = arguments.length > 0 && void 0 !== arguments[0] ? arguments[0] : function() {}, r = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : function() {}, i = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : function() {}, o = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : function() {};
						Sl(this, t), this.swapFunc = r, this.updateFunc = o, this.dataNames = [], this.activeEl = null, this.deleteEl = null, this.items = [], this.moreEl = new Tl(function(t) {
							e.clickSwap2(e.items[t]);
						}), this.contextMenu = new Rl(), this.contextMenu.itemClick = i, this.el = a("div", "".concat(kt, "-bottombar")).children(this.contextMenu.el, this.menuEl = a("ul", "".concat(kt, "-menu")).child(a("li", "").children(new Gt("add").on("click", function() {
							n();
						}), a("span", "").child(this.moreEl))));
					}
					return El(t, [
						{
							key: "addItem",
							value: function(t, e) {
								var n = this;
								this.dataNames.push(t);
								var r = a("li", e ? "active" : "").child(t);
								r.on("click", function() {
									n.clickSwap2(r);
								}).on("contextmenu", function(t) {
									var e = t.target, i = e.offsetLeft, o = e.offsetHeight;
									n.contextMenu.setOffset({
										left: i,
										bottom: o + 1
									}), n.deleteEl = r;
								}).on("dblclick", function() {
									var t = r.html(), e = new Da("auto", "");
									e.val(t), e.input.on("blur", function(e) {
										var r = e.target.value, i = n.dataNames.findIndex(function(e) {
											return e === t;
										});
										n.renameItem(i, r);
									}), r.html("").child(e.el), e.focus();
								}), e && this.clickSwap(r), this.items.push(r), this.menuEl.child(r), this.moreEl.reset(this.dataNames);
							}
						},
						{
							key: "renameItem",
							value: function(t, e) {
								this.dataNames.splice(t, 1, e), this.moreEl.reset(this.dataNames), this.items[t].html("").child(e), this.updateFunc(t, e);
							}
						},
						{
							key: "clear",
							value: function() {
								var t = this;
								this.items.forEach(function(e) {
									t.menuEl.removeChild(e.el);
								}), this.items = [], this.dataNames = [], this.moreEl.reset(this.dataNames);
							}
						},
						{
							key: "deleteItem",
							value: function() {
								var t = this.activeEl, e = this.deleteEl;
								if (this.items.length > 1) {
									var n = this.items.findIndex(function(t) {
										return t === e;
									});
									if (this.items.splice(n, 1), this.dataNames.splice(n, 1), this.menuEl.removeChild(e.el), this.moreEl.reset(this.dataNames), t === e) {
										var r = wl(this.items, 1)[0];
										return this.activeEl = r, this.activeEl.toggle(), [n, 0];
									}
									return [n, -1];
								}
								return [-1];
							}
						},
						{
							key: "clickSwap2",
							value: function(t) {
								var e = this.items.findIndex(function(e) {
									return e === t;
								});
								this.clickSwap(t), this.activeEl.toggle(), this.swapFunc(e);
							}
						},
						{
							key: "clickSwap",
							value: function(t) {
								null !== this.activeEl && this.activeEl.toggle(), this.activeEl = t;
							}
						}
					]), t;
				}();
				n(1);
				function Dl(t, e) {
					return function(t) {
						if (Array.isArray(t)) return t;
					}(t) || function(t, e) {
						var n = [], r = !0, i = !1, o = void 0;
						try {
							for (var a, l = t[Symbol.iterator](); !(r = (a = l.next()).done) && (n.push(a.value), !e || n.length !== e); r = !0);
						} catch (t) {
							i = !0, o = t;
						} finally {
							try {
								r || null == l.return || l.return();
							} finally {
								if (i) throw o;
							}
						}
						return n;
					}(t, e) || function() {
						throw new TypeError("Invalid attempt to destructure non-iterable instance");
					}();
				}
				function zl(t, e) {
					var n = Object.keys(t);
					return Object.getOwnPropertySymbols && n.push.apply(n, Object.getOwnPropertySymbols(t)), e && (n = n.filter(function(e) {
						return Object.getOwnPropertyDescriptor(t, e).enumerable;
					})), n;
				}
				function Hl(t, e, n) {
					return e in t ? Object.defineProperty(t, e, {
						value: n,
						enumerable: !0,
						configurable: !0,
						writable: !0
					}) : t[e] = n, t;
				}
				function Ml(t, e) {
					for (var n = 0; n < e.length; n++) {
						var r = e[n];
						r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(t, r.key, r);
					}
				}
				n.d(e, "spreadsheet", function() {
					return Fl;
				});
				var Nl = function() {
					function t(e) {
						var n = this, r = arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {};
						(function(t, e) {
							if (!(t instanceof e)) throw new TypeError("Cannot call a class as a function");
						})(this, t);
						var i = e;
						this.options = function(t) {
							for (var e = 1; e < arguments.length; e++) {
								var n = null != arguments[e] ? arguments[e] : {};
								e % 2 ? zl(n, !0).forEach(function(e) {
									Hl(t, e, n[e]);
								}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(t, Object.getOwnPropertyDescriptors(n)) : zl(n).forEach(function(e) {
									Object.defineProperty(t, e, Object.getOwnPropertyDescriptor(n, e));
								});
							}
							return t;
						}({ showBottomBar: !0 }, r), this.sheetIndex = 1, this.datas = [], "string" == typeof e && (i = document.querySelector(e)), this.bottombar = this.options.showBottomBar ? new Il(function() {
							var t = n.addSheet();
							n.sheet.resetData(t);
						}, function(t) {
							var e = n.datas[t];
							n.sheet.resetData(e);
						}, function() {
							n.deleteSheet();
						}, function(t, e) {
							n.datas[t].name = e;
						}) : null, this.data = this.addSheet();
						var o = a("div", "".concat(kt)).on("contextmenu", function(t) {
							return t.preventDefault();
						});
						i.appendChild(o.el), this.sheet = new ml(o, this.data), null !== this.bottombar && o.child(this.bottombar.el);
					}
					var e = t, n, r = [{
						key: "locale",
						value: function(t, e) {
							Y(t, e);
						}
					}];
					return (n = [
						{
							key: "addSheet",
							value: function(t) {
								var e = this, n = !(arguments.length > 1 && void 0 !== arguments[1]) || arguments[1], r = t || "sheet".concat(this.sheetIndex), i = new pt(r, this.options);
								return i.change = function() {
									for (var t, n = arguments.length, r = new Array(n), i = 0; i < n; i++) r[i] = arguments[i];
									(t = e.sheet).trigger.apply(t, ["change"].concat(r));
								}, this.datas.push(i), null !== this.bottombar && this.bottombar.addItem(r, n), this.sheetIndex += 1, i;
							}
						},
						{
							key: "deleteSheet",
							value: function() {
								if (null !== this.bottombar) {
									var t = Dl(this.bottombar.deleteItem(), 2), e = t[0], n = t[1];
									e >= 0 && (this.datas.splice(e, 1), n >= 0 && this.sheet.resetData(this.datas[n]));
								}
							}
						},
						{
							key: "loadData",
							value: function(t) {
								var e = Array.isArray(t) ? t : [t];
								if (null !== this.bottombar && this.bottombar.clear(), this.datas = [], e.length > 0) for (var n = 0; n < e.length; n += 1) {
									var r = e[n], i = this.addSheet(r.name, 0 === n);
									i.setData(r), 0 === n && this.sheet.resetData(i);
								}
								return this;
							}
						},
						{
							key: "getData",
							value: function() {
								return this.datas.map(function(t) {
									return t.getData();
								});
							}
						},
						{
							key: "cellText",
							value: function(t, e, n) {
								var r = arguments.length > 3 && void 0 !== arguments[3] ? arguments[3] : 0;
								return this.datas[r].setCellText(t, e, n, "finished"), this;
							}
						},
						{
							key: "cell",
							value: function(t, e) {
								var n = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : 0;
								return this.datas[n].getCell(t, e);
							}
						},
						{
							key: "cellStyle",
							value: function(t, e) {
								var n = arguments.length > 2 && void 0 !== arguments[2] ? arguments[2] : 0;
								return this.datas[n].getCellStyle(t, e);
							}
						},
						{
							key: "reRender",
							value: function() {
								return this.sheet.table.render(), this;
							}
						},
						{
							key: "on",
							value: function(t, e) {
								return this.sheet.on(t, e), this;
							}
						},
						{
							key: "validate",
							value: function() {
								return this.data.validations.errors.size <= 0;
							}
						},
						{
							key: "change",
							value: function(t) {
								return this.sheet.on("change", t), this;
							}
						}
					]) && Ml(e.prototype, n), r && Ml(e, r), t;
				}(), Fl = function(t) {
					return new Nl(t, arguments.length > 1 && void 0 !== arguments[1] ? arguments[1] : {});
				};
				window && (window.x_spreadsheet = Fl, window.x_spreadsheet.locale = function(t, e) {
					return Y(t, e);
				});
				e.default = Nl;
			}
		]);
		// \0css:7c2228508ed6.mjs
		var _css_7c2228508ed6_default = "body {\n  margin: 0;\n}\n.x-spreadsheet {\n  font-size: 13px;\n  line-height: normal;\n  user-select: none;\n  -moz-user-select: none;\n  font-family: 'Lato', 'Source Sans Pro', Roboto, Helvetica, Arial, sans-serif;\n  box-sizing: content-box;\n  background: #fff;\n  -webkit-font-smoothing: antialiased;\n}\n.x-spreadsheet textarea {\n  font: 400 13px Arial, 'Lato', 'Source Sans Pro', Roboto, Helvetica, sans-serif;\n}\n.x-spreadsheet-sheet {\n  position: relative;\n  overflow: hidden;\n}\n.x-spreadsheet-table {\n  vertical-align: bottom;\n}\n.x-spreadsheet-tooltip {\n  font-family: inherit;\n  position: absolute;\n  padding: 5px 10px;\n  color: #fff;\n  border-radius: 1px;\n  background: #000000;\n  font-size: 12px;\n  z-index: 201;\n}\n.x-spreadsheet-tooltip:before {\n  pointer-events: none;\n  position: absolute;\n  left: calc(50% - 4px);\n  top: -4px;\n  content: \"\";\n  width: 8px;\n  height: 8px;\n  background: inherit;\n  -webkit-transform: rotate(45deg);\n  transform: rotate(45deg);\n  z-index: 1;\n  box-shadow: 1px 1px 3px -1px rgba(0, 0, 0, 0.3);\n}\n.x-spreadsheet-color-palette {\n  padding: 5px;\n}\n.x-spreadsheet-color-palette table {\n  margin: 0;\n  padding: 0;\n  border-collapse: separate;\n  border-spacing: 2;\n  background: #fff;\n}\n.x-spreadsheet-color-palette table td {\n  margin: 0;\n  cursor: pointer;\n  border: 1px solid transparent;\n}\n.x-spreadsheet-color-palette table td:hover {\n  border-color: #ddd;\n}\n.x-spreadsheet-color-palette table td .x-spreadsheet-color-palette-cell {\n  width: 16px;\n  height: 16px;\n}\n.x-spreadsheet-border-palette {\n  padding: 6px;\n}\n.x-spreadsheet-border-palette table {\n  margin: 0;\n  padding: 0;\n  border-collapse: separate;\n  border-spacing: 0;\n  background: #fff;\n  table-layout: fixed;\n}\n.x-spreadsheet-border-palette table td {\n  margin: 0;\n}\n.x-spreadsheet-border-palette .x-spreadsheet-border-palette-left {\n  border-right: 1px solid #eee;\n  padding-right: 6px;\n}\n.x-spreadsheet-border-palette .x-spreadsheet-border-palette-left .x-spreadsheet-border-palette-cell {\n  width: 30px;\n  height: 30px;\n  cursor: pointer;\n  text-align: center;\n}\n.x-spreadsheet-border-palette .x-spreadsheet-border-palette-left .x-spreadsheet-border-palette-cell .x-spreadsheet-icon-img {\n  opacity: 0.8;\n}\n.x-spreadsheet-border-palette .x-spreadsheet-border-palette-left .x-spreadsheet-border-palette-cell:hover {\n  background-color: #eee;\n}\n.x-spreadsheet-border-palette .x-spreadsheet-border-palette-right {\n  padding-left: 6px;\n}\n.x-spreadsheet-border-palette .x-spreadsheet-border-palette-right .x-spreadsheet-toolbar-btn {\n  margin-top: 0;\n  margin-bottom: 3px;\n}\n.x-spreadsheet-border-palette .x-spreadsheet-border-palette-right .x-spreadsheet-line-type {\n  position: relative;\n  left: 0;\n  top: -3px;\n}\n.x-spreadsheet-dropdown {\n  position: relative;\n}\n.x-spreadsheet-dropdown .x-spreadsheet-dropdown-content {\n  position: absolute;\n  z-index: 200;\n  background: #fff;\n  box-shadow: 1px 2px 5px 2px rgba(51, 51, 51, 0.15);\n}\n.x-spreadsheet-dropdown.bottom-left .x-spreadsheet-dropdown-content {\n  top: calc(100% + 5px);\n  left: 0;\n}\n.x-spreadsheet-dropdown.bottom-right .x-spreadsheet-dropdown-content {\n  top: calc(100% + 5px);\n  right: 0;\n}\n.x-spreadsheet-dropdown.top-left .x-spreadsheet-dropdown-content {\n  bottom: calc(100% + 5px);\n  left: 0;\n}\n.x-spreadsheet-dropdown.top-right .x-spreadsheet-dropdown-content {\n  bottom: calc(100% + 5px);\n  right: 0;\n}\n.x-spreadsheet-dropdown .x-spreadsheet-dropdown-title {\n  padding: 0 5px;\n  display: inline-block;\n}\n.x-spreadsheet-dropdown .x-spreadsheet-dropdown-header .x-spreadsheet-icon.arrow-left {\n  margin-left: 4px;\n}\n.x-spreadsheet-dropdown .x-spreadsheet-dropdown-header .x-spreadsheet-icon.arrow-right {\n  width: 10px;\n  margin-right: 4px;\n}\n.x-spreadsheet-dropdown .x-spreadsheet-dropdown-header .x-spreadsheet-icon.arrow-right .arrow-down {\n  left: -130px;\n}\n/* resizer **/\n.x-spreadsheet-resizer {\n  position: absolute;\n  z-index: 11;\n}\n.x-spreadsheet-resizer .x-spreadsheet-resizer-hover {\n  background-color: rgba(75, 137, 255, 0.25);\n}\n.x-spreadsheet-resizer .x-spreadsheet-resizer-line {\n  position: absolute;\n}\n.x-spreadsheet-resizer.horizontal {\n  cursor: row-resize;\n}\n.x-spreadsheet-resizer.horizontal .x-spreadsheet-resizer-line {\n  border-bottom: 2px dashed #4b89ff;\n  left: 0;\n  bottom: 0;\n}\n.x-spreadsheet-resizer.vertical {\n  cursor: col-resize;\n}\n.x-spreadsheet-resizer.vertical .x-spreadsheet-resizer-line {\n  border-right: 2px dashed #4b89ff;\n  top: 0;\n  right: 0;\n}\n/* scrollbar */\n.x-spreadsheet-scrollbar {\n  position: absolute;\n  bottom: 0;\n  right: 0;\n  background-color: #f4f5f8;\n  opacity: 0.9;\n  z-index: 12;\n}\n.x-spreadsheet-scrollbar.horizontal {\n  right: 15px;\n  overflow-x: scroll;\n  overflow-y: hidden;\n}\n.x-spreadsheet-scrollbar.horizontal > div {\n  height: 1px;\n  background: #ddd;\n}\n.x-spreadsheet-scrollbar.vertical {\n  bottom: 15px;\n  overflow-x: hidden;\n  overflow-y: scroll;\n}\n.x-spreadsheet-scrollbar.vertical > div {\n  width: 1px;\n  background: #ddd;\n}\n/* @{css-prefix}-overlayer */\n.x-spreadsheet-overlayer {\n  position: absolute;\n  left: 0;\n  top: 0;\n  z-index: 10;\n}\n.x-spreadsheet-overlayer .x-spreadsheet-overlayer-content {\n  position: absolute;\n  overflow: hidden;\n  pointer-events: none;\n  width: 100%;\n  height: 100%;\n}\n.x-spreadsheet-editor,\n.x-spreadsheet-selector {\n  box-sizing: content-box;\n  position: absolute;\n  overflow: hidden;\n  pointer-events: none;\n  top: 0;\n  left: 0;\n  width: 100%;\n  height: 100%;\n}\n/* @{css-prefix}-selector */\n.x-spreadsheet-selector .hide-input {\n  position: absolute;\n  z-index: 0;\n}\n.x-spreadsheet-selector .hide-input input {\n  padding: 0;\n  width: 0;\n  border: none!important;\n}\n.x-spreadsheet-selector .x-spreadsheet-selector-area {\n  position: absolute;\n  border: 2px solid #4b89ff;\n  background: rgba(75, 137, 255, 0.1);\n  z-index: 5;\n}\n.x-spreadsheet-selector .x-spreadsheet-selector-clipboard,\n.x-spreadsheet-selector .x-spreadsheet-selector-autofill {\n  position: absolute;\n  background: transparent;\n  z-index: 100;\n}\n.x-spreadsheet-selector .x-spreadsheet-selector-clipboard {\n  border: 2px dashed #4b89ff;\n}\n.x-spreadsheet-selector .x-spreadsheet-selector-autofill {\n  border: 1px dashed rgba(0, 0, 0, 0.45);\n}\n.x-spreadsheet-selector .x-spreadsheet-selector-corner {\n  pointer-events: auto;\n  position: absolute;\n  cursor: crosshair;\n  font-size: 0;\n  height: 5px;\n  width: 5px;\n  right: -5px;\n  bottom: -5px;\n  border: 2px solid #ffffff;\n  background: #4b89ff;\n}\n.x-spreadsheet-editor {\n  z-index: 20;\n}\n.x-spreadsheet-editor .x-spreadsheet-editor-area {\n  position: absolute;\n  text-align: left;\n  border: 2px solid #4b89ff;\n  line-height: 0;\n  z-index: 100;\n  pointer-events: auto;\n}\n.x-spreadsheet-editor .x-spreadsheet-editor-area textarea {\n  box-sizing: content-box;\n  border: none;\n  padding: 0 3px;\n  outline: none;\n  resize: none;\n  text-align: start;\n  overflow-y: hidden;\n  font: 400 13px Arial, 'Lato', 'Source Sans Pro', Roboto, Helvetica, sans-serif;\n  color: inherit;\n  white-space: normal;\n  word-wrap: break-word;\n  line-height: 22px;\n  margin: 0;\n}\n.x-spreadsheet-editor .x-spreadsheet-editor-area .textline {\n  overflow: hidden;\n  visibility: hidden;\n  position: fixed;\n  top: 0;\n  left: 0;\n}\n.x-spreadsheet-item {\n  user-select: none;\n  background: 0;\n  border: 1px solid transparent;\n  outline: none;\n  height: 26px;\n  color: rgba(0, 0, 0, 0.9);\n  line-height: 26px;\n  list-style: none;\n  padding: 2px 10px;\n  cursor: default;\n  text-align: left;\n  overflow: hidden;\n}\n.x-spreadsheet-item.disabled {\n  pointer-events: none;\n  opacity: 0.5;\n}\n.x-spreadsheet-item:hover,\n.x-spreadsheet-item.active {\n  background: rgba(0, 0, 0, 0.05);\n}\n.x-spreadsheet-item.divider {\n  height: 0;\n  padding: 0;\n  margin: 5px 0;\n  border: none;\n  border-bottom: 1px solid rgba(0, 0, 0, 0.1);\n}\n.x-spreadsheet-item .label {\n  float: right;\n  opacity: 0.65;\n  font-size: 1em;\n}\n.x-spreadsheet-item.state,\n.x-spreadsheet-header.state {\n  padding-left: 35px!important;\n  position: relative;\n}\n.x-spreadsheet-item.state:before,\n.x-spreadsheet-header.state:before {\n  content: '';\n  position: absolute;\n  width: 10px;\n  height: 10px;\n  left: 12px;\n  top: calc(50% - 5px);\n  background: rgba(0, 0, 0, 0.08);\n  border-radius: 2px;\n}\n.x-spreadsheet-item.state.checked:before,\n.x-spreadsheet-header.state.checked:before {\n  background: #4b89ff;\n}\n.x-spreadsheet-checkbox {\n  position: relative;\n  display: inline-block;\n  backface-visibility: hidden;\n  outline: 0;\n  vertical-align: baseline;\n  font-style: normal;\n  font-size: 1rem;\n  line-height: 1em;\n}\n.x-spreadsheet-checkbox > input {\n  position: absolute;\n  top: 0;\n  left: 0;\n  opacity: 0!important;\n  outline: 0;\n  z-index: -1;\n}\n.x-spreadsheet-suggest,\n.x-spreadsheet-contextmenu,\n.x-spreadsheet-sort-filter {\n  position: absolute;\n  box-shadow: 1px 2px 5px 2px rgba(51, 51, 51, 0.15);\n  background: #fff;\n  z-index: 100;\n  width: 260px;\n  pointer-events: auto;\n  overflow: auto;\n}\n.x-spreadsheet-suggest {\n  width: 200px;\n}\n.x-spreadsheet-filter {\n  border: 1px solid #e9e9e9;\n  font-size: 12px;\n  margin: 10px;\n}\n.x-spreadsheet-filter .x-spreadsheet-header {\n  padding: 0.5em 0.75em;\n  background: #f8f8f9;\n  border-bottom: 1px solid #e9e9e9;\n  border-left: 1px solid transparent;\n}\n.x-spreadsheet-filter .x-spreadsheet-body {\n  height: 200px;\n  overflow-y: auto;\n}\n.x-spreadsheet-filter .x-spreadsheet-body .x-spreadsheet-item {\n  height: 20px;\n  line-height: 20px;\n}\n.x-spreadsheet-sort-filter .x-spreadsheet-buttons {\n  margin: 10px;\n}\n.x-spreadsheet-toolbar,\n.x-spreadsheet-bottombar {\n  height: 40px;\n  padding: 0 30px;\n  text-align: left;\n  background: #f5f6f7;\n  display: flex;\n}\n.x-spreadsheet-bottombar {\n  position: relative;\n  border-top: 1px solid #e0e2e4;\n}\n.x-spreadsheet-bottombar .x-spreadsheet-menu > li {\n  line-height: 40px;\n  height: 40px;\n  padding-top: 0;\n  padding-bottom: 0;\n  vertical-align: middle;\n  border-right: 1px solid #e8eaed;\n}\n.x-spreadsheet-menu {\n  list-style: none;\n  margin: 0;\n  padding: 0;\n  user-select: none;\n}\n.x-spreadsheet-menu > li {\n  float: left;\n  line-height: 1.25em;\n  padding: 0.785em 1em;\n  margin: 0;\n  vertical-align: middle;\n  text-align: left;\n  font-weight: 400;\n  color: #80868b;\n  white-space: nowrap;\n  cursor: pointer;\n  transition: all 0.3s;\n  font-weight: bold;\n}\n.x-spreadsheet-menu > li.active {\n  background-color: #fff;\n  color: rgba(0, 0, 0, 0.65);\n}\n.x-spreadsheet-menu > li .x-spreadsheet-icon {\n  margin: 0 6px;\n}\n.x-spreadsheet-menu > li .x-spreadsheet-icon .x-spreadsheet-icon-img:hover {\n  opacity: 0.85;\n}\n.x-spreadsheet-menu > li .x-spreadsheet-dropdown {\n  display: inline-block;\n}\n.x-spreadsheet-toolbar {\n  border-bottom: 1px solid #e0e2e4;\n}\n.x-spreadsheet-toolbar .x-spreadsheet-toolbar-btns {\n  display: inline-flex;\n}\n.x-spreadsheet-toolbar .x-spreadsheet-toolbar-more {\n  padding: 0 6px 6px;\n  text-align: left;\n}\n.x-spreadsheet-toolbar .x-spreadsheet-toolbar-more .x-spreadsheet-toolbar-divider {\n  margin-top: 0;\n}\n.x-spreadsheet-toolbar .x-spreadsheet-toolbar-btn {\n  flex: 0 0 auto;\n  display: inline-block;\n  border: 1px solid transparent;\n  height: 26px;\n  line-height: 26px;\n  min-width: 26px;\n  margin: 6px 1px 0;\n  padding: 0;\n  text-align: center;\n  border-radius: 2px;\n}\n.x-spreadsheet-toolbar .x-spreadsheet-toolbar-btn.disabled {\n  pointer-events: none;\n  opacity: 0.5;\n}\n.x-spreadsheet-toolbar .x-spreadsheet-toolbar-btn:hover,\n.x-spreadsheet-toolbar .x-spreadsheet-toolbar-btn.active {\n  background: rgba(0, 0, 0, 0.08);\n}\n.x-spreadsheet-toolbar-divider {\n  display: inline-block;\n  border-right: 1px solid #e0e2e4;\n  width: 0;\n  vertical-align: middle;\n  height: 18px;\n  margin: 12px 3px 0;\n}\n.x-spreadsheet-print {\n  position: absolute;\n  left: 0;\n  top: 0;\n  z-index: 100;\n  width: 100%;\n  height: 100%;\n  display: flex;\n  flex-direction: column;\n}\n.x-spreadsheet-print-bar {\n  background: #424242;\n  height: 60px;\n  line-height: 60px;\n  padding: 0 30px;\n}\n.x-spreadsheet-print-bar .-title {\n  color: #fff;\n  font-weight: bold;\n  font-size: 1.2em;\n  float: left;\n}\n.x-spreadsheet-print-bar .-right {\n  float: right;\n  margin-top: 12px;\n}\n.x-spreadsheet-print-content {\n  display: flex;\n  flex: auto;\n  flex-direction: row;\n  background: #d0d0d0;\n  height: calc(100% - 60px);\n}\n.x-spreadsheet-print-content .-sider {\n  flex: 0 0 300px;\n  width: 300px;\n  border-left: 2px solid #ccc;\n  background: #fff;\n}\n.x-spreadsheet-print-content .-content {\n  flex: auto;\n  overflow-x: auto;\n  overflow-y: scroll;\n  height: 100%;\n}\n.x-spreadsheet-canvas-card-wraper {\n  margin: 40px 20px;\n}\n.x-spreadsheet-canvas-card {\n  background: #fff;\n  margin: auto;\n  page-break-before: auto;\n  page-break-after: always;\n  box-shadow: 0 8px 10px 1px rgba(0, 0, 0, 0.14), 0 3px 14px 3px rgba(0, 0, 0, 0.12), 0 4px 5px 0 rgba(0, 0, 0, 0.2);\n}\n.x-spreadsheet-calendar {\n  color: rgba(0, 0, 0, 0.65);\n  background: #ffffff;\n  user-select: none;\n}\n.x-spreadsheet-calendar .calendar-header {\n  font-weight: 700;\n  line-height: 30px;\n  text-align: center;\n  width: 100%;\n  float: left;\n  background: #f9fafb;\n}\n.x-spreadsheet-calendar .calendar-header .calendar-header-left {\n  padding-left: 5px;\n  float: left;\n}\n.x-spreadsheet-calendar .calendar-header .calendar-header-right {\n  float: right;\n}\n.x-spreadsheet-calendar .calendar-header .calendar-header-right a {\n  padding: 3px 0;\n  margin-right: 2px;\n  border-radius: 2px;\n}\n.x-spreadsheet-calendar .calendar-header .calendar-header-right a:hover {\n  background: rgba(0, 0, 0, 0.08);\n}\n.x-spreadsheet-calendar .calendar-body {\n  border-collapse: collapse;\n  border-spacing: 0;\n}\n.x-spreadsheet-calendar .calendar-body th,\n.x-spreadsheet-calendar .calendar-body td {\n  width: 14.28571429%;\n  min-width: 32px;\n  text-align: center;\n  font-weight: 700;\n  line-height: 30px;\n  padding: 0;\n}\n.x-spreadsheet-calendar .calendar-body td > .cell:hover {\n  background: #ecf6fd;\n}\n.x-spreadsheet-calendar .calendar-body td > .cell.active,\n.x-spreadsheet-calendar .calendar-body td > .cell.active:hover {\n  background: #ecf6fd;\n  color: #2185D0;\n}\n.x-spreadsheet-calendar .calendar-body td > .cell.disabled {\n  pointer-events: none;\n  opacity: 0.5;\n}\n.x-spreadsheet-datepicker {\n  box-shadow: 2px 2px 5px rgba(0, 0, 0, 0.2);\n  position: absolute;\n  left: 0;\n  top: calc(100% + 5px);\n  z-index: 10;\n  width: auto;\n}\n.x-spreadsheet-buttons {\n  display: flex;\n  justify-content: flex-end;\n}\n.x-spreadsheet-buttons .x-spreadsheet-button {\n  margin-left: 8px;\n}\n.x-spreadsheet-button {\n  display: inline-block;\n  border-radius: 3px;\n  line-height: 1em;\n  min-height: 1em;\n  white-space: nowrap;\n  text-align: center;\n  cursor: pointer;\n  font-size: 1em;\n  font-weight: 700;\n  padding: 0.75em 1em;\n  color: rgba(0, 0, 0, 0.6);\n  background: #E0E1E2;\n  text-decoration: none;\n  font-family: \"Lato\", \"proxima-nova\", \"Helvetica Neue\", Arial, sans-serif;\n  outline: none;\n  vertical-align: baseline;\n  zoom: 1;\n  user-select: none;\n  transition: all 0.1s linear;\n}\n.x-spreadsheet-button.active,\n.x-spreadsheet-button:hover {\n  background-color: #C0C1C2;\n  color: rgba(0, 0, 0, 0.8);\n}\n.x-spreadsheet-button.primary {\n  color: #fff;\n  background-color: #2185D0;\n}\n.x-spreadsheet-button.primary:hover,\n.x-spreadsheet-button.primary.active {\n  color: #fff;\n  background-color: #1678c2;\n}\n.x-spreadsheet-form-input {\n  font-size: 1em;\n  position: relative;\n  font-weight: 400;\n  display: inline-flex;\n  color: rgba(0, 0, 0, 0.87);\n}\n.x-spreadsheet-form-input input {\n  z-index: 1;\n  margin: 0;\n  max-width: 100%;\n  flex: 1 0 auto;\n  outline: 0;\n  -webkit-tap-highlight-color: rgba(255, 255, 255, 0);\n  text-align: left;\n  line-height: 30px;\n  height: 30px;\n  padding: 0 8px;\n  background: #fff;\n  border: 1px solid #e9e9e9;\n  border-radius: 3px;\n  transition: box-shadow 0.1s ease, border-color 0.1s ease;\n  box-shadow: inset 0 1px 2px hsla(0, 0%, 4%, 0.06);\n}\n.x-spreadsheet-form-input input:focus {\n  border-color: #4b89ff;\n  box-shadow: inset 0 1px 2px rgba(75, 137, 255, 0.2);\n}\n.x-spreadsheet-form-select {\n  position: relative;\n  display: inline-block;\n  background: #fff;\n  border: 1px solid #e9e9e9;\n  border-radius: 2px;\n  cursor: pointer;\n  color: rgba(0, 0, 0, 0.87);\n  user-select: none;\n  box-shadow: inset 0 1px 2px hsla(0, 0%, 4%, 0.06);\n}\n.x-spreadsheet-form-select .input-text {\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  min-width: 60px;\n  width: auto;\n  height: 30px;\n  line-height: 30px;\n  padding: 0 8px;\n}\n.x-spreadsheet-form-fields {\n  display: flex;\n  flex-direction: row;\n  flex-wrap: wrap;\n}\n.x-spreadsheet-form-fields .x-spreadsheet-form-field {\n  flex: 0 1 auto;\n}\n.x-spreadsheet-form-fields .x-spreadsheet-form-field .label {\n  display: inline-block;\n  margin: 0 10px 0 0;\n}\n.x-spreadsheet-form-field {\n  display: block;\n  vertical-align: middle;\n  margin-left: 10px;\n  margin-bottom: 10px;\n}\n.x-spreadsheet-form-field:first-child {\n  margin-left: 0;\n}\n.x-spreadsheet-form-field.error .x-spreadsheet-form-select,\n.x-spreadsheet-form-field.error input {\n  border-color: #f04134;\n}\n.x-spreadsheet-form-field .tip {\n  color: #f04134;\n  font-size: 0.9em;\n}\n.x-spreadsheet-dimmer {\n  display: none;\n  position: absolute;\n  top: 0 !important;\n  left: 0 !important;\n  width: 100%;\n  height: 100%;\n  text-align: center;\n  vertical-align: middle;\n  background-color: rgba(0, 0, 0, 0.6);\n  opacity: 0;\n  -webkit-animation-fill-mode: both;\n  animation-fill-mode: both;\n  -webkit-animation-duration: 0.5s;\n  animation-duration: 0.5s;\n  transition: background-color 0.5s linear;\n  user-select: none;\n  z-index: 1000;\n}\n.x-spreadsheet-dimmer.active {\n  display: block;\n  opacity: 1;\n}\nform fieldset {\n  border: none;\n}\nform fieldset label {\n  display: block;\n  margin-bottom: 0.5em;\n  font-size: 1em;\n  color: #666;\n}\nform fieldset select {\n  font-size: 1.1em;\n  width: 100%;\n  background-color: #fff;\n  border: none;\n  border-bottom: 2px solid #ddd;\n  padding: 0.5em 0.85em;\n  border-radius: 2px;\n}\n.x-spreadsheet-modal,\n.x-spreadsheet-toast {\n  font-size: 13px;\n  position: fixed;\n  z-index: 1001;\n  text-align: left;\n  line-height: 1.25em;\n  min-width: 360px;\n  color: rgba(0, 0, 0, 0.87);\n  font-family: 'Lato', 'Source Sans Pro', Roboto, Helvetica, Arial, sans-serif;\n  border-radius: 4px;\n  border: 1px solid rgba(0, 0, 0, 0.1);\n  background-color: #fff;\n  background-clip: padding-box;\n  box-shadow: rgba(0, 0, 0, 0.2) 0px 2px 8px;\n}\n.x-spreadsheet-toast {\n  background-color: rgba(255, 255, 255, 0.85);\n}\n.x-spreadsheet-modal-header,\n.x-spreadsheet-toast-header {\n  font-weight: 600;\n  background-clip: padding-box;\n  background-color: rgba(255, 255, 255, 0.85);\n  border-bottom: 1px solid rgba(0, 0, 0, 0.05);\n  border-radius: 4px 4px 0 0;\n}\n.x-spreadsheet-modal-header .x-spreadsheet-icon,\n.x-spreadsheet-toast-header .x-spreadsheet-icon {\n  position: absolute;\n  right: 0.8em;\n  top: 0.65em;\n  border-radius: 18px;\n}\n.x-spreadsheet-modal-header .x-spreadsheet-icon:hover,\n.x-spreadsheet-toast-header .x-spreadsheet-icon:hover {\n  opacity: 1;\n  background: rgba(0, 0, 0, 0.08);\n}\n.x-spreadsheet-toast-header {\n  color: #F2711C;\n}\n.x-spreadsheet-modal-header {\n  border-bottom: 1px solid #e0e2e4;\n  background: rgba(0, 0, 0, 0.08);\n  font-size: 1.0785em;\n}\n.x-spreadsheet-modal-header,\n.x-spreadsheet-modal-content,\n.x-spreadsheet-toast-header,\n.x-spreadsheet-toast-content {\n  padding: 0.75em 1em;\n}\n@media screen and (min-width: 320px) and (max-width: 480px) {\n  .x-spreadsheet-toolbar {\n    display: none;\n  }\n}\n.x-spreadsheet-icon {\n  width: 18px;\n  height: 18px;\n  margin: 1px 1px 2px 1px;\n  text-align: center;\n  vertical-align: middle;\n  user-select: none;\n  overflow: hidden;\n  position: relative;\n  display: inline-block;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img {\n  background-image: url(58eaeb4e52248a5c75936c6f4c33a370.svg);\n  position: absolute;\n  width: 262px;\n  height: 444px;\n  opacity: 0.56;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.undo {\n  left: 0;\n  top: 0;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.redo {\n  left: -18px;\n  top: 0;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.print {\n  left: -36px;\n  top: 0;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.paintformat {\n  left: -54px;\n  top: 0;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.clearformat {\n  left: -72px;\n  top: 0;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.font-bold {\n  left: -90px;\n  top: 0;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.font-italic {\n  left: -108px;\n  top: 0;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.underline {\n  left: -126px;\n  top: 0;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.strike {\n  left: -144px;\n  top: 0;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.color {\n  left: -162px;\n  top: 0;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.bgcolor {\n  left: -180px;\n  top: 0;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.merge {\n  left: -198px;\n  top: 0;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.align-left {\n  left: -216px;\n  top: 0;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.align-center {\n  left: -234px;\n  top: 0;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.align-right {\n  left: 0;\n  top: -18px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.align-top {\n  left: -18px;\n  top: -18px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.align-middle {\n  left: -36px;\n  top: -18px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.align-bottom {\n  left: -54px;\n  top: -18px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.textwrap {\n  left: -72px;\n  top: -18px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.autofilter {\n  left: -90px;\n  top: -18px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.formula {\n  left: -108px;\n  top: -18px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.arrow-down {\n  left: -126px;\n  top: -18px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.arrow-right {\n  left: -144px;\n  top: -18px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.link {\n  left: -162px;\n  top: -18px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.chart {\n  left: -180px;\n  top: -18px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.freeze {\n  left: -198px;\n  top: -18px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.ellipsis {\n  left: -216px;\n  top: -18px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.add {\n  left: -234px;\n  top: -18px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.border-all {\n  left: 0;\n  top: -36px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.border-inside {\n  left: -18px;\n  top: -36px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.border-horizontal {\n  left: -36px;\n  top: -36px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.border-vertical {\n  left: -54px;\n  top: -36px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.border-outside {\n  left: -72px;\n  top: -36px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.border-left {\n  left: -90px;\n  top: -36px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.border-top {\n  left: -108px;\n  top: -36px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.border-right {\n  left: -126px;\n  top: -36px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.border-bottom {\n  left: -144px;\n  top: -36px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.border-none {\n  left: -162px;\n  top: -36px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.line-color {\n  left: -180px;\n  top: -36px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.line-type {\n  left: -198px;\n  top: -36px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.close {\n  left: -234px;\n  top: -36px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.chevron-down {\n  left: 0;\n  top: -54px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.chevron-up {\n  left: -18px;\n  top: -54px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.chevron-left {\n  left: -36px;\n  top: -54px;\n}\n.x-spreadsheet-icon .x-spreadsheet-icon-img.chevron-right {\n  left: -54px;\n  top: -54px;\n}\n\n\n/*# sourceMappingURL=xspreadsheet.css.map*/";
		// src/client/view-model.ts
		/**
		* Display caps: bigger sheets get a truncation notice instead of silent loss.
		*
		* Fullscreen raises them. The notice quotes the numbers from `measureSheets`
		* rather than constants of its own, so what it promises and what the grid does
		* cannot drift apart.
		*/
		const INLINE_RENDER_ROWS = 2e3;
		const FULLSCREEN_RENDER_ROWS = 2e4;
		/** Minimum grid size, so a one-cell sheet still looks like a worksheet. */
		const MIN_RENDER_ROWS = 10;
		const MIN_RENDER_COLS = 5;
		/** 1-based column index → letters ("A", "Z", "AA"), matching Excel addressing. */
		function columnName(index) {
			let name = "";
			let value = index;
			while (value > 0) {
				const remainder = (value - 1) % 26;
				name = `${String.fromCharCode(65 + remainder)}${name}`;
				value = Math.floor((value - remainder - 1) / 26);
			}
			return name;
		}
		/** A cell's displayed text: the formula when there is one, else the literal. */
		function cellText(value, formula) {
			if (formula) return formula;
			if (value === null || value === void 0) return "";
			if (typeof value === "object") return JSON.stringify(value);
			return String(value);
		}
		/** "订单!AB12" → { row: 11, col: 27 } (0-based); null when not an A1 address. */
		function parseCellId(id) {
			const body = id.split("!").pop() ?? "";
			const match = /^([A-Za-z]+)(\d+)$/.exec(body);
			if (match === null) return null;
			const row = Number(match[2]);
			if (!Number.isFinite(row) || row < 1) return null;
			return {
				row,
				col: [...match[1].toUpperCase()].reduce((acc, char) => acc * 26 + (char.charCodeAt(0) - 64), 0)
			};
		}
		/** Grid size for `sheets`: content size clamped to the cap for this mode. */
		function measureSheets(sheets, fullscreen) {
			const capRows = fullscreen ? FULLSCREEN_RENDER_ROWS : INLINE_RENDER_ROWS;
			const capCols = fullscreen ? 500 : 100;
			let maxRows = 1;
			let maxCols = 1;
			for (const sheet of sheets) for (const cell of sheet.cells) {
				const address = parseCellId(cell.id);
				if (address === null) continue;
				if (address.row > maxRows) maxRows = address.row;
				if (address.col > maxCols) maxCols = address.col;
			}
			return {
				rows: Math.min(capRows, Math.max(MIN_RENDER_ROWS, maxRows)),
				cols: Math.min(capCols, Math.max(MIN_RENDER_COLS, maxCols)),
				capRows,
				capCols,
				truncated: maxRows > capRows || maxCols > capCols
			};
		}
		/**
		* Name of the sheet the grid is actually showing, or null when it cannot be
		* trusted. The library's edit event carries only row/col, so deriving the
		* address from `sheets[0]` silently writes edits to the wrong sheet.
		*
		* The active DataProxy is `grid.sheet.data` and its index in `grid.datas`
		* identifies which loaded sheet is on screen. A tab renamed/added/deleted in
		* the grid no longer matches the file at that index: return null so the caller
		* reports an error instead of guessing an address.
		*/
		function activeSheetName(grid, sheets) {
			const instance = grid;
			const datas = Array.isArray(instance?.datas) ? instance.datas : null;
			const active = instance?.sheet?.data;
			if (datas !== null && active !== void 0) {
				const index = datas.indexOf(active);
				if (index >= 0 && index < sheets.length) {
					const liveName = datas[index]?.name;
					return typeof liveName === "string" && liveName === sheets[index].sheet ? liveName : null;
				}
				return null;
			}
			return sheets.length === 1 ? sheets[0].sheet : null;
		}
		/**
		* Present one sheet to the grid at a time.
		*
		* The library's bottom bar lets users rename, add and delete tabs in the browser
		* only; its edit event has no sheet identity, so those tabs are ambiguous. We
		* render our own tabs and hand the grid a single sheet, which makes the active
		* sheet unambiguous even when the library exposes no internals.
		*/
		function selectSheet(sheets, index) {
			if (sheets.length === 0) return sheets;
			return [sheets[Math.max(0, Math.min(index, sheets.length - 1))]];
		}
		/** Display text of one sheet-qualified cell id, or null when it is empty/absent. */
		function findCellText(sheets, id) {
			const target = id.toUpperCase();
			for (const sheet of sheets) for (const cell of sheet.cells) if (cell.id.toUpperCase() === target) return cellText(cell.value, cell.formula);
			return null;
		}
		/**
		* Overlay local display values onto a read result.
		*
		* `/excel-undo` restores the file but the tool card still holds the old read
		* result; the host command reply has no channel for a fresh read. Keeping the
		* pre-edit text here lets the grid show the restored value immediately. An
		* override of `null` clears the cell; one for an address not present in the
		* original result adds an empty-then-filled cell.
		*/
		function applyCellOverrides(sheets, overrides) {
			const pairs = Object.entries(overrides);
			if (pairs.length === 0) return sheets;
			return sheets.map((sheet) => {
				const additions = [];
				const cells = sheet.cells.map((cell) => {
					const pair = pairs.find(([id]) => id.toUpperCase() === cell.id.toUpperCase());
					if (pair === void 0) return cell;
					return {
						id: cell.id,
						value: pair[1],
						formula: void 0
					};
				});
				for (const [id, value] of pairs) {
					if (parseCellId(id) === null) continue;
					const bang = id.lastIndexOf("!");
					if ((bang < 0 ? sheet.sheet : id.slice(0, bang)).toUpperCase() !== sheet.sheet.toUpperCase()) continue;
					if (cells.some((cell) => cell.id.toUpperCase() === id.toUpperCase())) continue;
					additions.push({
						id,
						value
					});
				}
				return {
					...sheet,
					cells: [...cells, ...additions]
				};
			});
		}
		/** x-data-spreadsheet payload: row/col keyed cells with display text, per sheet. */
		function toGridData(sheets) {
			return sheets.map((sheet) => {
				const rows = {};
				for (const cell of sheet.cells) {
					const address = parseCellId(cell.id);
					if (address === null) continue;
					const row = rows[address.row - 1] ??= { cells: {} };
					row.cells[address.col - 1] = { text: cellText(cell.value, cell.formula) };
				}
				return {
					name: sheet.sheet,
					rows
				};
			});
		}
		// src/client/dom-guards.ts
		/** Anything a person types into — the grid's global shortcuts must stay out of it. */
		const TYPING_SELECTOR = "input, textarea, select, [contenteditable]:not([contenteditable=\"false\"])";
		/**
		* Record the window listeners added while `build()` runs, so unmount can remove
		* them. The library has no `destroy()`; `el.innerHTML = ''` leaves
		* resize/click/paste/keydown registered, reloading a canvas that is no longer
		* in the document.
		*/
		function captureWindowListeners(build) {
			const listeners = [];
			const windowNative = window.addEventListener;
			const bodyNative = document.body.addEventListener;
			const patch = (target, native, source) => {
				target.addEventListener = function(type, listener, options) {
					listeners.push([
						type,
						listener,
						options,
						source
					]);
					native.call(this, type, listener, options);
				};
			};
			patch(window, windowNative, "window");
			patch(document.body, bodyNative, "body");
			try {
				return {
					value: build(),
					listeners
				};
			} catch (error) {
				removeCapturedListeners(listeners);
				throw error;
			} finally {
				window.addEventListener = windowNative;
				document.body.addEventListener = bodyNative;
			}
		}
		/** Remove captured handlers from the target they were actually added to. */
		function removeCapturedListeners(listeners) {
			for (const [type, listener, options, source] of listeners) (source === "body" ? document.body : window).removeEventListener(type, listener, options);
		}
		/**
		* The library decides that "the keyboard belongs to the grid" from the last
		* window click, then handles arrows / ctrl+z / paste globally and calls
		* `preventDefault()`. One click on a cell was enough to stop the caret keys
		* from working in the composer — the card looked like it kept the focus.
		*
		* Keep the handlers registered (the click flag still needs updating) but skip
		* them when the event is aimed at a text field outside the grid. Inside the
		* grid, or on plain page chrome, they behave exactly as before.
		*/
		function scopeGlobalTypingToGrid(listeners, root) {
			for (let index = 0; index < listeners.length; index += 1) {
				const [type, listener, options, source] = listeners[index];
				if (source === "body" || type !== "keydown" && type !== "paste") continue;
				window.removeEventListener(type, listener, options);
				const guarded = (event) => {
					const target = event.target;
					if (target instanceof Element && !root.contains(target) && target.closest("input, textarea, select, [contenteditable]:not([contenteditable=\"false\"])") !== null) return;
					if (typeof listener === "function") listener.call(window, event);
					else listener.handleEvent(event);
				};
				window.addEventListener(type, guarded, options);
				listeners[index] = [
					type,
					guarded,
					options
				];
			}
		}
		/**
		* Every focusable element the grid owns must keep focus local: a plain `focus()`
		* scrolls all ancestors to reveal the target, which yanks the conversation
		* column around whenever a cell is selected or edited.
		*
		* The editor textarea is only half of it. The library also focuses a 0-width
		* hidden input on **every** cell selection (`Selector.setAreaOffset`), so
		* clicking around a card repeatedly pulls focus into it and can drag the
		* surrounding scroll container. Patch both, and leave focusables outside the
		* grid (the chat composer) untouched.
		*/
		function keepGridFocusInPlace(root) {
			const focusables = root.querySelectorAll(TYPING_SELECTOR);
			for (const focusable of focusables) {
				const nativeFocus = focusable.focus.bind(focusable);
				focusable.focus = (options) => nativeFocus({
					preventScroll: true,
					...options
				});
			}
		}
		// src/client/command-remote.ts
		/**
		* DSH 0.3 passes the session and attachment array explicitly. The 0.2.2
		* gateway injected the session. Older hosts returned the result directly.
		* Select the signature before dispatch so a write is never retried.
		*/
		async function executeCommand(remote, line, sessionId, phasedView) {
			const args = phasedView ? [
				sessionId,
				line,
				[]
			] : typeof remote.has === "function" ? [line, []] : [sessionId, line];
			const outcome = await remote.execute(...args);
			if (outcome.ok === false && outcome.error?.message) throw new Error(outcome.error.message);
			return outcome.value?.result ?? outcome.result;
		}
		/** Workbench requests contain the complete table. Never replay a failed RPC as a chat command. */
		async function runWorkbench(connection, sessionId, payload) {
			const result = await connection.rpc.call("/api", "excelReSheet/interact", { args: {
				agentId: sessionId,
				rawInput: JSON.stringify(payload)
			} }, AbortSignal.timeout(6e4));
			if (!result.ok || !result.value?.kind) throw new Error(result.error?.message || "ReSheet RPC unavailable");
			return result.value;
		}
		// src/formula.ts
		/**
		* Convert a column letter (A … Z, AA … XFD) to its 1-based number.
		*
		* Validation belongs here rather than downstream. This used to fold *any*
		* string into a number — `columnToNumber('Sheet1')` returned 229493717 — so a
		* model that emitted a column *name* where a letter was expected sailed past
		* every guard and only failed much later, as `Invalid column letter: SHEESK`
		* (the round-trip of 229493717) or, worse, as `sheet.getColumn(229493717)`
		* allocating until the process ran out of memory. Rejecting at the boundary
		* keeps the error next to the argument that caused it.
		*/
		function columnToNumber(column) {
			if (typeof column !== "string") throw new Error(`invalid column letter: ${JSON.stringify(column)}`);
			const normalized = column.toUpperCase();
			if (!/^[A-Z]{1,3}$/.test(normalized)) throw new Error(`invalid column letter: ${column}`);
			let value = 0;
			for (const char of normalized) value = value * 26 + (char.charCodeAt(0) - 64);
			if (value > 16384) throw new Error(`column out of range: ${column} (Excel supports A..XFD)`);
			return value;
		}
		function numberToColumn(value) {
			let result = "";
			let n = value;
			while (n > 0) {
				const remainder = (n - 1) % 26;
				result = String.fromCharCode(65 + remainder) + result;
				n = Math.floor((n - 1) / 26);
			}
			return result;
		}
		// src/resheet/sheet.ts
		function transcription(cell) {
			return cell.correction?.text ?? cell.rawText;
		}
		function isIdentifier(title) {
			return /^(?:编号|序号|编码|产品编号|工号|学号|id|sku)$/i.test(title.trim());
		}
		function headerText(sheet, index) {
			const { headerRow, columns, cells } = sheet;
			if (!headerRow) return "";
			const cell = cells[(headerRow - 1) * columns + index];
			if (!cell?.coveredBy) return cell ? transcription(cell) : "";
			const { col, row } = position(cell.coveredBy);
			return col === index + 1 ? transcription(cells[(row - 1) * columns + index]) : "";
		}
		function normalize(raw) {
			const text = raw.trim().normalize("NFKC").replaceAll("−", "-");
			const literal = {
				value: raw,
				dataType: "text",
				decimals: 0
			};
			if (!text) return {
				value: null,
				dataType: "empty",
				decimals: 0
			};
			const date = /^(\d{4})[-/年](\d{1,2})[-/月](\d{1,2})日?$/.exec(text);
			if (date) {
				const iso = `${date[1]}-${date[2].padStart(2, "0")}-${date[3].padStart(2, "0")}`;
				const time = Date.parse(iso);
				if (Number.isFinite(time) && new Date(time).toISOString().startsWith(iso)) return {
					value: iso,
					dataType: "date",
					decimals: 0
				};
			}
			const accounting = /^\(.*\)$/.test(text);
			const parts = /^([+-]?)([¥$€£]?)\s*((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|\.\d+)\s*(%|万亿?元?|亿[元]?|元)?$/.exec(accounting ? text.slice(1, -1) : text);
			if (!parts || accounting && parts[1]) return literal;
			const [, sign, currency, digits, unit = ""] = parts;
			const plain = digits.replaceAll(",", "");
			if (/^0\d/.test(plain) || plain.replace(/[.]/g, "").length > 15) return literal;
			const power = unit === "%" ? -2 : unit.startsWith("万亿") ? 12 : unit.startsWith("万") ? 4 : unit.startsWith("亿") ? 8 : 0;
			const value = Number(plain + "e" + power) * (accounting || sign === "-" ? -1 : 1);
			const decimals = plain.split(".")[1]?.length ?? 0;
			return {
				value: value || 0,
				dataType: unit === "%" ? "percentage" : currency || unit ? "currency" : "number",
				decimals
			};
		}
		function matches(cell, result) {
			if (typeof cell.value !== "number" || !Number.isFinite(result)) return false;
			const scale = cell.dataType === "percentage" ? .01 : /万亿元?$/.test(transcription(cell)) ? 1e12 : /亿元?$/.test(transcription(cell)) ? 1e8 : /万元?$/.test(transcription(cell)) ? 1e4 : 1;
			const tolerance = .5 * 10 ** -cell.decimals * scale;
			return Math.abs(result - cell.value) < tolerance + Number.EPSILON * Math.abs(result);
		}
		const roles = [
			["price", /^(单价|售价|原价|销售单价|unitprice|price)$/],
			["qty", /^(数量|销售数量|销量|件数|qty|quantity|units)$/],
			["sales", /^(销售额|销售收入|营收|收入|总价|金额|revenue|sales|amount)$/],
			["unitCost", /^(单位成本|单件成本|成本单价|进价|unitcost)$/],
			["cost", /^(总成本|销售成本|成本|totalcost|cost)$/],
			["profit", /^(利润|毛利|净利润|profit|grossprofit)$/],
			["margin", /^(利润率|毛利率|净利率|margin|profitmargin)$/],
			["basePay", /^(底薪|基本工资|基本薪资|basepay)$/],
			["bonus", /^(奖金|绩效奖金|bonus)$/],
			["grossPay", /^(应发工资|应发合计|工资合计|grosspay)$/],
			["discount", /^(折扣|折扣率|discount)$/],
			["discounted", /^(折后价|折后单价|discountedprice)$/],
			["target", /^(目标|目标值|计划|target)$/],
			["actual", /^(实际|实际值|完成量|actual)$/],
			["completion", /^(达成率|完成率|completion)$/],
			["prior", /^(上期|上月|去年|prior)$/],
			["current", /^(本期|本月|今年|current)$/],
			["growth", /^(增长率|同比增长率|环比增长率|growth)$/],
			["input", /^(序号|编号|编码|商品|名称|日期|id|sku|name|date|产品编号|工号|学号)$/]
		];
		function field(text, hint) {
			const key = text.toLowerCase().replace(/\s|[（(].*?[）)]|[%％]/g, "");
			return roles.find(([, re]) => re.test(key))?.[0] ?? roles.find(([role]) => role === hint)?.[0] ?? "unknown";
		}
		function position(address) {
			const m = /^([A-Z]{1,3})([1-9]\d{0,5})$/.exec(address);
			if (!m) throw new Error(`无效地址 ${address}`);
			return {
				col: columnToNumber(m[1]),
				row: Number(m[2])
			};
		}
		// src/resheet/arithmetic.ts
		/** Only the local arithmetic subset can reach Excel as executable formulas. */
		function evaluate(formula, read) {
			const body = formula.slice(1).toUpperCase();
			if (!formula.startsWith("=") || body.length > 180) throw new Error("无效公式");
			const tokens = body.match(/\$?[A-Z]{1,3}\$?\d+|AVERAGE|MAX|MIN|SUM|\d+(?:\.\d+)?|[()+*/:-]/g) ?? [];
			if (tokens.join("") !== body) throw new Error("仅支持表内四则运算和 SUM、AVERAGE、MIN、MAX");
			let index = 0;
			function take(token) {
				if (tokens[index] !== token) throw new Error("公式格式错误");
				index++;
			}
			function atom() {
				const token = tokens[index++];
				if (token === "-") return -atom();
				if (token === "(") {
					const value = expression();
					take(")");
					return value;
				}
				if ([
					"SUM",
					"AVERAGE",
					"MAX",
					"MIN"
				].includes(token)) {
					take("(");
					const a = position(tokens[index++]?.replaceAll("$", ""));
					take(":");
					const b = position(tokens[index++]?.replaceAll("$", ""));
					take(")");
					if (a.row > b.row || a.col > b.col || (b.row - a.row + 1) * (b.col - a.col + 1) > 12e3) throw new Error("无效引用范围");
					const values = [];
					for (let r = a.row; r <= b.row; r++) for (let c = a.col; c <= b.col; c++) {
						const value = read(numberToColumn(c) + r);
						if (typeof value === "number") values.push(value);
					}
					if (!values.length) throw new Error("引用范围内没有数值");
					if (token === "MIN") return Math.min(...values);
					if (token === "MAX") return Math.max(...values);
					return values.reduce((a, b) => a + b, 0) / (token === "AVERAGE" ? values.length : 1);
				}
				if (/^\d/.test(token)) return Number(token);
				if (!token) throw new Error("公式缺少操作数");
				const address = token.replaceAll("$", "");
				position(address);
				const value = read(address);
				if (typeof value !== "number") throw new Error(`${address} 缺少数值`);
				return value;
			}
			function term() {
				let n = atom();
				while (["*", "/"].includes(tokens[index])) {
					const op = tokens[index++];
					const right = atom();
					if (op === "/" && right === 0) throw new Error("除数不能为零");
					n = op === "*" ? n * right : n / right;
				}
				return n;
			}
			function expression() {
				let n = term();
				while (["+", "-"].includes(tokens[index])) n += tokens[index++] === "+" ? term() : -term();
				return n;
			}
			const value = expression();
			if (index !== tokens.length || !Number.isFinite(value)) throw new Error("无效计算结果");
			return value || 0;
		}
		function calculate(sheet) {
			const cells = new Map(sheet.cells.map((c) => [c.address, c]));
			const active = /* @__PURE__ */ new Set();
			const values = /* @__PURE__ */ new Map();
			let budget = 25e4;
			function read(address) {
				if (--budget < 0) throw new Error("引用范围过多");
				if (values.has(address)) return values.get(address);
				const cell = cells.get(address);
				if (!cell || cell.coveredBy) throw new Error(`无法引用 ${address}`);
				if (active.has(address)) throw new Error(`循环引用 ${address}`);
				active.add(address);
				const value = cell.formula ? evaluate(cell.formula, read) : cell.value;
				active.delete(address);
				values.set(address, value);
				return value;
			}
			for (const cell of cells.values()) if (!cell.coveredBy) read(cell.address);
			for (const cell of cells.values()) if (cell.formula) cell.value = values.get(cell.address);
		}
		// src/resheet/inference.ts
		const rules = [
			[
				"grossPay",
				"basePay",
				"+",
				"bonus"
			],
			[
				"discounted",
				"price",
				"*",
				"discount"
			],
			[
				"sales",
				"price",
				"*",
				"qty"
			],
			[
				"cost",
				"unitCost",
				"*",
				"qty"
			],
			[
				"profit",
				"sales",
				"-",
				"cost"
			],
			[
				"margin",
				"profit",
				"/",
				"sales"
			],
			[
				"completion",
				"actual",
				"/",
				"target"
			],
			[
				"growth",
				"current",
				"growth",
				"prior"
			]
		];
		const inputs = [
			"basePay",
			"bonus",
			"discount",
			"price",
			"qty",
			"unitCost",
			"input",
			"prior",
			"current",
			"target",
			"actual"
		];
		const aggregates = {
			合计: "SUM",
			总计: "SUM",
			小计: "SUM",
			平均: "AVERAGE",
			平均值: "AVERAGE",
			最大值: "MAX",
			最小值: "MIN",
			total: "SUM",
			sum: "SUM",
			average: "AVERAGE",
			max: "MAX",
			min: "MIN"
		};
		function isSummary(text) {
			return Object.hasOwn(aggregates, text.trim().toLowerCase());
		}
		function unit(header) {
			const suffix = header.match(/[（(](万亿|亿|万)元[）)]/)?.[1];
			return suffix === "万亿" ? 1e12 : suffix === "亿" ? 1e8 : suffix === "万" ? 1e4 : 1;
		}
		const column = (c) => numberToColumn(c + 1);
		function binary(a, op, b) {
			return op === "growth" ? `(${a}-${b})/${b}` : a + op + b;
		}
		function compute(a, op, b) {
			switch (op) {
				case "+": return a + b;
				case "-": return a - b;
				case "*": return a * b;
				case "/": return a / b;
				case "growth": return (a - b) / b;
			}
		}
		/** Score is a ranking heuristic. Only unique, semantically directed and tested patterns are installed. */
		function inferFormulas(sheet) {
			const at = (r, c) => sheet.cells[(r - 1) * sheet.columns + c];
			const header = (c) => headerText(sheet, c) || column(c);
			const scales = sheet.fields.map((_, c) => {
				const scale = unit(header(c));
				if (scale === 1) return 1;
				for (let r = sheet.headerRow + 1; r <= sheet.rows; r++) if (/[亿万]元?$/.test(transcription(at(r, c)).trim())) return 1;
				return scale;
			});
			const flagged = new Set(sheet.warnings.map((w) => w.address));
			const data = [];
			const summaries = /* @__PURE__ */ new Map();
			for (let r = sheet.headerRow + 1; r <= sheet.rows; r++) {
				const key = transcription(at(r, 0)).trim().toLowerCase();
				if (isSummary(key)) summaries.set(r, aggregates[key]);
				else data.push(r);
			}
			const cells = new Map(sheet.cells.map((cell) => [cell.address, cell]));
			const numeric = sheet.fields.map((_, i) => i).filter((c) => data.some((r) => typeof at(r, c).value === "number"));
			const pending = [];
			const ratios = /* @__PURE__ */ new Map();
			const operand = (c, r) => scales[c] === 1 ? column(c) + r : `(${column(c)}${r}*${scales[c]})`;
			const byTarget = /* @__PURE__ */ new Map();
			const upstream = /* @__PURE__ */ new Set();
			for (const target of numeric) {
				if (inputs.includes(sheet.fields[target])) continue;
				const candidates = [];
				const others = numeric.filter((c) => c !== target);
				const samples = data.filter((r) => typeof at(r, target).value === "number");
				if (!samples.length) continue;
				for (const a of others) for (const b of others) {
					if (a === b) continue;
					for (const op of [
						"*",
						"+",
						"-",
						"/",
						"growth"
					]) {
						if ((op === "*" || op === "+") && a > b) continue;
						const directed = rules.some(([out, left, operation, right]) => out === sheet.fields[target] && operation === op && (left === sheet.fields[a] && right === sheet.fields[b] || (op === "*" || op === "+") && left === sheet.fields[b] && right === sheet.fields[a]));
						if (!directed && numeric.length > 16 && (Math.abs(a - target) > 4 || Math.abs(b - target) > 4)) continue;
						const conflicts = [];
						const observations = /* @__PURE__ */ new Set();
						let tested = 0;
						for (const r of samples) {
							const x = at(r, a).value, y = at(r, b).value;
							if (typeof x !== "number" || typeof y !== "number") continue;
							const result = compute(x * scales[a], op, y * scales[b]) / scales[target];
							tested++;
							if (matches(at(r, target), result)) observations.add(`${x},${y}`);
							else conflicts.push(at(r, target).address);
						}
						const matched = tested - conflicts.length;
						if (!matched || matched / tested < (directed ? .6 : .8) || !directed && matched < 2) continue;
						const accuracy = matched / tested;
						const coverage = matched / samples.length;
						const forward = a < target && b < target;
						const score = .4 * accuracy + .2 * (directed ? 1 : .35) + .15 * coverage + .15 * (directed || forward ? 1 : .3) + .1 * (op === "growth" ? .9 : 1);
						if (score < .6) continue;
						const expressions = {};
						for (const r of samples) if (typeof at(r, a).value === "number" && typeof at(r, b).value === "number") {
							const expression = binary(operand(a, r), op, operand(b, r));
							expressions[at(r, target).address] = scales[target] !== 1 ? `=(${expression})/${scales[target]}` : "=" + expression;
						}
						if (directed) {
							upstream.add(a);
							upstream.add(b);
						}
						candidates.push({
							target: column(target),
							label: binary(header(a), op, header(b)),
							directed,
							ratio: directed && (op === "/" || op === "growth") ? [
								a,
								b,
								op
							] : void 0,
							independent: observations.size >= 3,
							score: Math.round(score * 1e3) / 1e3,
							matched,
							tested,
							conflicts,
							expressions
						});
					}
				}
				candidates.sort((left, right) => Number(right.directed) - Number(left.directed) || right.score - left.score);
				if (candidates.length) byTarget.set(target, candidates);
			}
			for (const [target, candidates] of byTarget) {
				const best = candidates[0];
				if (!best.directed && upstream.has(target)) continue;
				sheet.formulas.push(...candidates.slice(0, 3).map(({ directed, independent, ratio, ...entry }) => entry));
				const unique = !candidates.slice(1).some((c) => c.directed === best.directed && c.score >= best.score - .025);
				if (best.ratio && unique && best.independent && !best.conflicts.length && best.score >= .95) ratios.set(target, best.ratio);
				for (const [id, formula] of Object.entries(best.expressions)) {
					const cell = cells.get(id);
					cell.inferredFormula = formula;
					cell.status = best.conflicts.includes(id) ? "conflict" : "pending";
					if (cell.status === "pending" && best.directed && best.independent && unique && best.score >= .95) pending.push({
						cell,
						formula
					});
				}
			}
			let start = sheet.headerRow + 1;
			const subtotals = [];
			for (const [row, func] of summaries) {
				const key = transcription(at(row, 0)).trim();
				if (key === "小计") subtotals.push(row);
				if (func === "SUM" && key !== "小计" && subtotals.length > 1 && start === row) {
					for (const c of numeric) {
						const cell = at(row, c);
						const parts = subtotals.map((r) => at(r, c));
						if (typeof cell.value !== "number" || !parts.every((part) => part.inferredFormula?.startsWith("=SUM("))) continue;
						const formula = "=" + parts.map((part) => part.address).join("+");
						if (formula.length > 180) continue;
						const valid = matches(cell, evaluate(formula, (id) => cells.get(id).value));
						cell.inferredFormula = formula;
						cell.status = valid ? "pending" : "conflict";
						sheet.formulas.push({
							target: cell.address,
							label: formula.slice(1),
							score: valid ? .9 : .6,
							matched: Number(valid),
							tested: 1,
							conflicts: valid ? [] : [cell.address],
							expressions: { [cell.address]: formula }
						});
						if (valid) pending.push({
							cell,
							formula
						});
					}
					subtotals.length = 0;
				}
				if (row - start >= 1 && (start === sheet.headerRow + 1 || key === "小计")) for (const c of numeric) {
					const cell = at(row, c);
					if (typeof cell.value !== "number") continue;
					let end = row - 1;
					while (end >= start && summaries.has(end)) end--;
					if (end < start) continue;
					const expression = `=${func}(${column(c)}${start}:${column(c)}${end})`;
					let count = 0;
					for (let r = start; r <= end; r++) if (typeof at(r, c).value === "number") count++;
					if (!count) continue;
					const valid = matches(cell, evaluate(expression, (id) => cells.get(id).value));
					if (func === "SUM" && [
						"price",
						"discount",
						"discounted",
						"unitCost",
						"margin",
						"growth",
						"completion"
					].includes(sheet.fields[c])) continue;
					cell.inferredFormula = expression;
					cell.status = valid ? "pending" : "conflict";
					sheet.formulas.push({
						target: cell.address,
						label: expression.slice(1),
						score: valid ? .9 : .6,
						matched: Number(valid),
						tested: 1,
						conflicts: valid ? [] : [cell.address],
						expressions: { [cell.address]: expression }
					});
					if (valid && count >= 3 && count === end - start + 1) pending.push({
						cell,
						formula: expression
					});
				}
				if (key === "小计") start = row + 1;
				else if (row < sheet.rows && !summaries.has(row + 1)) start = row + 1;
			}
			const totals = new Set(pending.map((p) => p.cell.address));
			for (const [row, func] of summaries) {
				if (func !== "SUM") continue;
				for (const [target, [a, b, op]] of ratios) {
					const cell = at(row, target);
					if (typeof cell.value !== "number" || scales[target] !== 1 || !totals.has(at(row, a).address) || !totals.has(at(row, b).address) || at(row, b).value === 0) continue;
					const formula = "=" + binary(operand(a, row), op, operand(b, row));
					const valid = matches(cell, evaluate(formula, (id) => cells.get(id).value));
					cell.inferredFormula = formula;
					cell.status = valid ? "pending" : "conflict";
					sheet.formulas.push({
						target: cell.address,
						label: binary(header(a), op, header(b)),
						score: valid ? .9 : .6,
						matched: Number(valid),
						tested: 1,
						conflicts: valid ? [] : [cell.address],
						expressions: { [cell.address]: formula }
					});
					if (valid) pending.push({
						cell,
						formula
					});
				}
			}
			const scheduled = new Map(pending.map((p) => [p.cell.address, p]));
			const visiting = /* @__PURE__ */ new Set();
			function verify(id) {
				const cell = cells.get(id);
				if (flagged.has(id) || cell.status === "conflict" || visiting.has(id)) throw new Error("需要复核");
				const entry = scheduled.get(id);
				if (entry) {
					visiting.add(id);
					try {
						const result = evaluate(entry.formula, verify);
						if (matches(cell, result)) {
							cell.formula = entry.formula;
							cell.value = result;
							cell.status = "verified";
						}
					} finally {
						scheduled.delete(id);
						visiting.delete(id);
					}
				}
				if (cell.status === "pending") throw new Error("上游公式待确认");
				return cell.value;
			}
			for (const { cell } of pending) try {
				verify(cell.address);
			} catch {}
			calculate(sheet);
			return sheet;
		}
		// src/resheet/calculate.ts
		/** Reconstruct from the confirmed screenshot, never from formula caches or
		* scenario values. Explicit overrides are replayed after numeric verification. */
		function rebuild(sheet) {
			const overrides = /* @__PURE__ */ new Map();
			const corrected = /* @__PURE__ */ new Set();
			const codes = sheet.fields.map((_, index) => {
				const title = headerText(sheet, index);
				const leaf = sheet.cells[(sheet.headerRow - 1) * sheet.columns + index];
				if ((leaf?.coveredBy ? sheet.cells.find((c) => c.address === leaf.coveredBy) : leaf)?.correction) sheet.fields[index] = field(title);
				return isIdentifier(title);
			});
			for (const cell of sheet.cells) {
				const { address, edited, value, dataType, decimals, formula } = cell;
				if (cell.status === "user_confirmed") overrides.set(address, {
					edited,
					value,
					dataType,
					decimals,
					formula,
					status: "user_confirmed"
				});
				const text = transcription(cell);
				const { row, col } = position(address);
				Object.assign(cell, normalize(text));
				if (row > sheet.headerRow && codes[col - 1] && text) {
					cell.value = text;
					cell.dataType = "text";
				}
				delete cell.formula;
				delete cell.inferredFormula;
				delete cell.edited;
				cell.status = "recognized";
				if (cell.correction) {
					corrected.add(address);
					cell.edited = text;
				}
			}
			sheet.warnings = sheet.warnings.filter((w) => !corrected.has(w.address));
			sheet.formulas = [];
			if (!sheet.inferenceDisabled) inferFormulas(sheet);
			for (const cell of sheet.cells) {
				const pinned = overrides.get(cell.address);
				if (pinned) Object.assign(cell, pinned);
			}
			calculate(sheet);
			return sheet;
		}
		/** Work on a copy. Failed verification, including downstream division by zero, aborts the entire batch. */
		function changeSheet(sheet, changes) {
			if (!Array.isArray(changes) || changes.length > sheet.cells.length) throw new Error("无效修改列表");
			const next = structuredClone(sheet);
			const cells = new Map(next.cells.map((c) => [c.address, c]));
			const corrections = changes.filter((c) => [
				"correct",
				"verify",
				"review",
				"enhanced"
			].includes(c.action ?? ""));
			if (corrections.length) {
				if (corrections.length !== changes.length) throw new Error("请将校对与试算分开提交");
				const seen = /* @__PURE__ */ new Set();
				for (const { address, action, value } of corrections) {
					const cell = cells.get(address);
					if (!cell || cell.coveredBy || seen.has(address)) throw new Error("无效或重复的校对地址 " + address);
					seen.add(address);
					if (action !== "correct" && action !== "verify" && action !== "review" && action !== "enhanced") throw new Error("无效校对操作");
					const text = action === "correct" ? value : action === "verify" ? cell.rawText : cell.ocr?.[action];
					if (typeof text !== "string" || text.length > 4096) throw new Error("无效或缺少校对读数 " + address);
					cell.correction = {
						text,
						via: action
					};
				}
				return rebuild(next);
			}
			function confirm(cell, formula) {
				if (formula) cell.formula = formula;
				else delete cell.formula;
				cell.status = "user_confirmed";
			}
			for (const change of changes) {
				const cell = cells.get(change.address);
				if (!cell || cell.coveredBy) throw new Error(`无效单元格 ${change.address}`);
				if (change.action === "keep") {
					const { col, row } = position(cell.address);
					const original = normalize(cell.rawText);
					if (cell.rawText && row > sheet.headerRow && isIdentifier(headerText(sheet, col - 1))) {
						original.dataType = "text";
						original.value = cell.rawText;
					}
					Object.assign(cell, original, { edited: cell.rawText });
					confirm(cell);
				} else if (change.action === "accept" || change.action === "column") {
					const group = change.candidate === void 0 ? next.formulas.find((g) => g.expressions[cell.address]) : next.formulas[change.candidate];
					if (!group?.expressions[cell.address]) throw new Error("没有可用的候选公式");
					for (const [id, formula] of Object.entries(group.expressions)) {
						const target = cells.get(id);
						if (change.action === "column") {
							if (group.conflicts.includes(id) || target.status === "conflict" || target.status === "user_confirmed") continue;
						} else if (id !== cell.address) continue;
						confirm(target, formula);
						target.edited = formula;
					}
				} else if (change.action === void 0 && typeof change.value === "string" && change.value.length <= 4096) {
					const input = change.value;
					const formula = input.startsWith("=") ? input.toUpperCase() : void 0;
					if (!formula) Object.assign(cell, normalize(input));
					else if (typeof cell.value !== "number") cell.dataType = "number";
					cell.edited = input;
					confirm(cell, formula);
				} else throw new Error("请输入新值或选择候选公式");
			}
			calculate(next);
			return next;
		}
		// src/client/locale.ts
		/**
		* Client-side copy for the excel_* tool cards.
		*
		* DSH's Web GUI has its own locale preference (Settings → General). The Host
		* tool output is translated by the plugin's `language` config, while the card
		* chrome is translated here so a card never mixes a Chinese heading with an
		* English conversation. The two settings are independent on purpose.
		*/
		const LOCALE_NS = "dsh-excel-chat";
		let translate = (key) => key;
		/** Bound once in apply(); a late-arriving locale register keeps this identity. */
		function setTranslator(next) {
			translate = next ?? ((key) => key);
		}
		function t(key, params) {
			return translate(key, params);
		}
		const LOCALE_DICTS = {
			zh: {
				rsLanguage: "zh",
				rsSummary: "{rows} 行 × {columns} 列 · {count} 个公式 · {conflicts} 处冲突",
				rsSnapshot: "调用时 · ",
				rsPreview: "本次试算未保存，下方显示当前工作表。",
				rsStitched: "已拼接 {parts} 张原图，调用视觉模型 {calls} 次。选中单元格可定位到对应截图。",
				rsSegments: "已拼接 {parts} 段，调用视觉模型 {calls} 次。在公式栏左侧输入地址，回车定位。",
				"能力清单": "能力清单",
				"workbench": "工作台",
				"nActions": "{count} 项可执行",
				"sheets": "工作表",
				"alerts": "重点",
				"warns": "提醒",
				"infos": "信息",
				"fillComposer": "填入对话",
				"filled": "✓ 已填入",
				"filledTip": "✓ 已填入输入框",
				"menuNote": "直接回复编号，或把示例话术发给我即可；做完不满意可以用 excel_undo 回滚。",
				"dataInsight": "数据洞察",
				"insight": "数据洞察",
				"findings": "{sheet} · {count} 条发现",
				"nextSteps": "建议下一步",
				"noFindings": "未发现问题。",
				"formulaHealth": "公式体检",
				"autofix": "公式体检与自动修复",
				"healthScore": "健康分 {score}",
				"fixedCount": "修复 {count} 处",
				"beforeAnomalies": "修复前异常",
				"afterAnomalies": "修复后异常",
				"consistent": "✓ 公式一致",
				"cell": "单元格",
				"before": "修复前",
				"after": "修复后",
				"formulaKind": "公式",
				"open": "打开",
				"result": "结果",
				"fullscreen": "全屏查看",
				"exitFullscreen": "退出全屏（Esc）",
				"sheetCount": "{count} 个工作表",
				"editable": "可直接编辑",
				"inlineSave": "改完回车：变更会通过对话让 agent 执行 set 并重新预览",
				"inPlaceSave": "改完回车 = 就地保存本地文件（自动备份 .bak，可撤销）",
				"undo": "撤销本次修改",
				"saveFailed": "保存失败：{message}",
				"rolledBack": "已回滚：{message}",
				"rollbackFailed": "回滚失败：{message}",
				"gridTruncatedInline": "表格较大：已显示前 {rows} 行 × {cols} 列，点「全屏」可看更多（{fullRows} 行 × {fullCols} 列）",
				"gridTruncatedFull": "表格较大：已显示前 {rows} 行 × {cols} 列，已达全屏显示上限",
				"gridInitFailed": "网格初始化失败：{message}",
				"sheetMismatch": "当前工作表无法对应到文件里的表（可能被改名或新建），改动未提交；请切回原有工作表。",
				"setInstruction": "请把 {cell} 的值改成 {value}，用 excel_operate 的 set 执行，完成后用 excel_read 重新预览并回复“完成”。",
				"savedInPlace": "已就地保存：{message}",
				"unknownError": "未知错误",
				"commandNotReady": "命令服务未就绪",
				"commandUnexpected": "命令服务返回了意外的结果",
				"find": "查找",
				"nMatches": "{count} 处匹配",
				"sheetsSearched": "扫描 {count} 个工作表",
				"cellsSearched": "扫描 {count} 个单元格",
				"truncated": "仅显示前 {count} 条（共 {total} 条）",
				"sheetCol": "工作表",
				"cellCol": "单元格",
				"valueCol": "值",
				"formulaCol": "公式",
				"matchedCol": "命中",
				"noMatches": "没有找到匹配项",
				"excelRead": "Excel 读取",
				"excelPreview": "Excel 预览",
				"tableSummary": "{sheet} · {rows} 行 × {cols} 列 · {formulas} 个公式",
				"rawResult": "文本结果",
				"menuSummary": "{count} 项可执行",
				"insightSummary": "{alerts} 重点 · {warns} 提醒 · {infos} 信息",
				"profile": "结构画像",
				"profileEmpty": "没有可展示的表结构",
				"profileSummary": "{sheet} · {rows} 行 × {cols} 列 · {formulas} 个公式",
				"moreSheets": "另有 {count} 个工作表",
				"profileSheetMeta": "{rows} 行 × {cols} 列 · 表头第 {row} 行 · {formulas} 个公式",
				"profileSheetMetaNoHeader": "{rows} 行 × {cols} 列 · 未识别表头 · {formulas} 个公式",
				"profileNoColumns": "没有可展示的列",
				"profileCol": "列",
				"profileHeader": "表头",
				"profileType": "类型",
				"profileNonEmpty": "非空",
				"profileMissing": "缺失",
				"profileUnique": "唯一",
				"profileSample": "范围 / 样例",
				"profileMoreColumns": "另有 {count} 列未显示",
				"dtype_string": "文本",
				"dtype_number": "数字",
				"dtype_date": "日期",
				"dtype_boolean": "布尔",
				"dtype_mixed": "混合",
				"dtype_empty": "空",
				"dtype_unknown": "未知",
				"semanticProfile": "语义画像",
				"semanticSummary": "{sheet} · 粒度 {grain} · {measures} 指标",
				"semanticEmpty": "没有可展示的语义画像",
				"grainLabel": "粒度",
				"derivedMetrics": "派生指标",
				"joinKeys": "关联键",
				"noJoinKeys": "未发现跨表关联键",
				"roleTime": "时间",
				"roleDimension": "维度",
				"roleMeasure": "指标",
				"roleId": "标识",
				"roleUnknown": "未分类",
				"formulaErrorsSummary": "{errors} 个错误 · {anomalies} 处异常",
				"formulaAnomaliesSummary": "{count} 处异常",
				"noFormulaAnomalies": "未发现公式异常",
				"formulaCountBadge": "{count} 个公式",
				"cyclesFound": "{count} 处循环引用",
				"expectedActual": "期望 → 实际",
				"moreAnomalies": "另有 {count} 条异常未显示",
				"dependencyTrace": "依赖追踪",
				"traceSummary": "{cell} · 上游 {up} · 下游 {down}",
				"traceDepth": "第 {depth} 层",
				"traceDepthTruncated": "已到深度上限",
				"traceTruncated": "仅显示前 {count} 个节点（共 {total} 个）",
				"precedents": "引用（上游）",
				"dependents": "被引用（下游）",
				"noPrecedents": "没有上游引用",
				"noDependents": "没有下游引用",
				"originCell": "起点单元格",
				"workbookDiff": "工作簿对比",
				"diffSame": "内容一致",
				"diffSummary": "+{added} 新增 · -{removed} 删除 · ~{changed} 修改",
				"nDiffs": "{count} 处差异",
				"kindAdded": "新增",
				"kindRemoved": "删除",
				"kindChanged": "修改",
				"diffKind": "变更",
				"moreDiffs": "仅显示前 {count} 条（共 {total} 条）",
				"workbookDiffEmpty": "两个工作簿的单元格内容完全一致"
			},
			en: {
				rsLanguage: "en",
				rsSummary: "{rows} rows × {columns} cols · {count} formulas · {conflicts} mismatches",
				rsSnapshot: "At tool call · ",
				rsPreview: "What-if preview only. The current sheet is shown below.",
				rsStitched: "Joined {parts} images with {calls} vision requests. Select a cell to locate its screenshot.",
				rsSegments: "Joined {parts} sections with {calls} vision requests. Enter a cell address to the left of the formula bar and press Enter.",
				"能力清单": "Capability menu",
				"workbench": "Workbench",
				"nActions": "{count} ready to run",
				"sheets": "Sheets",
				"alerts": "Critical",
				"warns": "Warnings",
				"infos": "Info",
				"fillComposer": "Use in chat",
				"filled": "✓ Added",
				"filledTip": "✓ Added to the composer",
				"menuNote": "Reply with a number or send an example; excel_undo rolls a change back.",
				"dataInsight": "Data insight",
				"insight": "Data insight",
				"findings": "{sheet} · {count} findings",
				"nextSteps": "Suggested next steps",
				"noFindings": "No issues found.",
				"formulaHealth": "Formula health",
				"autofix": "Formula health & auto-repair",
				"healthScore": "Health {score}",
				"fixedCount": "{count} fixed",
				"beforeAnomalies": "Before",
				"afterAnomalies": "After",
				"consistent": "✓ Formulas agree",
				"cell": "Cell",
				"before": "Before",
				"after": "After",
				"formulaKind": "formula",
				"open": "Open",
				"result": "Result",
				"fullscreen": "Full screen",
				"exitFullscreen": "Exit full screen (Esc)",
				"sheetCount": "{count} sheets",
				"editable": "Editable inline",
				"inlineSave": "Enter after an edit sends the change to the agent to apply and re-preview",
				"inPlaceSave": "Enter after an edit saves the file in place (.bak kept; reversible)",
				"undo": "Undo last edit",
				"saveFailed": "Save failed: {message}",
				"rolledBack": "Rolled back: {message}",
				"rollbackFailed": "Rollback failed: {message}",
				"gridTruncatedInline": "Large sheet: showing the first {rows} rows × {cols} columns; use Full screen for up to {fullRows} × {fullCols}",
				"gridTruncatedFull": "Large sheet: showing the first {rows} rows × {cols} columns (full-screen limit)",
				"gridInitFailed": "Grid failed to start: {message}",
				"sheetMismatch": "The active sheet cannot be matched to a sheet in the file (renamed or added); edit not submitted. Switch back to the original sheet.",
				"setInstruction": "Change the value of {cell} to {value} with excel_operate set, then re-preview with excel_read and reply \"done\".",
				"savedInPlace": "Saved in place: {message}",
				"unknownError": "unknown error",
				"commandNotReady": "Command service is not ready",
				"commandUnexpected": "The command service returned an unexpected result",
				"find": "Find",
				"nMatches": "{count} matches",
				"sheetsSearched": "{count} sheets scanned",
				"cellsSearched": "{count} cells scanned",
				"truncated": "Showing the first {count} of {total}",
				"sheetCol": "Sheet",
				"cellCol": "Cell",
				"valueCol": "Value",
				"formulaCol": "Formula",
				"matchedCol": "Match",
				"noMatches": "No matches found",
				"excelRead": "Excel read",
				"excelPreview": "Excel preview",
				"tableSummary": "{sheet} · {rows} rows × {cols} columns · {formulas} formulas",
				"rawResult": "Text result",
				"menuSummary": "{count} actions",
				"insightSummary": "{alerts} critical · {warns} warnings · {infos} info",
				"profile": "Structure profile",
				"profileEmpty": "No sheet structure to show",
				"profileSummary": "{sheet} · {rows} rows × {cols} columns · {formulas} formulas",
				"moreSheets": "{count} more sheets",
				"profileSheetMeta": "{rows} rows × {cols} columns · header row {row} · {formulas} formulas",
				"profileSheetMetaNoHeader": "{rows} rows × {cols} columns · no header row detected · {formulas} formulas",
				"profileNoColumns": "No columns to show",
				"profileCol": "Col",
				"profileHeader": "Header",
				"profileType": "Type",
				"profileNonEmpty": "Non-empty",
				"profileMissing": "Missing",
				"profileUnique": "Unique",
				"profileSample": "Range / sample",
				"profileMoreColumns": "{count} more columns not shown",
				"dtype_string": "Text",
				"dtype_number": "Number",
				"dtype_date": "Date",
				"dtype_boolean": "Boolean",
				"dtype_mixed": "Mixed",
				"dtype_empty": "Empty",
				"dtype_unknown": "Unknown",
				"semanticProfile": "Semantic profile",
				"semanticSummary": "{sheet} · grain {grain} · {measures} measures",
				"semanticEmpty": "No semantic profile to show",
				"grainLabel": "Grain",
				"derivedMetrics": "Derived metrics",
				"joinKeys": "Join keys",
				"noJoinKeys": "No cross-sheet join keys",
				"roleTime": "Time",
				"roleDimension": "Dimension",
				"roleMeasure": "Measure",
				"roleId": "ID",
				"roleUnknown": "Unknown",
				"formulaErrorsSummary": "{errors} errors · {anomalies} anomalies",
				"formulaAnomaliesSummary": "{count} anomalies",
				"noFormulaAnomalies": "No formula anomalies",
				"formulaCountBadge": "{count} formulas",
				"cyclesFound": "{count} circular references",
				"expectedActual": "Expected → actual",
				"moreAnomalies": "{count} more anomalies not shown",
				"dependencyTrace": "Dependency trace",
				"traceSummary": "{cell} · up {up} · down {down}",
				"traceDepth": "depth {depth}",
				"traceDepthTruncated": "Depth limit reached",
				"traceTruncated": "Showing first {count} of {total} nodes",
				"precedents": "Precedents",
				"dependents": "Dependents",
				"noPrecedents": "No precedents",
				"noDependents": "No dependents",
				"originCell": "Origin cell",
				"workbookDiff": "Workbook diff",
				"diffSame": "No differences",
				"diffSummary": "+{added} added · -{removed} removed · ~{changed} changed",
				"nDiffs": "{count} differences",
				"kindAdded": "Added",
				"kindRemoved": "Removed",
				"kindChanged": "Changed",
				"diffKind": "Change",
				"moreDiffs": "Showing first {count} of {total}",
				"workbookDiffEmpty": "Cell content is identical in both workbooks"
			}
		};
		// src/resheet/simulation.ts
		function at(sheet, row, index) {
			return sheet.cells[(row - 1) * sheet.columns + index];
		}
		function buildCalculator(sheet) {
			const flagged = new Set(sheet.warnings.map((w) => w.address));
			const rows = [], excluded = [];
			let inputCols, outputCols;
			const intersect = (a, b) => a ? new Set([...a].filter((c) => b.has(c))) : b;
			for (let row = sheet.headerRow + 1; row <= sheet.rows; row++) {
				if (isSummary(transcription(at(sheet, row, 0)))) continue;
				const cells = sheet.cells.slice((row - 1) * sheet.columns, row * sheet.columns);
				if (!cells.some((c) => typeof c.value === "number")) continue;
				const operands = /* @__PURE__ */ new Set(), results = /* @__PURE__ */ new Set();
				let unsafe = cells.some((c) => c.status === "pending" || c.status === "conflict" || flagged.has(c.address) && c.status !== "user_confirmed");
				if (!unsafe) cells.forEach((cell, index) => {
					if (!cell.formula) return;
					const refs = /* @__PURE__ */ new Set();
					evaluate(cell.formula, (address) => {
						const p = position(address);
						if (p.row !== row) unsafe = true;
						refs.add(p.col - 1);
						return at(sheet, p.row, p.col - 1).value;
					});
					if (!refs.size) return;
					results.add(index);
					for (const c of refs) {
						const input = cells[c];
						if (input && !input.formula && !input.inferredFormula && !input.coveredBy && typeof input.value === "number" && !/^(编号|序号|编码|产品编号|工号|学号|id|sku|日期|date|手机号|电话)$/i.test(headerText(sheet, c).trim())) operands.add(c);
					}
				});
				if (unsafe || !operands.size) {
					excluded.push(row);
					continue;
				}
				rows.push(row);
				inputCols = intersect(inputCols, operands);
				outputCols = intersect(outputCols, results);
			}
			function describe(cols) {
				return [...cols ?? []].sort((a, b) => a - b).flatMap((index) => {
					const column = numberToColumn(index + 1);
					const percentage = at(sheet, rows[0], index).dataType === "percentage";
					if (rows.some((r) => at(sheet, r, index).dataType === "percentage" !== percentage)) return [];
					return [{
						index,
						column,
						label: headerText(sheet, index) || column,
						field: sheet.fields[index],
						percentage
					}];
				});
			}
			return {
				rows,
				excluded,
				inputs: describe(inputCols),
				outputs: describe(outputCols)
			};
		}
		function adjustedText(cell, value) {
			if (!Number.isFinite(value)) throw new Error("调整结果超过支持的数值范围");
			const source = (cell.edited ?? cell.rawText).trim().normalize("NFKC").replace(/\)$/, "");
			const suffix = source.match(/(万亿?元?|亿元?|元|%)$/)?.[1] ?? "";
			const prefix = source.match(/[¥$€£]/)?.[0] ?? "";
			const scale = suffix === "%" ? .01 : suffix.startsWith("万亿") ? 1e12 : suffix.startsWith("万") ? 1e4 : suffix.startsWith("亿") ? 1e8 : 1;
			const magnitude = Number((Math.abs(value) / scale).toPrecision(15));
			const digits = String(magnitude);
			if (digits.includes("e") || !Number.isFinite(magnitude)) throw new Error("调整结果超过支持的数值范围");
			const decimals = Math.max(cell.decimals, digits.split(".")[1]?.length ?? 0);
			const text = (value < 0 ? "-" : "") + prefix + magnitude.toFixed(Math.min(100, decimals)) + suffix;
			const parsed = normalize(text).value;
			if (typeof parsed !== "number" || Math.abs(parsed - value) > Math.abs(value) * 1e-14) throw new Error("调整结果超过支持的数值精度");
			return text;
		}
		function measure(sheet, next, plan, rows, single) {
			return plan.outputs.map((output) => {
				const { column, index, label, field, percentage } = output;
				const weight = field === "margin" ? "sales" : field === "completion" ? "target" : field === "growth" ? "prior" : void 0;
				const denominator = weight ? sheet.fields.indexOf(weight) : -1;
				const weighted = denominator >= 0 && rows.every((r) => {
					const c = at(sheet, r, index);
					const divisor = numberToColumn(denominator + 1) + r;
					return c.formula === c.inferredFormula && typeof at(sheet, r, denominator).value === "number" && (c.formula?.endsWith("/" + divisor) || c.formula?.includes("/(" + divisor + "*"));
				});
				const method = single ? "value" : weighted ? "weighted" : percentage || weight || field === "discounted" ? "average" : "sum";
				function total(source) {
					let sum = 0, weights = 0;
					for (const row of rows) {
						const w = method === "weighted" ? Number(at(source, row, denominator).value) : 1;
						sum += Number(at(source, row, index).value) * w;
						weights += w;
					}
					const result = method === "sum" ? sum : sum / weights;
					if (!Number.isFinite(result)) throw new Error(label + " 无法汇总，请检查分母或选择单行试算");
					return result;
				}
				const before = total(sheet), after = total(next);
				const delta = after - before;
				if (!Number.isFinite(delta)) throw new Error("变化量超出支持的数值范围");
				return {
					column,
					label,
					percentage,
					method,
					before,
					after,
					delta
				};
			});
		}
		/** Always calculate from the supplied revision. The workbench only sends
		* the parameters to the host, which rediscovers and validates all inputs. */
		function simulate(sheet, scenario, plan = buildCalculator(sheet)) {
			if (!scenario || !Array.isArray(scenario.adjustments) || scenario.adjustments.length > plan.inputs.length || !plan.inputs.length || !plan.outputs.length) throw new Error("没有匹配的可调输入，请先核对表格公式");
			const { row, adjustments } = scenario;
			if (row !== void 0 && !plan.rows.includes(row)) throw new Error("仅支持已核对的公式明细行");
			const rows = row === void 0 ? plan.rows : [row];
			const seen = /* @__PURE__ */ new Set();
			const changes = [];
			for (const adjustment of adjustments) {
				const { column, value, factor } = adjustment;
				const input = plan.inputs.find((v) => v.column === column?.toUpperCase());
				if (!input || seen.has(input.column)) throw new Error("请为每个原始输入列指定一次调整");
				seen.add(input.column);
				if (value === void 0 === (factor === void 0) || !Number.isFinite(value ?? factor) || factor !== void 0 && factor < 0) throw new Error("请输入一个数值或非负调整倍数");
				for (const r of rows) {
					const cell = at(sheet, r, input.index);
					const adjusted = value ?? Number(cell.value) * factor;
					if (adjusted === cell.value) continue;
					const text = adjustedText(cell, adjusted);
					if (normalize(text).value !== cell.value) changes.push({
						address: cell.address,
						value: text
					});
				}
			}
			const next = changes.length ? changeSheet(sheet, changes) : sheet;
			return {
				next,
				changedInputs: changes.length,
				metrics: measure(sheet, next, plan, rows, row !== void 0)
			};
		}
		// src/client/calculator.tsx
		const label$1 = (zh, en) => t("rsLanguage") === "en" ? en : zh;
		const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 4 });
		const percent = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
		function show(metric, value, delta = false) {
			const n = metric.percentage ? value * 100 : value;
			const formatted = (metric.percentage ? percent : number).format(Math.abs(n));
			return (formatted === "0" ? "" : n < 0 ? "−" : delta ? "+" : "") + formatted + (metric.percentage ? delta ? label$1(" 个百分点", " pp") : "%" : "");
		}
		const initialTrial = {
			values: {},
			saved: []
		};
		function CalculatorView({ sheet, trial, update, busy, apply }) {
			const plan = (0, react.useMemo)(() => buildCalculator(sheet), [sheet]);
			const { row, values, saved } = trial;
			const single = row !== void 0;
			const controls = plan.inputs.map((input) => {
				const pct = single && input.percentage;
				const base = single ? Number((Number(at(sheet, row, input.index).value) * (pct ? 100 : 1)).toPrecision(15)) : 0;
				const value = values[input.column] ?? String(base);
				return {
					...input,
					base,
					value,
					suffix: single && !pct ? "" : "%"
				};
			});
			const change = (column, value) => update({
				...trial,
				values: {
					...values,
					[column]: value
				}
			});
			if (!plan.inputs.length || !plan.outputs.length) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "rs-review",
				children: label$1("尚未找到可联动的输入和结果。请先在表格里确认明细行公式，或检查识别疑点。", "Confirm detail formulas and review flagged cells to enable the calculator.")
			});
			const scenario = {
				row,
				adjustments: []
			};
			const titles = [];
			let error = "";
			let preview;
			try {
				for (const c of controls) {
					const value = Number(c.value);
					if (!c.value.trim() || !Number.isFinite(value)) throw new Error(c.label + label$1(" 需要数值", " needs a number"));
					if (value === c.base) continue;
					scenario.adjustments.push(single ? {
						column: c.column,
						value: c.percentage ? value / 100 : value
					} : {
						column: c.column,
						factor: (100 + value) / 100
					});
					titles.push(c.label + " " + (!single && value > 0 ? "+" : "") + value + c.suffix);
				}
				preview = simulate(sheet, scenario, plan);
			} catch (e) {
				error = e instanceof Error ? e.message : String(e);
			}
			const summary = titles.join(" · ");
			const amounts = preview?.metrics ?? [];
			const focus = Math.max(0, plan.outputs.findIndex((c) => c.field === "profit"));
			const highlighted = amounts[focus];
			const selected = saved.findIndex((s) => s.summary === summary);
			const comparison = highlighted && selected < 0 ? [...saved, {
				values,
				metrics: amounts,
				summary
			}] : saved;
			const deltas = comparison.map((item) => item.metrics[focus].delta);
			const scale = Math.max(1e-10, ...deltas.map(Math.abs));
			const axis = deltas.every((d) => d >= 0) ? 0 : deltas.every((d) => d <= 0) ? 100 : 50;
			const method = {
				value: "",
				sum: label$1("合计", "Sum"),
				average: label$1("平均", "Mean"),
				weighted: label$1("加权", "Weighted")
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: "rs-sim",
				"aria-label": label$1("动态计算器", "Calculator"),
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "rs-line rs-scope",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [
							label$1("试算范围", "Scope"),
							" ",
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
								"aria-label": label$1("试算范围", "Scope"),
								disabled: busy,
								value: row ?? "",
								onChange: (e) => update({
									...initialTrial,
									row: Number(e.target.value) || void 0
								}),
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("option", {
									value: "",
									children: [
										label$1("全部可用明细", "All eligible rows"),
										" (",
										plan.rows.length,
										")"
									]
								}), plan.rows.map((r) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("option", {
									value: r,
									children: [
										label$1("第 ", "Row "),
										r,
										label$1(" 行", ""),
										" · ",
										String(at(sheet, r, 0).value ?? "").slice(0, 48)
									]
								}, r))]
							})
						] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: label$1("仅预览，应用后才会修改表格", "Preview only until applied") })]
					}),
					plan.excluded.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "rs-excluded",
						title: plan.excluded.join(", "),
						children: [
							label$1("已跳过缺少可用公式或待核对的行", "Excluded rows with missing formulas or unresolved issues"),
							plan.excluded.slice(0, 12).join(", "),
							plan.excluded.length > 12 ? " … (" + plan.excluded.length + ")" : ""
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "rs-sim-body",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "rs-controls",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "rs-line",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("b", { children: single ? label$1("设置数值", "Set values") : label$1("调整幅度", "Relative change") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: busy || !Object.keys(values).length,
										onClick: () => update({
											...trial,
											values: {}
										}),
										children: label$1("重置试算", "Reset inputs")
									})]
								}),
								controls.map((c) => {
									const extent = single ? Math.max(Math.abs(c.base) * 2, 10) : 100;
									const min = single ? c.base < 0 ? -extent : 0 : -100;
									const step = !single || c.field === "qty" && Number.isInteger(c.base) ? 1 : .01;
									const name = c.label + " " + c.column + (row ?? "");
									return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "rs-control",
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
												title: name,
												children: [
													c.label,
													" ",
													/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("small", { children: [c.column, row] })
												]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												type: "range",
												min,
												max: extent,
												step,
												value: Number(c.value) || 0,
												disabled: busy,
												"aria-label": name + label$1(" 滑块", " slider"),
												"aria-valuetext": c.value + c.suffix,
												onChange: (e) => change(c.column, e.target.value)
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												type: "number",
												step: "any",
												"aria-label": name,
												disabled: busy,
												value: c.value,
												onFocus: (e) => e.currentTarget.select(),
												onChange: (e) => change(c.column, e.target.value)
											}), c.suffix] })
										]
									}, c.column);
								}),
								!single && controls.some((c) => c.field === "qty") && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: label$1("按比例调整，销量保留小数。", "Scaled quantities may be fractional.") })
							]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "rs-outcome",
							"aria-live": "polite",
							children: [error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								role: "alert",
								children: error
							}), highlighted && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "rs-result",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("b", { children: highlighted.label }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: show(highlighted, highlighted.after) }),
									preview?.changedInputs ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: show(highlighted, highlighted.delta, true) }) : null
								]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "rs-ledger",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("table", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: label$1("指标", "Metric") }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: label$1("当前", "Current") }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: label$1("试算", "Preview") }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: label$1("变化", "Change") })
								] }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tbody", { children: amounts.map((m) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("td", { children: [
										m.label,
										" ",
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: method[m.method] })
									] }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: show(m, m.before) }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("b", { children: show(m, m.after) }) }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: show(m, m.delta, true) })
								] }, m.column)) })] })
							})] })]
						})]
					}),
					saved.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "rs-compare",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("b", { children: [
								plan.outputs[focus].label,
								" · ",
								label$1("与当前表格相比", "Change vs. sheet")
							] }),
							comparison.map(({ metrics, values: savedValues, summary: name }, i) => {
								const m = metrics[focus];
								const active = i === saved.length;
								const width = (axis === 50 ? 50 : 100) * Math.abs(m.delta) / scale;
								return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "rs-case",
									children: [
										active ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: label$1("本次试算", "Preview") }) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
											type: "button",
											"aria-pressed": selected === i,
											disabled: busy,
											title: name,
											onClick: () => update({
												...trial,
												values: savedValues
											}),
											children: [
												label$1("方案 ", "Plan "),
												i + 1,
												" · ",
												name
											]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											"aria-hidden": "true",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { style: { left: axis + "%" } }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("i", {
												style: {
													left: (m.delta < 0 ? axis - width : axis) + "%",
													width: width + "%"
												},
												"data-loss": m.delta < 0
											})]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
											show(m, m.after),
											" (",
											show(m, m.delta, true),
											")"
										] })
									]
								}, i);
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: label$1("点击方案可恢复参数。切换范围、修改表格或关闭卡片会清空对比。", "Select a plan to restore it. Changing scope, editing or closing clears comparisons.") })
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "rs-line rs-sim-actions",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: busy || !preview?.changedInputs || saved.length >= 3 || selected >= 0,
								onClick: () => update({
									...trial,
									saved: [...saved, {
										values,
										metrics: amounts,
										summary
									}]
								}),
								children: [
									label$1("加入对比", "Compare"),
									" (",
									saved.length,
									"/3)"
								]
							}),
							saved.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: busy,
								onClick: () => update({
									...trial,
									saved: []
								}),
								children: label$1("清空对比", "Clear")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "rs-save",
								disabled: busy || !preview?.changedInputs,
								onClick: () => apply(scenario),
								children: [label$1("应用到表格", "Apply to sheet"), preview?.changedInputs ? " (" + preview.changedInputs + label$1(" 格)", " cells)") : ""]
							})
						]
					})
				]
			});
		}
		// src/client/resheet-display.ts
		function display(c) {
			if (!c.formula) return c.edited ?? transcription(c);
			if (typeof c.value !== "number") return String(c.value ?? "");
			const pct = c.dataType === "percentage";
			return (c.value * (pct ? 100 : 1)).toLocaleString("en-US", {
				minimumFractionDigits: c.decimals,
				maximumFractionDigits: Math.max(c.decimals, 2),
				useGrouping: /[,，]/.test(transcription(c))
			}) + (pct ? "%" : "");
		}
		function visibleChanges(before, after) {
			return after.cells.flatMap((cell, i) => {
				const prior = before.cells[i];
				if (!prior || cell.coveredBy || prior.value === cell.value && prior.edited === cell.edited && prior.formula === cell.formula) return [];
				const from = display(prior), to = display(cell);
				return from === to ? [] : [{
					id: cell.address,
					before: from,
					after: to
				}];
			});
		}
		function cardCounts(sheet) {
			return {
				recoveryId: sheet.id,
				formulas: sheet.cells.filter((c) => c.formula).length,
				conflicts: sheet.cells.filter((c) => c.status === "conflict").length
			};
		}
		// src/client/resheet.tsx
		const label = (zh, en) => t("rsLanguage") === "en" ? en : zh;
		const marks = {
			image: "M3 4h18v16H3z M3 16l6-6 5 5 3-3 4 4 M16 8h.1",
			both: "M3 4h18v16H3z M12 4v16 M15 9h3 M15 13h3 M6 14l2-3 1 2",
			grid: "M3 4h18v16H3z M3 9h18 M3 14h18 M9 4v16 M15 4v16",
			calculator: "M5 2h14v20H5z M8 6h8 M8 10h1 M12 10h1 M16 10h.1 M8 14h1 M12 14h1 M16 14v4 M8 18h1 M12 18h1",
			expand: "M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6",
			collapse: "M3 9h6V3 M15 3v6h6 M21 15h-6v6 M9 21v-6H3",
			export: "M12 3v12 M7 10l5 5 5-5 M4 15v5h16v-5",
			saved: "M3 12l6 6L21 6",
			undo: "M8 5l-5 5 5 5 M3 10h11a6 6 0 0 1 6 6v2",
			redo: "M16 5l5 5-5 5 M21 10H10a6 6 0 0 0-6 6v2"
		};
		function Mark({ name }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				width: "15",
				height: "15",
				viewBox: "0 0 24 24",
				"aria-hidden": "true",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.8",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: marks[name] })
			});
		}
		function updated(c) {
			if (c.edited !== void 0 && c.edited !== c.rawText) return true;
			return !!c.formula && typeof c.value === "number" && !matches({
				...c,
				...normalize(c.rawText)
			}, c.value);
		}
		const status = (c) => ({
			recognized: c.correction ? label("已校对", "Checked") : label("原始数据", "Recognized"),
			pending: label("待确认", "Review"),
			conflict: label("计算冲突", "Mismatch"),
			verified: label("公式已验证", "Verified"),
			user_confirmed: label("用户已确认", "Confirmed")
		})[c.status];
		function RecoveringView() {
			const [seconds, tick] = (0, react.useState)(0);
			(0, react.useEffect)(() => {
				const start = Date.now();
				const timer = setInterval(() => tick(Math.floor((Date.now() - start) / 1e3)), 1e3);
				return () => clearInterval(timer);
			}, []);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dshe rs-progress",
				role: "status",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: "ReSheet" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: seconds < 12 ? label("正在识别表格…", "Reading the table…") : label("仍在等待识别结果，无需重复发送", "Still waiting for recognition. No need to resend.") }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("time", {
						"aria-hidden": "true",
						children: [seconds, "s"]
					})
				]
			});
		}
		function ReSheetView({ id, run, openFile, onCounts }) {
			const [data, setData] = (0, react.useState)();
			const [mode, setMode] = (0, react.useState)("both");
			const [trial, setTrial] = (0, react.useState)(initialTrial);
			const [selected, setSelected] = (0, react.useState)("");
			const [preferred, setPreferred] = (0, react.useState)(0);
			const [pictures, setPictures] = (0, react.useState)({});
			const [jump, setJump] = (0, react.useState)(0);
			const [editing, edit] = (0, react.useState)(null);
			const [error, setError] = (0, react.useState)("");
			const [busy, setBusy] = (0, react.useState)(false);
			const [changed, setChanged] = (0, react.useState)(/* @__PURE__ */ new Set());
			const [expanded, expand] = (0, react.useState)(false);
			const [changes, setChanges] = (0, react.useState)([]);
			const [path, setPath] = (0, react.useState)("");
			const [reset, setReset] = (0, react.useState)(false);
			const [notice, setNotice] = (0, react.useState)("");
			const panel = (0, react.useRef)(null);
			const dialog = (0, react.useRef)(null);
			(0, react.useEffect)(() => {
				if (expanded) dialog.current?.showModal();
			}, [expanded]);
			const sheet = data?.sheet;
			const pages = sheet?.source.pages;
			const row = selected ? position(selected).row : 1;
			const pageIndex = pages?.[preferred]?.rowMap.includes(row) ? preferred : Math.max(0, pages?.findIndex((p) => p.rowMap.includes(row)) ?? 0);
			const page = pages?.[pageIndex];
			const picture = pageIndex ? pictures[pageIndex] : data?.image;
			function select(address) {
				setPreferred(pageIndex);
				setSelected(address);
			}
			const runner = (0, react.useRef)(run);
			runner.current = run;
			(0, react.useEffect)(() => {
				if (!pageIndex || picture !== void 0 || mode === "grid" || mode === "calculator") return;
				let cancelled = false;
				const save = (value) => {
					if (!cancelled) setPictures((prev) => ({
						...prev,
						[pageIndex]: value
					}));
				};
				runner.current({
					id,
					action: "image",
					page: pageIndex + 1
				}).then((result) => {
					save(result.kind === "success" && result.text ? JSON.parse(result.text).image ?? null : null);
				}).catch(() => save(null));
				return () => {
					cancelled = true;
				};
			}, [
				id,
				pageIndex,
				picture,
				mode
			]);
			function correct(...corrections) {
				return send("correct", void 0, void 0, corrections);
			}
			async function send(action, change, scenario, corrections) {
				if (busy) return;
				setBusy(true);
				setError("");
				setReset(false);
				try {
					const preview = change && data ? changeSheet(data.sheet, [change]) : void 0;
					if (preview && data) setData({
						...data,
						sheet: preview
					});
					const result = await run({
						id,
						revision: data?.revision,
						action,
						change,
						scenario,
						corrections
					});
					if (result.kind !== "success" || !result.text) throw new Error(result.text || label("操作失败", "Request failed"));
					const next = JSON.parse(result.text);
					if (preview) next.sheet = preview;
					if (next.path) {
						setPath(next.path);
						return;
					}
					setTrial(initialTrial);
					setNotice("");
					if (corrections && sheet) {
						const added = next.sheet.cells.filter((c, i) => c.formula && !sheet.cells[i].formula).length;
						const removed = next.sheet.cells.filter((c, i) => !c.formula && sheet.cells[i].formula).length;
						setNotice(label(`已校对 ${corrections.length} 格 · 新增 ${added} 个公式 · 停用 ${removed} 个公式`, `Checked ${corrections.length} cells · ${added} formulas added · ${removed} removed`));
					}
					if (action === "scenario") setMode("grid");
					if (action === "open") {
						if (!next.image && !next.sheet.source.pages) setMode("grid");
						setPictures({});
						select((next.sheet.cells.find((c) => c.status === "conflict") ?? next.sheet.cells.find((c) => c.ocr && c.status !== "user_confirmed" && next.sheet.warnings.some((w) => w.address === c.address)) ?? next.sheet.cells.find((c) => c.status === "user_confirmed") ?? next.sheet.cells.find((c) => c.formula || c.inferredFormula))?.address ?? "A1");
						setChanges([]);
					} else {
						const delta = sheet ? visibleChanges(sheet, next.sheet) : [];
						setChanged(new Set(delta.map((c) => c.id)));
						setChanges(delta);
					}
					setData({
						...next,
						image: action === "open" ? next.image : data?.image
					});
					onCounts(cardCounts(next.sheet));
					setPath("");
				} catch (err) {
					setData(data);
					setError(err instanceof Error ? err.message : String(err));
				} finally {
					setBusy(false);
				}
			}
			(0, react.useEffect)(() => {
				send("open");
			}, [id]);
			(0, react.useEffect)(() => {
				if (!changed.size) return;
				const timer = setTimeout(() => setChanged(/* @__PURE__ */ new Set()), 1600);
				return () => clearTimeout(timer);
			}, [changed]);
			(0, react.useEffect)(() => {
				for (const node of panel.current?.querySelectorAll("[aria-current=\"true\"]") ?? []) {
					const pane = node.closest(".rs-pane");
					if (!pane) continue;
					const target = node.getBoundingClientRect(), view = pane.getBoundingClientRect();
					if (target.top < view.top + 24 || target.bottom > view.bottom) pane.scrollTop += target.top - view.top - view.height / 2 + target.height / 2;
					if (target.left < view.left + 32 || target.right > view.right) pane.scrollLeft += target.left - view.left - view.width / 2 + target.width / 2;
				}
			}, [
				selected,
				mode,
				sheet,
				expanded,
				jump,
				pageIndex,
				picture
			]);
			const retry = error && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "rs-line",
				role: "alert",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: error }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: busy,
					onClick: () => void send("open"),
					children: label("重新载入", "Reload")
				})]
			});
			if (!sheet || !data) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "rs",
				children: retry || label("正在载入截图…", "Loading image…")
			});
			const cells = new Map(sheet.cells.map((c) => [c.address, c]));
			const current = cells.get(selected) ?? sheet.cells[0];
			const suggestions = sheet.cells.filter((c) => !c.coveredBy && !c.correction && c.status !== "user_confirmed" && c.ocr?.review !== void 0 && c.ocr.review !== c.rawText);
			const issues = /* @__PURE__ */ new Set([...sheet.warnings.filter((w) => cells.get(w.address)?.status !== "user_confirmed").map((w) => w.address), ...sheet.cells.filter((c) => ["conflict", "pending"].includes(c.status)).map((c) => c.address)]);
			const merged = new Map(sheet.mergedRanges.map((range) => {
				const [start, end] = range.split(":");
				const a = position(start), b = position(end);
				return [start, {
					colSpan: b.col - a.col + 1,
					rowSpan: b.row - a.row + 1
				}];
			}));
			const inputs = /* @__PURE__ */ new Set();
			const expression = current.formula ?? (current.status !== "user_confirmed" ? current.inferredFormula : void 0);
			if (expression) try {
				evaluate(expression, (address) => {
					inputs.add(address);
					return cells.get(address)?.value ?? null;
				});
			} catch {}
			const field = (address) => {
				const { col } = position(address);
				return headerText(sheet, col - 1);
			};
			const initial = current.formula ?? current.edited ?? current.rawText;
			function submit(value) {
				edit(null);
				if (value !== initial) send("edit", {
					address: current.address,
					value
				});
			}
			function input(inline) {
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
					"aria-label": current.address,
					defaultValue: initial,
					disabled: busy,
					autoFocus: inline,
					onFocus: (event) => event.target.select(),
					onKeyDown: (event) => {
						event.stopPropagation();
						if (event.nativeEvent.isComposing) return;
						if (event.key === "Enter") {
							event.preventDefault();
							submit(event.currentTarget.value);
						}
						if (event.key === "Escape") {
							event.currentTarget.value = initial;
							edit(null);
							event.currentTarget.blur();
						}
					},
					onBlur: (event) => {
						if (inline) submit(event.currentTarget.value);
					}
				}, current.address + ":" + data.revision);
			}
			function renderCell(c, surface, box = c.bbox) {
				const { x, y, width, height } = box;
				const source = page ?? sheet.source;
				const isImage = surface === "image";
				const active = current.address === c.address;
				const needsReview = issues.has(c.address);
				const text = display(c);
				const style = isImage ? {
					left: x * 100 / source.width + "%",
					top: y * 100 / source.height + "%",
					width: width * 100 / source.width + "%",
					height: height * 100 / source.height + "%"
				} : void 0;
				const show = !isImage || updated(c);
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style,
					className: isImage ? "rs-box" : "rs-value",
					"data-input": inputs.has(c.address) || void 0,
					"data-changed": changed.has(c.address) || void 0,
					"data-status": c.status,
					"data-covered": isImage && show || void 0,
					"aria-current": active,
					"data-address": c.address,
					children: active && editing === surface ? input(true) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						"aria-label": `${c.address} ${text} ${status(c)}`,
						title: `${c.address}  ${c.rawText === text ? text : (c.rawText || "–") + " → " + (text || "–")}  ${c.formula ?? c.inferredFormula ?? ""}  ${status(c)}`,
						style: isImage && show ? { fontSize: `clamp(10px, min(39cqh, ${Math.min(40, 120 / Math.max(1, text.length))}cqw), 28px)` } : void 0,
						disabled: busy,
						onClick: () => {
							select(c.address);
							edit(null);
						},
						onDoubleClick: () => {
							select(c.address);
							edit(surface);
						},
						onKeyDown: (e) => {
							if (e.key === "Enter") {
								select(c.address);
								edit(surface);
								e.preventDefault();
							}
						},
						children: [show && text, !isImage && (needsReview || c.formula) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("sup", { children: needsReview ? "!" : "ƒ" })]
					})
				}, c.address);
			}
			const savedTime = data.savedAt && new Date(data.savedAt);
			const ocr = sheet.recognition;
			const content = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "rs",
				ref: panel,
				"aria-busy": busy,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "rs-line rs-toolbar",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "rs-tabs",
							children: [
								"image",
								"both",
								"grid",
								"calculator"
							].map((key, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-pressed": mode === key,
								disabled: !data.image && !page && (key === "image" || key === "both"),
								onClick: () => setMode(key),
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Mark, { name: key }), [
									label("原图", "Image"),
									label("对照", "Compare"),
									label("表格", "Sheet"),
									label("试算", "Calculator")
								][i]]
							}, key))
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "rs-actions",
							children: [typeof HTMLDialogElement !== "undefined" && typeof HTMLDialogElement.prototype.showModal === "function" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: busy,
								onClick: () => expand(!expanded),
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Mark, { name: expanded ? "collapse" : "expand" }), expanded ? label("收起", "Collapse") : label("放大", "Expand")]
							}), mode !== "calculator" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "rs-save",
								disabled: busy,
								onClick: () => void send("export"),
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Mark, { name: "export" }), label("导出 Excel", "Export Excel")]
							})]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "rs-line rs-tools",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "rs-storage",
								role: "status",
								"data-local": !!savedTime,
								title: savedTime ? savedTime.toLocaleString() : label("重启前请导出 Excel", "Export before restarting"),
								children: busy ? label("正在同步…", "Syncing…") : savedTime ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Mark, { name: "saved" }),
									label("已保存到本机", "Saved locally"),
									" ",
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("time", { children: savedTime.toLocaleTimeString([], {
										hour: "2-digit",
										minute: "2-digit",
										hour12: false
									}) })
								] }) : label("临时草稿，重启前请导出", "Temporary draft · Export before restart")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "rs-count",
								children: [
									sheet.cells.filter((c) => c.formula).length,
									" ",
									label("个公式", "formulas")
								]
							}),
							ocr && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
								ocr.mode === "local" ? label("本地 OCR", "Local OCR") : label("混合识别 · 已复核 ", "Hybrid · Reviewed ") + ocr.reviewed + label(" 格", " cells"),
								!!ocr.enhancedPages && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
									" · ",
									label("本地增强 ", "Enhanced "),
									ocr.enhancedPages,
									label(" 张", " images")
								] }),
								!!ocr.deferred && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("b", {
									"data-status": "pending",
									children: [
										" · ",
										ocr.deferred,
										" ",
										label("格待人工核对", "need manual review")
									]
								}),
								ocr.failed > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("b", {
									"data-status": "pending",
									children: [
										" · ",
										ocr.failed,
										" ",
										label("格复核未完成", "unreviewed cells")
									]
								})
							] }),
							issues.size > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
								value: "",
								"aria-label": label("定位疑点", "Review issues"),
								onChange: (e) => {
									select(e.target.value);
									if (mode === "calculator") setMode("grid");
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("option", {
									value: "",
									disabled: true,
									children: [
										label("核对", "Review"),
										" (",
										issues.size,
										")"
									]
								}), [...issues].map((id) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("option", {
									value: id,
									children: [
										id,
										" ",
										cells.get(id)?.ocr?.reason ?? (cells.has(id) && status(cells.get(id)))
									]
								}, id))]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: busy || !data.canUndo,
								onClick: () => void send("undo"),
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Mark, { name: "undo" }), label("撤销", "Undo")]
							}),
							data.canRedo && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: busy,
								onClick: () => void send("redo"),
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Mark, { name: "redo" }), label("重做", "Redo")]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: busy || !data.revision,
								onClick: () => reset ? void send("reset") : setReset(true),
								children: reset ? label("确认还原全部？", "Reset all?") : label("还原", "Reset")
							}),
							reset && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setReset(false),
								children: label("取消", "Cancel")
							})
						]
					}),
					retry,
					notice && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", {
						role: "status",
						children: notice
					}),
					suggestions.length > 1 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
						className: "rs-review",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("summary", { children: [
							label("批量核对视觉建议", "Check vision suggestions"),
							" · ",
							suggestions.length
						] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
							onSubmit: (e) => {
								e.preventDefault();
								const selected = new FormData(e.currentTarget).getAll("address");
								if (selected.length) correct(...selected.map((address) => ({
									address: String(address),
									action: "review"
								})));
							},
							children: [suggestions.map((c) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "rs-line",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										select(c.address);
										if (mode === "calculator") setMode("grid");
									},
									children: c.address
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										type: "checkbox",
										name: "address",
										value: c.address,
										disabled: busy
									}),
									c.rawText || "–",
									" → ",
									c.ocr?.review || label("空白", "Blank")
								] })]
							}, c.address)), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: busy,
								children: label("采用勾选的读数", "Apply selected readings")
							})]
						})]
					}, data.revision),
					mode === "calculator" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CalculatorView, {
						sheet,
						trial,
						update: setTrial,
						busy,
						apply: (scenario) => void send("scenario", void 0, scenario)
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
						pages && page && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "rs-line",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "rs-tabs",
								role: "group",
								"aria-label": label("切换原图", "Source images"),
								children: pages.map((p, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: busy,
									"aria-pressed": pageIndex === i,
									onClick: () => {
										edit(null);
										setPreferred(i);
										if (!p.rowMap.includes(row)) setSelected("A" + p.rowMap[p.headerRows + p.overlapRows]);
										setJump((n) => n + 1);
									},
									children: [label("图", "Image "), i + 1]
								}, i))
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("small", { children: [
								label("图内", "Source"),
								" ",
								current.address.replace(/\d+$/, String(page.rowMap.indexOf(row) + 1)),
								" → ",
								current.address,
								" · ",
								label("重叠", "Overlap"),
								" ",
								page.overlapRows,
								" ",
								label("行", "rows")
							] })]
						}),
						(!pageIndex ? !data.image : picture === null) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "rs-line rs-unavailable",
							role: "status",
							children: [label("原图暂不可用，仍可编辑和导出表格。", "Image unavailable. You can still edit and export."), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: busy,
								onClick: () => pageIndex ? setPictures({}) : void send("open"),
								children: label("重试", "Retry")
							})]
						}),
						path && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "rs-line",
							role: "status",
							children: openFile ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									expand(false);
									openFile(path);
								},
								children: path
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
								style: { userSelect: "text" },
								children: path
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "rs-bar",
							children: [sheet.rows < 48 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: current.address }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								className: "rs-address",
								defaultValue: current.address,
								"aria-label": label("跳转到单元格", "Go to cell"),
								title: label("输入地址并回车定位，例如 A50", "Enter an address such as A50"),
								maxLength: 8,
								disabled: busy,
								onFocus: (e) => e.currentTarget.select(),
								onBlur: (e) => {
									e.currentTarget.value = current.address;
									e.currentTarget.setCustomValidity("");
								},
								onInput: (e) => e.currentTarget.setCustomValidity(""),
								onKeyDown: (e) => {
									e.stopPropagation();
									if (e.nativeEvent.isComposing) return;
									const box = e.currentTarget;
									if (e.key === "Escape") box.blur();
									if (e.key !== "Enter") return;
									e.preventDefault();
									const cell = cells.get(box.value.trim().toUpperCase());
									if (!cell) {
										box.setCustomValidity(label("地址不在当前表格内", "Address outside this sheet"));
										box.reportValidity();
										return;
									}
									box.blur();
									select(cell.coveredBy ?? cell.address);
									setJump((n) => n + 1);
								}
							}, current.address), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
								onSubmit: (e) => {
									e.preventDefault();
									submit(e.currentTarget.querySelector("input").value);
								},
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("i", { children: "ƒx" }),
									input(false),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "submit",
										disabled: busy,
										"aria-label": label("应用", "Apply"),
										children: "✓"
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "rs-links",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: inputs.size ? label("引用", "Inputs") : label("双击单元格编辑，回车提交", "Double-click a cell to edit, Enter to apply") }),
								[...inputs].slice(0, 6).map((address) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => select(address),
									children: [
										address,
										" ",
										field(address)
									]
								}, address)),
								inputs.size > 6 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: ["+", inputs.size - 6] })
							]
						}),
						changes.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "rs-links rs-delta",
							role: "status",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
									label("变化", "Changes"),
									" · ",
									changes.length
								] }),
								changes.slice(0, 8).map((c) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => select(c.id),
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("b", { children: c.id }),
										" ",
										field(c.id),
										" ",
										c.before || "–",
										" → ",
										c.after || "–"
									]
								}, c.id)),
								changes.length > 8 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: ["+", changes.length - 8] }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": label("关闭变化记录", "Dismiss changes"),
									onClick: () => setChanges([]),
									children: "×"
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "rs-panes",
							"data-mode": mode,
							children: [mode !== "grid" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "rs-pane rs-source",
								children: picture ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "rs-picture",
									style: { minWidth: Math.max(sheet.columns * 70, 320) },
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
										src: picture,
										width: (page ?? sheet.source).width,
										height: (page ?? sheet.source).height,
										alt: page ? label("原图 ", "Image ") + (pageIndex + 1) : sheet.source.path
									}, pageIndex), page ? page.rowMap.map((r, j) => sheet.cells.slice((r - 1) * sheet.columns, r * sheet.columns).map((c, k) => !c.coveredBy && renderCell(c, "image", page.repeatedBoxes[j * sheet.columns + k]))) : sheet.cells.map((c) => !c.coveredBy && renderCell(c, "image"))]
								}) : pageIndex > 0 && picture === void 0 && label("正在载入截图…", "Loading image…")
							}), mode !== "image" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "rs-pane",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("table", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {}), sheet.fields.map((_, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: numberToColumn(i + 1) }, i))] }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tbody", { children: Array.from({ length: sheet.rows }, (_, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", {
									"data-heading": i < sheet.headerRow || void 0,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: i + 1 }), sheet.cells.slice(i * sheet.columns, (i + 1) * sheet.columns).map((c) => !c.coveredBy && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
										...merged.get(c.address),
										"data-number": typeof c.value === "number" || void 0,
										children: renderCell(c, "grid")
									}, c.address))]
								}, i)) })] })
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "rs-line rs-info",
							"aria-live": "polite",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("b", {
									"data-status": current.status,
									children: status(current)
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
									current.address,
									" · ",
									label("原值", "Original"),
									" ",
									current.rawText || "–",
									current.rawText !== display(current) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [" → ", display(current) || "–"] })
								] }),
								current.correction && current.correction.text !== display(current) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
									label("校对读数", "Checked reading"),
									" ",
									current.correction.text || "–"
								] }),
								current.status !== "user_confirmed" && sheet.warnings.some((w) => w.address === current.address) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: busy,
									onClick: () => void correct({
										address: current.address,
										action: "verify"
									}),
									children: label("原图读数正确", "Confirm original reading")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
									className: "rs-review",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("summary", { children: label("校对原图读数", "Correct transcription") }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
											className: "rs-line",
											onSubmit: (e) => {
												e.preventDefault();
												correct({
													address: current.address,
													action: "correct",
													value: String(new FormData(e.currentTarget).get("reading"))
												});
											},
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												name: "reading",
												maxLength: 4096,
												disabled: busy,
												"aria-label": label("原图读数", "Image reading"),
												defaultValue: transcription(current)
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "submit",
												disabled: busy,
												children: label("确认校对", "Confirm reading")
											})]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: sheet.inferenceDisabled ? label("公式推断已关闭", "Formula inference is off") : label("按原图重新验证公式，保留手动修改和试算值。", "Recheck formulas and keep manual edits and scenario values.") })
									]
								}, current.address + ":" + data.revision)
							]
						}),
						current.ocr && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "rs-review",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("b", { children: [
								current.address,
								" · ",
								label("初次复核原因", "Initial review reason"),
								" · ",
								current.ocr.reason
							] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "rs-line",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
										label("本地 OCR", "Local OCR"),
										"　",
										current.rawText || "–"
									] }),
									current.ocr.native !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
										label("初次识别", "First pass"),
										"　",
										current.ocr.native || "–"
									] }),
									current.ocr.alternative !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
										label("再次识别", "Second pass"),
										"　",
										current.ocr.alternative || "–"
									] }),
									current.ocr.supplement !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
										label("本地补读", "Local check"),
										"　",
										current.ocr.supplement || "–"
									] }),
									current.ocr.enhanced !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
										label("增强识别", "Enhanced OCR"),
										"　",
										current.ocr.enhanced || "–"
									] }),
									current.ocr.review !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
										label("局部复核", "Vision review"),
										"　",
										current.ocr.review || "–"
									] }),
									current.ocr.enhanced !== void 0 && current.ocr.enhanced !== transcription(current) && current.ocr.enhanced !== current.ocr.review && current.status !== "user_confirmed" && issues.has(current.address) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: busy,
										onClick: () => void correct({
											address: current.address,
											action: "enhanced"
										}),
										children: label("采用增强值", "Use enhanced value")
									}),
									current.ocr.review !== void 0 && current.ocr.review !== transcription(current) && current.status !== "user_confirmed" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: busy,
										onClick: () => void correct({
											address: current.address,
											action: "review"
										}),
										children: label("采用复核值", "Use reviewed value")
									})
								]
							})]
						}),
						sheet.formulas.map((group, index) => {
							const formula = group.expressions[current.address];
							if (!formula) return null;
							let expected = null;
							try {
								expected = evaluate(formula, (id) => cells.get(id)?.value ?? null);
							} catch {}
							return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
								className: "rs-review",
								open: formula === (current.formula ?? current.inferredFormula),
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("summary", { children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: formula }),
										" ",
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: group.label }),
										" ",
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: "rs-match",
											"data-all": group.matched === group.tested,
											children: [
												group.matched,
												"/",
												group.tested,
												" ",
												label("行吻合", "matched")
											]
										})
									] }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "rs-line",
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
												label("计算值", "Result"),
												" ",
												expected === null ? "–" : display({
													...current,
													formula,
													value: expected
												})
											] }),
											formula !== current.formula && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: busy || expected === null,
												onClick: () => void send("edit", {
													address: current.address,
													action: "accept",
													candidate: index
												}),
												children: label("使用公式", "Use formula")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: busy,
												onClick: () => void send("edit", {
													address: current.address,
													action: "keep"
												}),
												children: label("保留原值", "Keep original")
											}),
											group.tested > 1 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: busy,
												onClick: () => void send("edit", {
													address: current.address,
													action: "column",
													candidate: index
												}),
												children: label("确认整列，跳过冲突及已改格", "Apply column except conflicts and edits")
											})
										]
									}),
									group.conflicts.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
										label("读数与公式不符", "Mismatches"),
										" ",
										group.conflicts.join(", ")
									] })
								]
							}, current.address + index);
						})
					] })
				]
			});
			return expanded ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dialog", {
				className: "dshe rs-dialog",
				"aria-label": "ReSheet",
				ref: dialog,
				onCancel: (e) => {
					e.preventDefault();
					expand(false);
				},
				children: content
			}) : content;
		}
		// \0css:feca06c5a2fa.mjs
		var _css_feca06c5a2fa_default = ".dshe .rs {\n  --ink: var(--dshe-text);\n  --rule: var(--dshe-border);\n  --paper: var(--dshe-bg);\n  --key: light-dark(#126653, #76d9b4);\n  --selection: color-mix(in srgb, var(--key) 10%, var(--paper));\n  --formula: light-dark(#1558ad, #88baff);\n  display: grid;\n  grid-template-columns: minmax(0, 1fr);\n  gap: 8px;\n  min-width: 0;\n  font-variant-numeric: tabular-nums;\n  overflow-wrap: anywhere;\n}\n.rs .rs-line, .rs .rs-tabs, .rs .rs-bar { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }\n.rs .rs-line { justify-content: space-between; }\n.rs button, .rs select, .rs input {\n  appearance: auto;\n  border: 1px solid var(--rule);\n  border-radius: 5px;\n  color: var(--ink);\n  background: var(--paper);\n  padding: 4px 9px;\n  font: inherit;\n  cursor: pointer;\n  min-width: 0;\n  max-width: 100%;\n}\n.rs button:disabled { opacity: .55; cursor: default; }\n.rs button:enabled:hover { background: var(--dshe-bg-subtle); color: var(--key); }\n.rs .rs-tabs { gap: 1px; background: var(--dshe-bg-subtle); padding: 2px; border-radius: 6px; }\n.rs .rs-tabs button { color: var(--dshe-muted); border-color: transparent; background: transparent; }\n.rs .rs-tabs [aria-pressed=true] { color: var(--ink); font-weight: 600; border-color: var(--rule); background: var(--paper); }\n.rs .rs-save, .rs .rs-save:enabled:hover { background: #126653; color: white; border-color: #126653; font-weight: 600; }\n.rs .rs-save:enabled:hover { background: #095042; }\n.rs .rs-tools, .rs .rs-info, .rs small { font-size: 12px; color: var(--dshe-muted); }\n.rs .rs-toolbar button, .rs .rs-tools button, .rs .rs-storage {\n  display: inline-flex; align-items: center; justify-content: center; gap: 6px;\n}\n.rs .rs-toolbar button { min-height: 32px; }\n.rs .rs-tabs [aria-pressed=true] { color: var(--key); border-color: var(--rule); }\n.rs .rs-tools { justify-content: flex-start; }\n.rs .rs-tools .rs-storage { color: var(--dshe-warn); }\n.rs .rs-tools .rs-storage[data-local=true] { color: var(--key); }\n.rs .rs-storage time { color: var(--dshe-muted); }\n.rs .rs-tools .rs-count { margin-inline-end: auto; padding-left: 9px; border-left: 1px solid var(--rule); }\n.rs .rs-tools button { background: none; border-color: transparent; padding: 3px 6px; }\n.rs .rs-tools select, .rs .rs-unavailable { color: var(--dshe-warn); }\n.rs .rs-tools :is(select,button:enabled:hover) { background: var(--dshe-bg-subtle); }\n@container (max-width: 540px) {\n  .rs .rs-toolbar svg, .rs .rs-tools button svg, .rs .rs-storage time { display: none; }\n  .rs .rs-toolbar button { padding-inline: 6px; font-size: 12px; }\n  .rs .rs-tools .rs-count { display: none; }\n  .rs .rs-tools .rs-storage { margin-inline-end: auto; }\n}\n.rs .rs-bar { border: 1px solid var(--rule); border-radius: 5px; gap: 0; flex-wrap: nowrap; overflow: hidden; }\n.rs .rs-bar form { display: flex; align-items: center; flex: 1; min-width: 0; margin: 0; }\n.rs .rs-bar form input { min-width: 0; }\n.rs .rs-bar .rs-address {\n  flex: 0 0 70px; width: 70px; align-self: stretch; text-align: center; font-weight: 600;\n  border-right: 1px solid var(--rule); border-radius: 0; color: var(--key); background: var(--selection); outline-offset: -2px;\n}\n.rs .rs-bar strong { min-width: 54px; text-align: center; background: var(--selection); color: var(--key); padding: 6px 8px; border-right: 1px solid var(--rule); }\n.rs .rs-bar i { padding: 0 7px; color: var(--dshe-muted); }\n.rs .rs-bar button { border: 0; color: var(--dshe-success); }\n.rs input, .rs code { font: 13px/1.5 Consolas, monospace; }\n.rs input { cursor: text; border: 0; flex: 1; padding-inline: 4px; }\n.rs input:focus { outline: 2px solid var(--key); }\n.rs .rs-panes { display: grid; gap: 7px; grid-template-columns: minmax(0, 1fr); }\n.rs .rs-pane { overflow: auto; max-height: 290px; overscroll-behavior: contain; border: 1px solid var(--rule); }\n.rs [data-mode=both] .rs-pane { max-height: 175px; }\n.rs .rs-picture { position: relative; width: 100%; }\n.rs .rs-picture img { display: block; width: 100%; height: auto; }\n.rs .rs-box { position: absolute; container-type: size; }\n.rs .rs-box[data-covered], .rs .rs-box:has(input) { background: var(--paper); }\n.rs .rs-value { position: relative; }\n.rs :is(.rs-value,.rs-box) button {\n  display: block; width: 100%; height: 100%; border: 0; padding: 0 5px; border-radius: 0;\n  background: none; text-align: inherit; color: inherit; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;\n}\n.rs .rs-value button { min-height: 29px; padding: 3px 9px 3px 5px; }\n.rs .rs-box button { text-align: center; line-height: 1.1; padding-inline: 2px; font-variant-numeric: tabular-nums; }\n.rs .rs-box[data-covered] button { font-weight: 500; }\n.rs .rs-review input[type=checkbox] { cursor: pointer; margin-inline: 2px 6px; vertical-align: middle; }\n.rs .rs-box button:enabled:hover, .rs .rs-value button:enabled:hover { background: color-mix(in srgb, var(--key) 12%, transparent); }\n.rs :is(.rs-value,.rs-box)[aria-current=true] { outline: 2px solid var(--key); outline-offset: -2px; z-index: 1; background-color: color-mix(in srgb, var(--key) 10%, transparent); }\n.rs .rs-box[data-covered][aria-current=true] { background: var(--paper); }\n.rs :is(.rs-value,.rs-box) input { width: 100%; min-width: 70px; position: relative; z-index: 4; height: 100%; min-height: 27px; }\n.rs table { width: 100%; border-spacing: 0; color: var(--ink); font: inherit; }\n.rs td, .rs th { padding: 0; border: 0; border-right: 1px solid var(--rule); border-bottom: 1px solid var(--rule); }\n.rs th { background: var(--dshe-bg-subtle); font-size: 11px; color: var(--dshe-muted); font-weight: 500; min-width: 30px; text-align: center; height: 22px; }\n.rs th:first-child { position: sticky; left: 0; z-index: 2; }\n.rs thead { position: sticky; top: 0; z-index: 3; }\n.rs tr[data-heading] td { font-weight: 600; background: var(--dshe-bg-subtle); }\n.rs td { min-width: 72px; text-align: left; max-width: 240px; }\n.rs td[data-number] { text-align: right; }\n.rs sup { position: absolute; right: 2px; top: 0; font-weight: bold; }\n.rs [data-status=verified] { color: var(--formula); }\n.rs .rs-info { gap: 10px; justify-content: flex-start; }\n.rs .rs-info b { font-size: 12px; }\n.rs .rs-info span { color: var(--ink); }\n.rs .rs-info span::before { content: \"\"; border-left: 1px solid var(--rule); margin-right: 10px; }\n.rs b[data-status=verified], .rs [data-status=verified] sup { color: var(--dshe-success); }\n.rs [data-status=user_confirmed] { color: light-dark(#7740ac, #cd9eff); }\n.rs [data-status=pending] { color: var(--dshe-warn); }\n.rs [role=alert], .rs [data-status=conflict] { color: var(--dshe-error); }\n.rs .rs-review { border-left: 3px solid var(--rule); background: var(--dshe-bg-subtle); padding: 8px 10px; font-size: 12px; }\n.rs .rs-review[open] { border-color: var(--key); }\n.rs .rs-review summary { cursor: pointer; }\n.rs .rs-review code { color: var(--formula); font-weight: 600; margin-right: 10px; }\n.rs .rs-match { color: var(--dshe-warn); margin-left: 10px; }\n.rs .rs-match[data-all=true] { color: var(--key); }\n.rs .rs-review .rs-line { margin-top: 6px; justify-content: start; }\n.rs [data-changed] { box-shadow: inset 0 0 0 2px var(--dshe-success); }\n@media (prefers-reduced-motion: no-preference) {\n  .rs [data-changed] { animation: rs-pulse 1.5s ease-out; }\n  @keyframes rs-pulse { from { background-color: color-mix(in srgb, var(--dshe-success) 28%, var(--paper)); } }\n}\n@container (min-width: 900px) {\n  .rs [data-mode=both] { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .rs [data-mode=both] .rs-pane { max-height: 280px; }\n  .rs [data-mode=both] td { min-width: 68px; font-size: 12px; }\n}\n\n.dshe.rs-progress, .rs .rs-actions, .rs .rs-links {\n  display: flex; gap: 6px; align-items: center;\n}\n.dshe.rs-progress {\n  position: relative; gap: 12px; padding: 9px 12px;\n  background: var(--dshe-bg-subtle); border-bottom: 2px solid var(--dshe-border);\n  overflow: hidden;\n}\n.dshe.rs-progress time { margin-left: auto; font-variant-numeric: tabular-nums; }\n.dshe.rs-progress::after {\n  content: \"\"; position: absolute; left: 0; bottom: 0; width: 35%; height: 2px; background: var(--dshe-accent);\n}\n@media (prefers-reduced-motion: no-preference) {\n  .dshe.rs-progress::after { animation: rs-reading 1.8s ease-in-out infinite alternate; }\n  @keyframes rs-reading { to { transform: translateX(186%); } }\n}\n.dshe.rs-dialog {\n  width: min(96vw, 1600px); max-height: 94dvh; padding: clamp(10px, 2vw, 24px);\n  margin: 3dvh auto auto; border: 1px solid var(--dshe-border); border-radius: 10px;\n  background: var(--dshe-bg); color: var(--dshe-text); overflow: auto;\n}\n.dshe.rs-dialog::backdrop { background: rgb(15 27 39 / 55%); }\n.rs-dialog .rs .rs-pane { max-height: 61dvh; }\n@container (max-width: 899px) {\n  .rs-dialog .rs [data-mode=both] .rs-pane { max-height: 28dvh; }\n}\n.rs .rs-links {\n  overflow-x: auto; white-space: nowrap; font-size: 12px;\n  color: var(--dshe-muted); overscroll-behavior-inline: contain;\n}\n.rs .rs-links:not(.rs-delta) { height: 28px; }\n.rs .rs-links > * { flex: none; }\n.rs .rs-links button {\n  padding: 2px 7px; max-width: 85%; text-overflow: ellipsis; overflow: hidden;\n  background: var(--dshe-bg-subtle); border-color: transparent;\n}\n.rs .rs-links:not(.rs-delta) button { color: var(--key); background: var(--selection); }\n.rs .rs-links button:hover { border-color: currentColor; }\n.rs .rs-links b { color: var(--dshe-success); }\n.rs [data-input] { outline: 1px dashed var(--key); outline-offset: -2px; }\n.rs .rs-value button:disabled, .rs .rs-box button:disabled { opacity: 1; }\n\n.rs .rs-sim { container-type: inline-size; min-width: 0; display: grid; grid-template-columns: minmax(0,1fr); gap: 12px; font-size: 13px; }\n.rs .rs-scope { padding-block: 7px; border-block: 1px solid var(--rule); }\n.rs .rs-scope select { max-width: min(260px, 67cqi); font-weight: 600; }\n.rs .rs-excluded { color: var(--dshe-warn); }\n.rs .rs-sim-body { display: grid; grid-template-columns: minmax(0,1fr); gap: 16px; }\n.rs .rs-controls { display: grid; gap: 10px; align-content: start; }\n.rs .rs-controls button { border: 0; color: var(--key); padding: 3px; }\n.rs .rs-control { display: grid; gap: 10px; align-items: center; grid-template-columns: minmax(60px,1fr) minmax(64px,1.8fr) 94px; }\n.rs .rs-control input[type=range] { width: 100%; margin: 0; padding: 0; cursor: pointer; accent-color: var(--key); }\n.rs .rs-control span { display: flex; align-items: center; padding-right: 5px; border: 1px solid var(--rule); border-radius: 5px; }\n.rs .rs-control input[type=number] { width: 100%; height: 30px; text-align: right; }\n.rs .rs-sim :is(input,button,select):focus-visible { outline: 2px solid var(--key); outline-offset: 1px; }\n.rs .rs-result { display: flex; gap: 10px; flex-wrap: wrap; align-items: baseline; padding: 8px 12px; color: var(--key); background: var(--selection); }\n.rs .rs-result strong { margin-inline-start: auto; font-size: 22px; line-height: 1.35; }\n.rs .rs-outcome { min-width: 0; }\n.rs .rs-ledger { overflow: auto; }\n.rs .rs-ledger :is(td,th) { min-width: 0; border-right: none; white-space: nowrap; padding: 6px 9px; text-align: right; }\n.rs .rs-ledger :is(td,th):first-child { text-align: left; }\n.rs .rs-ledger th { background: none; }\n.rs .rs-ledger td:nth-child(3) { color: var(--key); }\n.rs .rs-sim-actions { justify-content: flex-start; }\n.rs .rs-sim-actions .rs-save { margin-inline-start: auto; }\n.rs .rs-compare { display: grid; gap: 6px; padding: 10px 0; border-block: 1px solid var(--rule); }\n.rs .rs-case { display: grid; gap: 10px; align-items: center; grid-template-columns: minmax(0,2fr) minmax(0,3fr) 164px; }\n.rs .rs-case button { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-align: left; color: var(--key); }\n.rs .rs-case button[aria-pressed=true] { background: var(--selection); border-color: var(--key); font-weight: 600; }\n.rs .rs-case > span:last-child { text-align: right; }\n.rs .rs-case > div { height: 16px; position: relative; }\n.rs .rs-case > div span { position: absolute; width: 1px; height: 100%; background: var(--dshe-muted); }\n.rs .rs-case i { position: absolute; top: 4px; height: 8px; background: var(--key); }\n.rs .rs-case i[data-loss=true] { background: light-dark(#a24d25,#edaf86); }\n@container (min-width: 710px) {\n  .rs .rs-sim-body { grid-template-columns: minmax(290px, 4fr) minmax(0, 5fr); gap: 24px; }\n}\n@container (max-width: 480px) {\n  .rs .rs-case { grid-template-columns: minmax(0,1fr) auto; }\n  .rs .rs-case > div { grid-row: 2; grid-column: 1 / -1; }\n  .rs .rs-control { gap: 4px; }\n}\n";
		// src/client/styles.ts
		/**
		* Theme-aware styles for the excel_* toolviews.
		*
		* All colors come from the DSH theme tokens so the cards follow the host's
		* light/dark theme (and its overrides) instead of freezing a light palette into
		* the conversation. The literal values are only fallbacks for hosts that do not
		* publish a token; everything else inherits from the surrounding chat.
		*/
		const TOOLVIEW_CSS = `
.dshe {
  color-scheme: light dark;
  --dshe-bg: var(--dsw-alias-bg-layer-1, #ffffff);
  --dshe-bg-subtle: var(--dsw-alias-bg-layer-2, #f6f8fa);
  --dshe-bg-raised: var(--dsw-alias-bg-overlay, var(--dshe-bg));
  --dshe-border: var(--dsw-alias-border-l1, #d0d7de);
  --dshe-border-strong: var(--dsw-alias-border-l2, #afb8c1);
  --dshe-text: var(--dsw-alias-label-primary, #1f2328);
  --dshe-muted: var(--dsw-alias-label-secondary, #656d76);
  --dshe-accent: var(--dsw-alias-brand-primary, #0969da);
  --dshe-success: var(--dsw-alias-state-success-primary, #1a7f37);
  --dshe-warn: var(--dsw-alias-state-warn-primary, #9a6700);
  --dshe-error: var(--dsw-alias-state-error-primary, #cf222e);
  --dshe-radius: 10px;
  --dshe-gap: 10px;
  font-family: inherit;
  font-size: 13px;
  line-height: 1.5;
  color: var(--dshe-text);
  container-type: inline-size;
}

.dshe *, .dshe *::before, .dshe *::after { box-sizing: border-box; }
.dshe :where(button, code, a) { font: inherit; }

.dshe :where(button, summary, [tabindex]):focus-visible {
  outline: 2px solid var(--dshe-accent);
  outline-offset: 2px;
}

.dshe-panel {
  background: var(--dshe-bg);
  border: 1px solid var(--dshe-border);
  border-radius: var(--dshe-radius);
  overflow: hidden;
}

.dshe-card { display: block; }
.dshe-card__head {
  appearance: none;
  display: flex;
  align-items: center;
  gap: 8px;
  inline-size: 100%;
  min-block-size: 34px;
  margin: 0;
  padding: 6px 10px;
  border: 0;
  background: var(--dshe-bg-subtle);
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
}
.dshe-card__head:hover {
  background: color-mix(in oklab, var(--dshe-bg-subtle) 86%, var(--dshe-accent) 6%);
}
.dshe-card__icon { inline-size: 22px; block-size: 22px; font-size: 12px; }
.dshe-card__icon--success {
  background: color-mix(in oklab, var(--dshe-success) 14%, transparent);
  color: var(--dshe-success);
}
.dshe-card__icon--warn {
  background: color-mix(in oklab, var(--dshe-warn) 14%, transparent);
  color: var(--dshe-warn);
}
.dshe-card__icon--error {
  background: color-mix(in oklab, var(--dshe-error) 14%, transparent);
  color: var(--dshe-error);
}
.dshe-card__title {
  flex: none;
  font-size: 13px;
  font-weight: 650;
  white-space: nowrap;
}
.dshe-card__summary {
  flex: 1 1 auto;
  min-inline-size: 0;
  overflow: hidden;
  color: var(--dshe-muted);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dshe-card__badge { flex: none; display: inline-flex; align-items: center; gap: 4px; }
.dshe-card__chevron { flex: none; color: var(--dshe-muted); font-size: 16px; line-height: 1; }
.dshe-card--open .dshe-card__chevron { transform: rotate(90deg); }
.dshe-card__body {
  display: grid;
  gap: 8px;
  max-block-size: min(420px, 68vh);
  padding: 10px 12px;
  border-block-start: 1px solid var(--dshe-border);
  background: var(--dshe-bg);
  overflow: auto;
  overscroll-behavior: contain;
}
.dshe-card__body > :first-child { margin-block-start: 0; }
.dshe-card__body > :last-child { margin-block-end: 0; }

.dshe-panel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 12px;
  border-bottom: 1px solid var(--dshe-border);
  background: var(--dshe-bg-subtle);
}

.dshe-panel__heading { display: flex; align-items: center; gap: 8px; min-width: 0; }

.dshe-icon {
  display: inline-grid;
  place-items: center;
  inline-size: 24px;
  block-size: 24px;
  flex: none;
  border-radius: 7px;
  background: color-mix(in oklab, var(--dshe-accent) 14%, transparent);
  color: var(--dshe-accent);
  font-size: 13px;
  font-weight: 700;
}

.dshe-eyebrow {
  display: block;
  font-size: 10px;
  letter-spacing: .08em;
  text-transform: uppercase;
  color: var(--dshe-muted);
}

.dshe-panel__title {
  margin: 0;
  font-size: 13px;
  font-weight: 650;
  line-height: 1.25;
}

.dshe-panel__body { padding: 10px 12px; display: grid; gap: var(--dshe-gap); }
.dshe-panel__body > :first-child { margin-block-start: 0; }
.dshe-panel__body > :last-child { margin-block-end: 0; }

.dshe-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border: 1px solid var(--dshe-border);
  border-radius: 999px;
  background: var(--dshe-bg-subtle);
  color: var(--dshe-muted);
  font-size: 11px;
  white-space: nowrap;
}

.dshe-pill--accent { color: var(--dshe-accent); border-color: color-mix(in oklab, var(--dshe-accent) 35%, var(--dshe-border)); }
.dshe-pill--success { color: var(--dshe-success); border-color: color-mix(in oklab, var(--dshe-success) 35%, var(--dshe-border)); }
.dshe-pill--warn { color: var(--dshe-warn); border-color: color-mix(in oklab, var(--dshe-warn) 35%, var(--dshe-border)); }
.dshe-pill--error { color: var(--dshe-error); border-color: color-mix(in oklab, var(--dshe-error) 35%, var(--dshe-border)); }

.dshe-btn {
  min-block-size: 24px;
  padding: 3px 9px;
  border: 1px solid var(--dshe-border-strong);
  border-radius: 6px;
  background: var(--dshe-bg);
  color: var(--dshe-text);
  cursor: pointer;
  font-size: 11px;
  line-height: 1.4;
}

.dshe-btn:hover { background: var(--dshe-bg-subtle); border-color: var(--dshe-accent); box-shadow: 0 2px 8px rgb(0 0 0 / .12); }
.dshe-btn:active { scale: .97; }
.dshe-btn--primary { background: var(--dshe-accent); border-color: var(--dshe-accent); color: var(--dsw-alias-bg-base, #fff); }
.dshe-btn--primary:hover { filter: brightness(1.08); background: var(--dshe-accent); }
.dshe-btn--quiet { border-color: transparent; color: var(--dshe-muted); }

.dshe-sheets { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
.dshe-sheet {
  padding: 7px 9px;
  border: 1px solid var(--dshe-border);
  border-radius: 7px;
  background: var(--dshe-bg-subtle);
  font-size: 12px;
}
.dshe-sheet__name { font-weight: 650; color: var(--dshe-accent); }
.dshe-sheet__meta { color: var(--dshe-muted); }

.dshe-menu { list-style: none; margin: 0; padding: 0; display: grid; gap: 7px; counter-reset: none; }
.dshe-menu__item {
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr) auto;
  gap: 9px;
  align-items: start;
  padding: 9px;
  border: 1px solid var(--dshe-border);
  border-radius: 8px;
  background: var(--dshe-bg);
}
.dshe-menu__item:hover { border-color: var(--dshe-accent); }
.dshe-menu__num {
  display: inline-grid;
  place-items: center;
  inline-size: 22px;
  block-size: 22px;
  border-radius: 6px;
  background: var(--dshe-bg-subtle);
  border: 1px solid var(--dshe-border);
  color: var(--dshe-accent);
  font-size: 11px;
  font-weight: 700;
}
.dshe-menu__title { font-weight: 650; }
.dshe-menu__desc { color: var(--dshe-muted); font-size: 12px; margin: 2px 0 0; }
.dshe-code {
  display: block;
  margin-block-start: 5px;
  padding: 5px 7px;
  border-radius: 5px;
  background: var(--dshe-bg-subtle);
  border: 1px solid var(--dshe-border);
  color: var(--dshe-accent);
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 11px;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}
.dshe-note { margin: 0; color: var(--dshe-muted); font-size: 11px; }

.dshe-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(78px, 1fr)); gap: 7px; margin: 0; }
.dshe-stat {
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid var(--dshe-border);
  background: var(--dshe-bg-subtle);
}
.dshe-stat dt { color: var(--dshe-muted); font-size: 10px; }
.dshe-stat dd { margin: 2px 0 0; font-size: 18px; font-weight: 700; line-height: 1; }
.dshe-stat--error dd { color: var(--dshe-error); }
.dshe-stat--warn dd { color: var(--dshe-warn); }
.dshe-stat--success dd { color: var(--dshe-success); }

.dshe-group { border: 1px solid var(--dshe-border); border-radius: 8px; overflow: hidden; }
.dshe-group > summary {
  padding: 7px 9px;
  background: var(--dshe-bg-subtle);
  cursor: pointer;
  font-weight: 650;
  font-size: 12px;
}
.dshe-group[open] > summary { border-bottom: 1px solid var(--dshe-border); }
.dshe-findings { list-style: none; margin: 0; padding: 4px 9px 8px; display: grid; gap: 6px; }
.dshe-finding { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 7px; align-items: baseline; font-size: 12px; }
.dshe-sev {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 1px 6px;
  border-radius: 4px;
  border: 1px solid currentColor;
  font-size: 10px;
  font-weight: 700;
  white-space: nowrap;
}
.dshe-sev--alert { color: var(--dshe-error); }
.dshe-sev--warn { color: var(--dshe-warn); }
.dshe-sev--info { color: var(--dshe-accent); }
.dshe-empty { color: var(--dshe-muted); font-size: 12px; margin: 0; }

.dshe-actions { list-style: none; margin: 0; padding: 0; display: grid; gap: 5px; }
.dshe-action {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  padding: 6px 8px;
  border: 1px solid var(--dshe-border);
  border-radius: 7px;
  font-size: 12px;
}
.dshe-action__label { min-width: 0; overflow-wrap: anywhere; }

/* The receipt is a sibling live region, never a child of the button: button
   contents are presentational to screen readers. Opacity keeps it announced. */
.dshe-use { position: relative; display: inline-flex; flex: none; }
.dshe-use__tip {
  position: absolute;
  inset-inline-end: 0;
  inset-block-start: calc(100% + 3px);
  z-index: 1;
  padding: 2px 6px;
  border: 1px solid var(--dshe-border);
  border-radius: 5px;
  background: var(--dsw-alias-bg-overlay, var(--dshe-bg));
  color: var(--dshe-success);
  font-size: 10px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
}
.dshe-use__tip[data-visible] { opacity: 1; }

.dshe-flow { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.dshe-flow__arrow { color: var(--dshe-muted); font-size: 16px; }
.dshe-flow__box {
  display: grid;
  gap: 2px;
  padding: 7px 11px;
  min-width: 92px;
  border: 1px solid var(--dshe-border);
  border-radius: 8px;
  background: var(--dshe-bg-subtle);
}
.dshe-flow__box strong { font-size: 17px; line-height: 1; }
.dshe-flow__label { color: var(--dshe-muted); font-size: 10px; }

.dshe-table-wrap {
  overflow: auto;
  max-inline-size: 100%;
  max-block-size: 320px;
  border: 1px solid var(--dshe-border);
  border-radius: 8px;
  container-type: inline-size;
}
.dshe-table { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 12px; }
.dshe-table thead th {
  position: sticky;
  inset-block-start: 0;
  z-index: 1;
  background: var(--dshe-bg-subtle);
  text-align: left;
  font-weight: 650;
  padding: 7px 9px;
  border-bottom: 1px solid var(--dshe-border);
  white-space: nowrap;
}
.dshe-table tbody th, .dshe-table td { padding: 6px 9px; border-bottom: 1px solid var(--dshe-border); vertical-align: top; }
.dshe-table tbody tr:last-child > * { border-bottom: 0; }
.dshe-table tbody th { font-weight: 600; white-space: nowrap; }
.dshe-old { color: var(--dshe-error); text-decoration: line-through; }
.dshe-new { color: var(--dshe-success); font-weight: 600; }
.dshe-kind { color: var(--dshe-muted); font-size: 10px; margin-inline-start: 5px; }
.dshe-file { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; color: var(--dshe-muted); }
.dshe-file button { padding: 0; border: 0; background: none; color: var(--dshe-accent); cursor: pointer; text-decoration: underline; }
.dshe-steps { margin: 0; padding-inline-start: 18px; display: grid; gap: 3px; font-size: 12px; color: var(--dshe-muted); }

.dshe-status {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  padding: 6px 8px;
  border-radius: 6px;
  background: var(--dshe-bg-subtle);
  border: 1px solid var(--dshe-border);
  color: var(--dshe-muted);
  font-size: 11px;
}
.dshe-status--success { color: var(--dshe-success); border-color: color-mix(in oklab, var(--dshe-success) 35%, var(--dshe-border)); }
.dshe-status--error { color: var(--dshe-error); border-color: color-mix(in oklab, var(--dshe-error) 35%, var(--dshe-border)); }
.dshe-status--warn { color: var(--dshe-warn); border-color: color-mix(in oklab, var(--dshe-warn) 35%, var(--dshe-border)); }

.dshe-fallback { margin: 0; overflow: auto; white-space: pre-wrap; font-size: 12px; max-block-size: 480px; }
.dshe-kv { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 4px 10px; margin: 0; font-size: 12px; }
.dshe-kv dt { color: var(--dshe-muted); font-weight: 650; }
.dshe-kv dd { margin: 0; overflow-wrap: anywhere; }

.dshe-grid-shell { display: grid; gap: 6px; }
.dshe-grid-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.dshe-sheet-tabs { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.dshe-sheet-tab {
  border: 1px solid transparent;
  border-radius: 6px;
  padding: 3px 10px;
  background: transparent;
  color: var(--dshe-muted);
  font: inherit;
  cursor: pointer;
}
.dshe-sheet-tab:hover { background: var(--dshe-bg-subtle); color: var(--dshe-text); }
.dshe-sheet-tab--active {
  border-color: var(--dshe-border);
  background: var(--dshe-bg-raised);
  color: var(--dshe-text);
  font-weight: 650;
}
.dshe-grid-frame {
  border: 1px solid var(--dshe-border);
  border-radius: 8px;
  overflow: hidden;
  /* The library paints its cells on a canvas from its own (light) palette.
     Keep that document surface in one scheme instead of letting it inherit a
     dark text color over a light canvas. The surrounding chrome still follows
     the host theme. */
  color-scheme: light;
  min-block-size: 300px;
  background: var(--dshe-bg);
}
.dshe-grid-frame--inline { min-block-size: 320px; }
.dshe-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  gap: 8px;
  padding: 12px;
  background: var(--dsw-alias-bg-base, #fff);
}
.dshe-overlay .dshe-grid-frame { min-block-size: 0; }

.dshe-section { display: grid; gap: 6px; }
.dshe-section + .dshe-section {
  padding-block-start: 8px;
  border-block-start: 1px solid var(--dshe-border);
}
.dshe-section__head { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; min-inline-size: 0; }
.dshe-section__title { font-size: 12px; font-weight: 650; }
.dshe-roles { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 5px; }
.dshe-role {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-inline-size: 100%;
  padding: 3px 7px;
  border: 1px solid var(--dshe-border);
  border-radius: 6px;
  background: var(--dshe-bg-subtle);
  font-size: 11px;
  line-height: 1.35;
}
.dshe-role__badge {
  padding: 1px 5px;
  border-radius: 4px;
  background: color-mix(in oklab, var(--dshe-muted) 14%, transparent);
  color: var(--dshe-muted);
  font-size: 10px;
  white-space: nowrap;
}
.dshe-role--time .dshe-role__badge,
.dshe-role--dimension .dshe-role__badge {
  background: color-mix(in oklab, var(--dshe-accent) 14%, transparent);
  color: var(--dshe-accent);
}
.dshe-role--measure .dshe-role__badge {
  background: color-mix(in oklab, var(--dshe-success) 14%, transparent);
  color: var(--dshe-success);
}
.dshe-role--id .dshe-role__badge {
  background: color-mix(in oklab, var(--dshe-warn) 14%, transparent);
  color: var(--dshe-warn);
}
.dshe-role__name { font-weight: 650; overflow-wrap: anywhere; }
.dshe-role__meta { color: var(--dshe-muted); white-space: nowrap; }
.dshe-derived { display: grid; gap: 4px; }
.dshe-join-key { max-inline-size: 100%; overflow-wrap: anywhere; }
.dshe-issues { list-style: none; margin: 0; padding: 0; display: grid; gap: 5px; font-size: 12px; }
.dshe-issue { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px; }
.dshe-issue--error { color: var(--dshe-error); }
.dshe-trace-origin { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 12px; }
.dshe-trace-formula { color: var(--dshe-success); font-size: 11px; overflow-wrap: anywhere; }
.dshe-trace-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
.dshe-trace-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1.2fr);
  gap: 6px;
  align-items: baseline;
  padding-block-end: 4px;
  border-block-end: 1px dashed var(--dshe-border);
  font-size: 11px;
}
.dshe-trace-row:last-child { border-block-end: 0; padding-block-end: 0; }
.dshe-trace-value { color: var(--dshe-muted); overflow-wrap: anywhere; }

@container (max-width: 520px) {
  .dshe-menu__item { grid-template-columns: 22px minmax(0, 1fr); }
  .dshe-menu__item > .dshe-use { grid-column: 2; justify-self: start; }
  .dshe-panel__head { flex-wrap: wrap; }
  .dshe-card__body { padding: 8px 9px; }
  .dshe-trace-row { grid-template-columns: minmax(0, 1fr) auto; }
  .dshe-trace-value { grid-column: 1 / -1; }
}

@media (prefers-reduced-motion: no-preference) {
  .dshe-btn { transition: background-color .15s ease, border-color .15s ease, transform .15s ease; }
  .dshe-use__tip { transition: opacity .15s ease; }
  .dshe-card__chevron { transition: transform .15s ease; }
}

@media (forced-colors: active) {
  .dshe-panel, .dshe-sheet, .dshe-menu__item, .dshe-stat, .dshe-group,
  .dshe-action, .dshe-table-wrap, .dshe-status, .dshe-grid-frame, .dshe-role {
    border-color: CanvasText;
  }
  .dshe-code, .dshe-old, .dshe-new, .dshe-sev, .dshe-pill, .dshe-role__badge,
  .dshe-trace-formula, .dshe-card__chevron, .dshe-card__summary { color: CanvasText; }
  .dshe-old { text-decoration: line-through; }
}
`;
		// src/client/components.tsx
		/**
		* Presentation for the settled excel_* tool results.
		*
		* These components only render the plain JSON the Host tools return; they keep
		* no copy of the workbook and never send commands themselves. Callbacks are
		* supplied by the toolview so an example prompt or a repaired file can be
		* acted on with one click.
		*/
		/**
		* Shared compact card shell: one always-visible summary row that expands on
		* click. The chat stays scannable while collapsed, and the expanded body caps
		* its own height so one large result cannot take over the conversation.
		*/
		function ToolCard({ icon, title, summary, badge, tone = "accent", card, children }) {
			const bodyId = (0, react.useId)();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: `dshe dshe-panel dshe-card${card.expanded ? " dshe-card--open" : ""}`,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "dshe-card__head",
					"aria-expanded": card.expanded,
					"aria-controls": bodyId,
					onClick: card.toggle,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: `dshe-icon dshe-card__icon dshe-card__icon--${tone}`,
							"aria-hidden": "true",
							children: icon
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshe-card__title",
							children: title
						}),
						summary !== void 0 && summary !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshe-card__summary",
							title: summary,
							children: summary
						}),
						badge !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshe-card__badge",
							children: badge
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshe-card__chevron",
							"aria-hidden": "true",
							children: "›"
						})
					]
				}), card.expanded && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dshe-card__body",
					id: bodyId,
					children
				})]
			});
		}
		let lastUseMessage = "";
		/** One-click "put this into the composer" affordance with a visible receipt. */
		function UseButton({ text, useText, label = t("fillComposer") }) {
			const [receipt, setReceipt] = (0, react.useState)(0);
			const [message, setMessage] = (0, react.useState)("");
			(0, react.useEffect)(() => {
				setReceipt(0);
				setMessage("");
			}, [text]);
			(0, react.useEffect)(() => {
				if (receipt === 0) return;
				const timer = setTimeout(() => {
					setReceipt(0);
					setMessage("");
				}, 2400);
				return () => clearTimeout(timer);
			}, [receipt]);
			if (typeof useText !== "function") return null;
			const used = receipt > 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: "dshe-use",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: `dshe-btn${used ? " dshe-btn--quiet" : ""}`,
					title: text,
					onClick: () => {
						useText(text);
						let next = t("filledTip");
						if (next === lastUseMessage) next += "\xA0";
						lastUseMessage = next;
						setMessage(next);
						setReceipt((count) => count + 1);
					},
					children: used ? t("filled") : label
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dshe-use__tip",
					role: "status",
					"data-visible": used ? "" : void 0,
					children: message
				})]
			});
		}
		/** Per-sheet one-liners from excel_menu / excel_insight summaries. */
		function SheetLines({ lines }) {
			if (lines.length === 0) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
				className: "dshe-sheets",
				children: lines.map((line, index) => {
					const cut = line.indexOf("：");
					const name = cut > 0 ? line.slice(0, cut) : null;
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
						className: "dshe-sheet",
						children: [name !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshe-sheet__name",
							children: name
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshe-sheet__meta",
							children: name !== null ? line.slice(cut) : line
						})]
					}, `${line}-${index}`);
				})
			});
		}
		function splitLines(value) {
			return value.split(/\r?\n/).map((line) => line.trim()).filter((line) => line !== "");
		}
		/** Capability menu: numbered, scannable cards instead of a bare ordered list. */
		function MenuView({ data, useText, card }) {
			const summary = typeof data.summary === "string" ? data.summary : "";
			const note = typeof data.note === "string" ? data.note : "";
			const items = (Array.isArray(data.suggestions) ? data.suggestions : []).map((entry, index) => {
				const record = entry;
				return {
					id: String(record.id ?? index + 1),
					title: String(record.title ?? ""),
					description: String(record.description ?? ""),
					example: String(record.example ?? "")
				};
			}).filter((item) => item.title !== "");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(ToolCard, {
				icon: "☆",
				title: t("能力清单"),
				summary: splitLines(summary)[0] ?? t("menuSummary", { count: items.length }),
				badge: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dshe-pill dshe-pill--accent",
					children: t("nActions", { count: items.length })
				}),
				card,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SheetLines, { lines: splitLines(summary) }),
					items.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ol", {
						className: "dshe-menu",
						children: items.map((item, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
							className: "dshe-menu__item",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshe-menu__num",
									"aria-hidden": "true",
									children: index + 1
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dshe-menu__title",
										children: item.title
									}),
									item.description !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "dshe-menu__desc",
										children: item.description
									}),
									item.example !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
										className: "dshe-code",
										children: item.example
									})
								] }),
								item.example !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(UseButton, {
									text: item.example,
									useText
								})
							]
						}, item.id))
					}),
					note !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dshe-note",
						children: note
					})
				]
			});
		}
		const SEVERITY = {
			alert: {
				sign: "!",
				label: "alerts",
				cls: "dshe-sev--alert"
			},
			warn: {
				sign: "▲",
				label: "warns",
				cls: "dshe-sev--warn"
			},
			info: {
				sign: "i",
				label: "infos",
				cls: "dshe-sev--info"
			}
		};
		/** Data insight: counts first, findings grouped by sheet, then next actions. */
		function InsightView({ data, useText, card }) {
			const groups = (Array.isArray(data.sheets) ? data.sheets : []).map((record) => {
				const findings = (Array.isArray(record.findings) ? record.findings : []).map((finding) => ({
					severity: typeof finding.severity === "string" ? finding.severity : "info",
					category: typeof finding.category === "string" ? finding.category : "",
					message: typeof finding.message === "string" ? finding.message : ""
				})).filter((finding) => finding.message !== "");
				const summary = typeof record.summary === "string" ? record.summary : "";
				return {
					sheet: String(record.sheet ?? ""),
					summary,
					findings
				};
			});
			const all = groups.flatMap((group) => group.findings);
			const alerts = all.filter((finding) => finding.severity === "alert").length;
			const warns = all.filter((finding) => finding.severity === "warn").length;
			const actions = (Array.isArray(data.actions) ? data.actions : []).map((entry) => {
				const record = entry;
				return {
					label: String(record.label ?? ""),
					prompt: String(record.prompt ?? "")
				};
			}).filter((action) => action.label !== "" && action.prompt !== "");
			const suggestionList = actions.length > 0 ? [] : (Array.isArray(data.suggestions) ? data.suggestions : []).map((value) => String(value)).filter((value) => value !== "");
			const findingsSummary = t("insightSummary", {
				alerts,
				warns,
				infos: all.length - alerts - warns
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(ToolCard, {
				icon: "◈",
				title: t("insight"),
				summary: findingsSummary,
				badge: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dshe-pill",
					children: t("sheetCount", { count: groups.length })
				}),
				tone: alerts > 0 ? "warn" : "accent",
				card,
				children: [groups.map((group) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
					className: "dshe-group",
					open: true,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("summary", { children: t("findings", {
							sheet: group.sheet || t("sheets"),
							count: group.findings.length
						}) }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: { padding: "6px 9px 0" },
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SheetLines, { lines: splitLines(group.summary) })
						}),
						group.findings.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
							className: "dshe-findings",
							children: group.findings.map((finding, index) => {
								const severity = SEVERITY[finding.severity] ?? SEVERITY.info;
								return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
									className: "dshe-finding",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: `dshe-sev ${severity.cls}`,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: severity.sign
										}), t(severity.label)]
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: finding.message })]
								}, `${finding.message}-${index}`);
							})
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dshe-empty",
							style: { padding: "0 9px 8px" },
							children: t("noFindings")
						})
					]
				}, group.sheet)), (actions.length > 0 || suggestionList.length > 0) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "dshe-note",
					style: { marginBottom: 5 },
					children: t("nextSteps")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("ul", {
					className: "dshe-actions",
					children: [actions.map((action) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
						className: "dshe-action",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshe-action__label",
							title: action.prompt,
							children: action.label
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(UseButton, {
							text: action.prompt,
							useText
						})]
					}, `${action.label}-${action.prompt}`)), suggestionList.map((suggestion, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
						className: "dshe-action",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshe-action__label",
							children: suggestion
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(UseButton, {
							text: suggestion,
							useText
						})]
					}, `${suggestion}-${index}`))]
				})] })]
			});
		}
		function countOf(value, key) {
			const raw = value?.[key];
			return typeof raw === "number" && Number.isFinite(raw) ? raw : null;
		}
		/** Formula health check + autofix: before → after, then a cell-level diff. */
		function DiffView({ data, openFile, card }) {
			const before = typeof data.before === "object" && data.before !== null ? data.before : void 0;
			const after = typeof data.after === "object" && data.after !== null ? data.after : void 0;
			const beforeTotal = countOf(before, "total");
			const afterTotal = countOf(after, "total");
			const rows = (Array.isArray(data.repairs) ? data.repairs : []).filter((repair) => typeof repair.id === "string").map((repair) => ({
				id: String(repair.id),
				kind: String(repair.kind ?? ""),
				old: String(repair.oldValue ?? ""),
				next: String(repair.newValue ?? "")
			}));
			const stepLines = (Array.isArray(data.steps) ? data.steps : []).map((step) => {
				const validation = step.validation;
				if (!validation || typeof validation !== "object") return String(step.name ?? "");
				return `${String(step.name ?? "")}：${String(validation.before ?? "?")} → ${String(validation.after ?? "?")} 异常，修复 ${String(validation.fixed ?? 0)} 处`;
			}).filter((line) => line !== "");
			const message = typeof data.message === "string" ? data.message : "";
			const healthScore = typeof data.healthScore === "number" && Number.isFinite(data.healthScore) ? Math.round(data.healthScore) : null;
			const paths = [data.repairedPath, data.outputPath].filter((path) => typeof path === "string" && path !== "");
			const clean = afterTotal === 0;
			const badge = beforeTotal !== null && afterTotal !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [healthScore !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: "dshe-pill dshe-pill--accent",
				children: t("healthScore", { score: healthScore })
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: "dshe-pill",
				children: t("fixedCount", { count: rows.length })
			})] }) : void 0;
			const headline = beforeTotal !== null && afterTotal !== null ? `${t("beforeAnomalies")} ${beforeTotal} → ${t("afterAnomalies")} ${afterTotal}` : message.split(/\r?\n/)[0] ?? "";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(ToolCard, {
				icon: "✓",
				title: t("autofix"),
				summary: message !== "" ? message.split(/\r?\n/)[0] : headline,
				badge: badge ?? (healthScore !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dshe-pill dshe-pill--accent",
					children: t("healthScore", { score: healthScore })
				}) : void 0),
				tone: clean ? "success" : "warn",
				card,
				children: [
					message !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dshe-note",
						style: { whiteSpace: "pre-wrap" },
						children: message
					}),
					beforeTotal !== null && afterTotal !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshe-flow",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dshe-flow__box",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: beforeTotal }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshe-flow__label",
									children: t("beforeAnomalies")
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshe-flow__arrow",
								"aria-hidden": "true",
								children: "→"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: `dshe-flow__box${clean ? " dshe-stat--success" : ""}`,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: afterTotal }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshe-flow__label",
									children: t("afterAnomalies")
								})]
							}),
							clean && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshe-pill dshe-pill--success",
								role: "status",
								children: t("consistent")
							})
						]
					}),
					rows.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dshe-table-wrap",
						role: "region",
						"aria-label": "公式修复前后对照",
						tabIndex: 0,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("table", {
							className: "dshe-table",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
									scope: "col",
									children: t("cell")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
									scope: "col",
									children: t("before")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
									scope: "col",
									children: t("after")
								})
							] }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tbody", { children: rows.map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("th", {
									scope: "row",
									children: [row.id, row.kind !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dshe-kind",
										children: row.kind
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
									className: "dshe-old",
									children: row.old
								}) }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
									className: "dshe-new",
									children: row.next
								}) })
							] }, row.id)) })]
						})
					}),
					stepLines.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: "dshe-steps",
						children: stepLines.map((line, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: line }, `${line}-${index}`))
					}),
					paths.map((path) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshe-file",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "↳"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: path }),
							typeof openFile === "function" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => openFile(path),
								children: t("open")
							})
						]
					}, path))
				]
			});
		}
		/** Workbook-wide find: compact match table with the counts up front. */
		function FindView({ data, card }) {
			const matches = (Array.isArray(data.matches) ? data.matches : []).map((entry) => entry).map((entry) => ({
				sheet: String(entry.sheet ?? ""),
				cell: String(entry.cell ?? ""),
				id: String(entry.id ?? ""),
				value: entry.value === null || entry.value === void 0 ? "" : String(entry.value),
				formula: typeof entry.formula === "string" ? entry.formula : "",
				match: String(entry.match ?? "")
			}));
			const total = typeof data.totalMatches === "number" ? data.totalMatches : matches.length;
			const sheets = typeof data.sheetsSearched === "number" ? data.sheetsSearched : 0;
			const cells = typeof data.cellsSearched === "number" ? data.cellsSearched : 0;
			const truncated = data.truncated === true;
			const query = typeof data.query === "string" && data.query !== "" ? data.query : t("find");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(ToolCard, {
				icon: "⌕",
				title: t("find"),
				summary: query,
				badge: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dshe-pill dshe-pill--accent",
					children: t("nMatches", { count: total })
				}),
				tone: "accent",
				card,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("dl", {
					className: "dshe-stats",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshe-stat",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("sheets") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", { children: sheets })]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshe-stat",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("cell") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", { children: cells })]
					})]
				}), matches.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "dshe-empty",
					children: t("noMatches")
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [truncated && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "dshe-note",
					children: t("truncated", {
						count: matches.length,
						total
					})
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dshe-table-wrap",
					role: "region",
					"aria-label": t("find"),
					tabIndex: 0,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("table", {
						className: "dshe-table",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
								scope: "col",
								children: t("sheetCol")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
								scope: "col",
								children: t("cellCol")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
								scope: "col",
								children: t("matchedCol")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
								scope: "col",
								children: t("valueCol")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
								scope: "col",
								children: t("formulaCol")
							})
						] }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tbody", { children: matches.map((match) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
								scope: "row",
								children: match.sheet
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
								className: "dshe-code",
								children: match.cell
							}) }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("mark", {
								className: "dshe-kind",
								children: match.match
							}) }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: match.value }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: match.formula !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
								className: "dshe-new",
								children: match.formula
							}) })
						] }, match.id)) })]
					})
				})] })]
			});
		}
		/** Structured summary for excel_operate / excel_task: no raw JSON dump. */
		function SummaryView({ lines, counts, card }) {
			if (lines.length === 0 && counts.length === 0) return null;
			const first = lines[0];
			const summary = first === void 0 ? counts[0] ?? "" : first.includes(":") ? first.slice(first.indexOf(":") + 1).trim() : first;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(ToolCard, {
				icon: "▤",
				title: t("result"),
				summary,
				card,
				children: [counts.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dl", {
					className: "dshe-stats",
					children: counts.map((entry) => {
						const cut = entry.indexOf(":");
						return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dshe-stat",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: cut > 0 ? entry.slice(0, cut) : entry }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", {
								style: { fontSize: 12 },
								children: cut > 0 ? entry.slice(cut + 1).trim().replace(/[{}"]/g, "") : ""
							})]
						}, entry);
					})
				}), lines.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dl", {
					className: "dshe-kv",
					children: lines.map((entry) => {
						const cut = entry.indexOf(":");
						return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: { display: "contents" },
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: cut > 0 ? entry.slice(0, cut) : t("result") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", { children: cut > 0 ? entry.slice(cut + 1).trim() : entry })]
						}, entry);
					})
				})]
			});
		}
		function asRecord(value) {
			return typeof value === "object" && value !== null ? value : void 0;
		}
		function asNumber(value, fallback = 0) {
			return typeof value === "number" && Number.isFinite(value) ? value : fallback;
		}
		function asText(value) {
			if (value === null || value === void 0) return "";
			if (typeof value === "string") return value;
			if (typeof value === "number" || typeof value === "boolean") return String(value);
			try {
				return JSON.stringify(value);
			} catch {
				return String(value);
			}
		}
		const DTYPE_LABEL_KEYS = {
			string: "dtype_string",
			number: "dtype_number",
			date: "dtype_date",
			boolean: "dtype_boolean",
			mixed: "dtype_mixed",
			empty: "dtype_empty"
		};
		function dtypeLabel(value) {
			return t(typeof value === "string" && DTYPE_LABEL_KEYS[value] || "dtype_unknown");
		}
		/** Dense per-column sample: numeric/date range first, otherwise top values. */
		function columnSample(column) {
			const min = column.min;
			const max = column.max;
			if (typeof min === "number" || typeof max === "number") return `${asText(min)} – ${asText(max)}`;
			const minDate = column.minDate;
			const maxDate = column.maxDate;
			if (typeof minDate === "string" || typeof maxDate === "string") return `${asText(minDate)} – ${asText(maxDate)}`;
			const top = Array.isArray(column.topValues) ? column.topValues.map((entry) => asRecord(entry)?.value).filter((value) => value !== void 0) : [];
			const samples = Array.isArray(column.samples) ? column.samples : [];
			return (top.length > 0 ? top : samples).slice(0, 3).map(asText).filter((value) => value !== "").join(" · ");
		}
		const PROFILE_COLUMN_LIMIT = 24;
		/** Workbook structure: sheet dimensions and a scannable column profile table. */
		function ProfileView({ data, card }) {
			const sheets = (Array.isArray(data.sheets) ? data.sheets : []).map(asRecord).filter((sheet) => sheet !== void 0);
			const first = sheets[0];
			const summary = (first === void 0 ? t("profileEmpty") : t("profileSummary", {
				sheet: asText(first.sheet),
				rows: asNumber(first.rowCount),
				cols: asNumber(first.columnCount),
				formulas: asNumber(first.formulaCells)
			})) + (sheets.length > 1 ? ` · ${t("moreSheets", { count: sheets.length - 1 })}` : "");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ToolCard, {
				icon: "▦",
				title: t("profile"),
				summary,
				badge: sheets.length > 1 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dshe-pill",
					children: t("sheetCount", { count: sheets.length })
				}) : void 0,
				card,
				children: sheets.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "dshe-empty",
					children: t("profileEmpty")
				}) : sheets.map((sheet, sheetIndex) => {
					const sheetName = asText(sheet.sheet);
					const rows = asNumber(sheet.rowCount);
					const cols = asNumber(sheet.columnCount);
					const formulas = asNumber(sheet.formulaCells);
					const headerRow = typeof sheet.headerRow === "number" && sheet.headerRow > 0 ? sheet.headerRow : null;
					const columns = (Array.isArray(sheet.columns) ? sheet.columns : []).map(asRecord).filter((column) => column !== void 0);
					const shown = columns.slice(0, PROFILE_COLUMN_LIMIT);
					const meta = headerRow !== null ? t("profileSheetMeta", {
						rows,
						cols,
						row: headerRow,
						formulas
					}) : t("profileSheetMetaNoHeader", {
						rows,
						cols,
						formulas
					});
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dshe-section",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dshe-section__head",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
									className: "dshe-section__title",
									children: sheetName
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshe-note",
									children: meta
								})]
							}),
							shown.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dshe-empty",
								children: t("profileNoColumns")
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dshe-table-wrap",
								role: "region",
								"aria-label": sheetName,
								tabIndex: 0,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("table", {
									className: "dshe-table",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
											scope: "col",
											children: t("profileCol")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
											scope: "col",
											children: t("profileHeader")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
											scope: "col",
											children: t("profileType")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
											scope: "col",
											children: t("profileNonEmpty")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
											scope: "col",
											children: t("profileMissing")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
											scope: "col",
											children: t("profileUnique")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
											scope: "col",
											children: t("profileSample")
										})
									] }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tbody", { children: shown.map((column, index) => {
										const header = asText(column.header);
										const sample = columnSample(column);
										return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
												scope: "row",
												children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
													className: "dshe-code",
													children: asText(column.column)
												})
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: header === "" ? "—" : header }),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: dtypeLabel(column.dtype) }),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: asNumber(column.nonEmpty) }),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: asNumber(column.missing) }),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("td", { children: [asNumber(column.unique), column.uniqueCapped === true ? "+" : ""] }),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: sample === "" ? "—" : sample })
										] }, `${asText(column.column)}-${index}`);
									}) })]
								})
							}),
							columns.length > PROFILE_COLUMN_LIMIT && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dshe-note",
								children: t("profileMoreColumns", { count: columns.length - PROFILE_COLUMN_LIMIT })
							})
						]
					}, `${sheetName}-${sheetIndex}`);
				})
			});
		}
		const ROLE_LABEL_KEYS = {
			time: "roleTime",
			dimension: "roleDimension",
			measure: "roleMeasure",
			id: "roleId",
			unknown: "roleUnknown"
		};
		function roleLabel(value) {
			return t(typeof value === "string" && ROLE_LABEL_KEYS[value] || "roleUnknown");
		}
		/** Semantic layer: role chips per column, grain, derived metrics and join keys. */
		function SemanticProfileView({ data, card }) {
			const sheets = (Array.isArray(data.sheets) ? data.sheets : []).map(asRecord).filter((sheet) => sheet !== void 0);
			const joinKeys = Array.isArray(data.joinKeys) ? data.joinKeys.map(asRecord).filter((key) => key !== void 0) : [];
			const first = sheets[0];
			let summary = "";
			if (first !== void 0) {
				const measures = (Array.isArray(first.columns) ? first.columns : []).map(asRecord).filter(Boolean).filter((column) => column?.role === "measure").length;
				summary = t("semanticSummary", {
					sheet: asText(first.sheet),
					grain: asText(first.grain) || "—",
					measures
				});
			} else if (typeof data.summary === "string" && data.summary.trim() !== "") summary = data.summary.trim().split(/\r?\n/)[0] ?? "";
			else summary = t("semanticEmpty");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(ToolCard, {
				icon: "◎",
				title: t("semanticProfile"),
				summary,
				badge: sheets.length > 1 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dshe-pill",
					children: t("sheetCount", { count: sheets.length })
				}) : void 0,
				card,
				children: [sheets.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "dshe-empty",
					children: t("semanticEmpty")
				}) : sheets.map((sheet, index) => {
					const sheetName = asText(sheet.sheet);
					const columns = (Array.isArray(sheet.columns) ? sheet.columns : []).map(asRecord).filter((column) => column !== void 0);
					const derived = (Array.isArray(sheet.derivedMetrics) ? sheet.derivedMetrics : []).map(asText).filter((line) => line !== "");
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dshe-section",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dshe-section__head",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
									className: "dshe-section__title",
									children: sheetName
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: "dshe-note",
									children: [
										t("grainLabel"),
										": ",
										asText(sheet.grain) || "—"
									]
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
								className: "dshe-roles",
								children: columns.map((column, columnIndex) => {
									const role = typeof column.role === "string" ? column.role : "unknown";
									const header = asText(column.header);
									return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
										className: `dshe-role dshe-role--${role}`,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "dshe-role__badge",
												children: roleLabel(role)
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "dshe-role__name",
												children: header === "" ? asText(column.column) : header
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: "dshe-role__meta",
												children: [
													asText(column.column),
													" · ",
													dtypeLabel(column.dtype)
												]
											})
										]
									}, `${asText(column.column)}-${columnIndex}`);
								})
							}),
							derived.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dshe-derived",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshe-note",
									children: t("derivedMetrics")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
									className: "dshe-steps",
									children: derived.slice(0, 5).map((line, lineIndex) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: line }, `${line}-${lineIndex}`))
								})]
							})
						]
					}, `${sheetName}-${index}`);
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dshe-derived",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dshe-note",
						children: t("joinKeys")
					}), joinKeys.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dshe-empty",
						children: t("noJoinKeys")
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: "dshe-roles",
						children: joinKeys.map((join, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", {
							className: "dshe-join-key",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("code", {
								className: "dshe-code",
								children: [
									asText(join.left),
									".",
									asText(join.key),
									" → ",
									asText(join.right),
									".",
									asText(join.key)
								]
							})
						}, `${asText(join.left)}-${asText(join.key)}-${index}`))
					})]
				})]
			});
		}
		const ANOMALY_LIMIT = 30;
		/** Formula health scan: anomalies and errors first, with formulas summarized. */
		function ValidationView({ data, card }) {
			const anomalies = (Array.isArray(data.anomalies) ? data.anomalies : []).map(asRecord).filter((entry) => entry !== void 0);
			const errors = (Array.isArray(data.errors) ? data.errors : []).map(asRecord).filter((entry) => entry !== void 0);
			const graph = asRecord(data.dependencyGraph);
			const cycles = Array.isArray(graph?.cycles) ? graph.cycles.filter((cycle) => Array.isArray(cycle) && cycle.length > 0) : [];
			const formulaCount = asNumber(data.formulaCount);
			const errorCount = errors.length;
			const tone = errorCount > 0 ? "error" : anomalies.length > 0 ? "warn" : "success";
			const icon = errorCount > 0 ? "✕" : anomalies.length > 0 ? "▲" : "✓";
			const summary = errorCount > 0 ? t("formulaErrorsSummary", {
				errors: errorCount,
				anomalies: anomalies.length
			}) : anomalies.length > 0 ? t("formulaAnomaliesSummary", { count: anomalies.length }) : t("noFormulaAnomalies");
			const shownAnomalies = anomalies.slice(0, ANOMALY_LIMIT);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(ToolCard, {
				icon,
				title: t("formulaHealth"),
				summary,
				badge: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dshe-pill",
					children: t("formulaCountBadge", { count: formulaCount })
				}),
				tone,
				card,
				children: [
					errors.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: "dshe-issues",
						children: errors.slice(0, 10).map((error, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
							className: "dshe-issue dshe-issue--error",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
								className: "dshe-code",
								children: asText(error.id)
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: asText(error.message) })]
						}, `${asText(error.id)}-${index}`))
					}),
					cycles.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
						className: "dshe-status dshe-status--warn",
						role: "status",
						children: ["⟳ ", t("cyclesFound", { count: cycles.length })]
					}),
					shownAnomalies.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dshe-table-wrap",
						role: "region",
						"aria-label": t("formulaHealth"),
						tabIndex: 0,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("table", {
							className: "dshe-table",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
									scope: "col",
									children: t("cell")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
									scope: "col",
									children: t("result")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
									scope: "col",
									children: t("expectedActual")
								})
							] }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tbody", { children: shownAnomalies.map((anomaly, index) => {
								const expected = asText(anomaly.expected);
								const actual = asText(anomaly.actual);
								return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("th", {
										scope: "row",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
											className: "dshe-code",
											children: asText(anomaly.cell)
										}), typeof anomaly.kind === "string" && anomaly.kind !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dshe-kind",
											children: anomaly.kind
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: asText(anomaly.message) }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: expected === "" && actual === "" ? "—" : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
										expected === "" ? "—" : expected,
										" → ",
										actual === "" ? "—" : actual
									] }) })
								] }, `${asText(anomaly.cell)}-${index}`);
							}) })]
						})
					}),
					anomalies.length > ANOMALY_LIMIT && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dshe-note",
						children: t("moreAnomalies", { count: anomalies.length - ANOMALY_LIMIT })
					}),
					errors.length === 0 && anomalies.length === 0 && cycles.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dshe-empty",
						children: t("noFormulaAnomalies")
					})
				]
			});
		}
		const TRACE_LIMIT = 40;
		function traceSteps(value) {
			if (!Array.isArray(value)) return void 0;
			return value.map((entry) => {
				const step = asRecord(entry);
				return {
					cell: asText(step?.cell),
					depth: asText(step?.depth),
					value: asText(step?.value)
				};
			});
		}
		function TraceSection({ title, steps, truncated, empty }) {
			if (steps === void 0) return null;
			const shown = steps.slice(0, TRACE_LIMIT);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: "dshe-section",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dshe-section__head",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
							className: "dshe-section__title",
							children: title
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshe-pill",
							children: steps.length
						}),
						truncated && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshe-pill dshe-pill--warn",
							children: t("traceDepthTruncated")
						})
					]
				}), steps.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "dshe-empty",
					children: empty
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [steps.length > TRACE_LIMIT && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "dshe-note",
					children: t("traceTruncated", {
						count: shown.length,
						total: steps.length
					})
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
					className: "dshe-trace-list",
					children: shown.map((step, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
						className: "dshe-trace-row",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
								className: "dshe-code",
								children: step.cell
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshe-pill",
								children: t("traceDepth", { depth: step.depth })
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshe-trace-value",
								children: step.value === "" ? "—" : step.value
							})
						]
					}, `${step.cell}-${step.depth}-${index}`))
				})] })]
			});
		}
		/** Dependency trace: origin formula, cycle warning, then upstream/downstream hops. */
		function TraceView({ data, card }) {
			const cell = asText(data.cell) || "?";
			const formula = asText(data.formula);
			const precedents = traceSteps(data.precedents);
			const dependents = traceSteps(data.dependents);
			const cycles = Array.isArray(data.cycles) ? data.cycles.filter((cycle) => Array.isArray(cycle) && cycle.length > 0) : [];
			const up = precedents === void 0 ? "—" : String(precedents.length);
			const down = dependents === void 0 ? "—" : String(dependents.length);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(ToolCard, {
				icon: "⇄",
				title: t("dependencyTrace"),
				summary: t("traceSummary", {
					cell,
					up,
					down
				}),
				badge: cycles.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dshe-pill dshe-pill--warn",
					children: t("cyclesFound", { count: cycles.length })
				}) : void 0,
				tone: cycles.length > 0 ? "warn" : "accent",
				card,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dshe-trace-origin",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dshe-note",
								children: t("originCell")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
								className: "dshe-code",
								children: cell
							}),
							formula !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
								className: "dshe-trace-formula",
								children: formula
							})
						]
					}),
					cycles.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
						className: "dshe-status dshe-status--warn",
						role: "status",
						children: ["⟳ ", t("cyclesFound", { count: cycles.length })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(TraceSection, {
						title: t("precedents"),
						steps: precedents,
						truncated: data.precedentsTruncated === true,
						empty: t("noPrecedents")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(TraceSection, {
						title: t("dependents"),
						steps: dependents,
						truncated: data.dependentsTruncated === true,
						empty: t("noDependents")
					})
				]
			});
		}
		const DIFF_ROW_LIMIT = 100;
		/** Workbook diff: added/removed/changed counts plus a compact cell diff table. */
		function WorkbookDiffView({ data, card }) {
			const entries = (Array.isArray(data.entries) ? data.entries : []).map(asRecord).filter((entry) => entry !== void 0).map((entry) => {
				const kind = entry.kind === "added" || entry.kind === "removed" || entry.kind === "changed" ? entry.kind : "changed";
				return {
					id: asText(entry.id),
					kind,
					oldValue: asText(entry.oldValue),
					newValue: asText(entry.newValue)
				};
			});
			const added = entries.filter((entry) => entry.kind === "added").length;
			const removed = entries.filter((entry) => entry.kind === "removed").length;
			const changed = entries.filter((entry) => entry.kind === "changed").length;
			const summary = entries.length === 0 ? t("diffSame") : t("diffSummary", {
				added,
				removed,
				changed
			});
			const shown = entries.slice(0, DIFF_ROW_LIMIT);
			const kindLabel = (kind) => kind === "added" ? t("kindAdded") : kind === "removed" ? t("kindRemoved") : t("kindChanged");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ToolCard, {
				icon: entries.length === 0 ? "✓" : "≠",
				title: t("workbookDiff"),
				summary,
				badge: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dshe-pill",
					children: t("nDiffs", { count: entries.length })
				}),
				tone: entries.length === 0 ? "success" : "warn",
				card,
				children: entries.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "dshe-empty",
					children: t("workbookDiffEmpty")
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [entries.length > DIFF_ROW_LIMIT && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "dshe-note",
					children: t("moreDiffs", {
						count: shown.length,
						total: entries.length
					})
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dshe-table-wrap",
					role: "region",
					"aria-label": t("workbookDiff"),
					tabIndex: 0,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("table", {
						className: "dshe-table",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
								scope: "col",
								children: t("cell")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
								scope: "col",
								children: t("diffKind")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
								scope: "col",
								children: t("before")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
								scope: "col",
								children: t("after")
							})
						] }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tbody", { children: shown.map((entry, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
								scope: "row",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
									className: "dshe-code",
									children: entry.id
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: `dshe-pill${entry.kind === "added" ? " dshe-pill--success" : entry.kind === "removed" ? " dshe-pill--error" : ""}`,
								children: kindLabel(entry.kind)
							}) }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: entry.oldValue === "" ? "—" : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
								className: "dshe-old",
								children: entry.oldValue
							}) }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: entry.newValue === "" ? "—" : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
								className: "dshe-new",
								children: entry.newValue
							}) })
						] }, `${entry.id}-${entry.kind}-${index}`)) })]
					})
				})] })
			});
		}
		// src/client/index.tsx
		/**
		* dsh-excel-chat browser half: registers per-tool renderers into the keyed
		* `tool.call.toolview` seat, so selecting an excel_* tool row in chat shows a
		* real spreadsheet grid (x-data-spreadsheet) in the right details column
		* instead of raw JSON or a text table.
		*
		* Editing: the grid is live-editable; committing a cell fills the composer
		* draft through `inputActions.setDraft` and submits it, so the agent applies
		* the change via excel_operate.set and re-previews. excel_autofix / excel_task
		* results render as an old→new repair diff. Menu examples and insight advice
		* are one click away from becoming a composer draft.
		*/
		const RESHEET_TOOLS = /* @__PURE__ */ new Set([
			"excel_resheet",
			"excel_review_recovery",
			"excel_recalculate",
			"excel_resheet_export"
		]);
		/** Tools whose settled result is a cell table (excel_read / excel_preview). */
		const TABLE_TOOLS = /* @__PURE__ */ new Set(["excel_read", "excel_preview"]);
		/** Tools whose settled result is a report/summary object. */
		const SUMMARY_TOOLS = /* @__PURE__ */ new Set([
			"excel_insight",
			"excel_operate",
			"excel_autofix",
			"excel_task",
			"excel_menu"
		]);
		/** Tools whose result carries repair diffs (old → new). */
		const DIFF_TOOLS = /* @__PURE__ */ new Set(["excel_autofix", "excel_task"]);
		/** Tools whose settled result is a workbook-wide find match table. */
		const FIND_TOOLS = /* @__PURE__ */ new Set(["excel_find"]);
		/** Workbooks structural profile. */
		const PROFILE_TOOLS = /* @__PURE__ */ new Set(["excel_profile"]);
		/** Semantic column roles and sheet grain. */
		const SEMANTIC_PROFILE_TOOLS = /* @__PURE__ */ new Set(["excel_semantic_profile"]);
		/** Formula health scan. */
		const VALIDATION_TOOLS = /* @__PURE__ */ new Set(["excel_validate_formulas"]);
		/** Dependency trace around one cell. */
		const TRACE_TOOLS = /* @__PURE__ */ new Set(["excel_trace"]);
		/** Cell-level diff between two workbooks. */
		const WORKBOOK_DIFF_TOOLS = /* @__PURE__ */ new Set(["excel_diff_workbook"]);
		const inject = [
			"slots",
			"remote.commands",
			"locale"
		];
		const Spreadsheet = window.x_spreadsheet ?? void 0 ?? xspreadsheet_exports;
		async function runCommand(line, sessionId, phasedView) {
			if (commandsRemote === null) throw new Error(t("commandNotReady"));
			const result = await executeCommand(commandsRemote, line, sessionId, phasedView);
			if (result === void 0 || typeof result.kind !== "string") throw new Error(t("commandUnexpected"));
			return result;
		}
		/** Set once by the client plugin body; used by the toolview for in-place edits. */
		let commandsRemote = null;
		let workbenchConnection;
		function settledText(block) {
			if (!("kind" in block)) return null;
			return block.content.map((item) => item.type === "text" ? item.text : JSON.stringify(item)).join("\n") || null;
		}
		/** Inline viewport height; the fullscreen overlay uses most of the window. */
		const INLINE_VIEW_HEIGHT = 320;
		/**
		* One disclosure per tool call. DSH supplies `useDisclosure` so the host resets
		* expanded cards with the enclosing Turn; when a harness omits it, a local
		* boolean keeps keyboard toggling functional. Grids start collapsed like the
		* host's own tool rows, so the transcript alone stays compact.
		*/
		function useToolCardDisclosure(useHost) {
			const [expanded, setExpanded] = (0, react.useState)(false);
			const host = typeof useHost === "function" ? useHost() : void 0;
			if (host !== void 0) return {
				expanded: host.expanded,
				toggle: host.toggle
			};
			return {
				expanded,
				toggle: () => setExpanded((value) => !value)
			};
		}
		/** Real spreadsheet grid (Excel-like) for excel_read / excel_preview results. */
		function SpreadsheetView({ sheets, editable, onCellEdited }) {
			const ref = (0, react.useRef)(null);
			/** Current inner width of the column; the grid's view.width reads it. */
			const widthRef = (0, react.useRef)(0);
			const [initError, setInitError] = (0, react.useState)(null);
			const [fullscreen, setFullscreen] = (0, react.useState)(false);
			const [viewportTick, setViewportTick] = (0, react.useState)(0);
			/** Our own tabs: the library's bottom bar allows browser-only renames/adds. */
			const [activeIndex, setActiveIndex] = (0, react.useState)(0);
			const currentIndex = Math.max(0, Math.min(activeIndex, sheets.length - 1));
			const visibleSheets = (0, react.useMemo)(() => selectSheet(sheets, currentIndex), [sheets, currentIndex]);
			const layout = (0, react.useMemo)(() => measureSheets(visibleSheets, fullscreen), [visibleSheets, fullscreen]);
			const viewHeight = fullscreen ? Math.max(320, window.innerHeight - 96) : INLINE_VIEW_HEIGHT;
			(0, react.useEffect)(() => {
				if (!fullscreen) return;
				let frame = 0;
				const onResize = () => {
					if (frame !== 0) return;
					frame = requestAnimationFrame(() => {
						frame = 0;
						setViewportTick((tick) => tick + 1);
					});
				};
				const onKeyDown = (event) => {
					if (event.key === "Escape") setFullscreen(false);
				};
				window.addEventListener("resize", onResize);
				window.addEventListener("keydown", onKeyDown);
				return () => {
					if (frame !== 0) cancelAnimationFrame(frame);
					window.removeEventListener("resize", onResize);
					window.removeEventListener("keydown", onKeyDown);
				};
			}, [fullscreen]);
			(0, react.useEffect)(() => {
				const el = ref.current;
				if (el === null) return;
				const focusedBefore = document.activeElement instanceof HTMLElement ? document.activeElement : null;
				let listeners = [];
				let observer = null;
				try {
					widthRef.current = el.clientWidth || document.documentElement.clientWidth;
					const built = captureWindowListeners(() => Spreadsheet(el, {
						mode: editable ? "edit" : "read",
						showToolbar: false,
						showBottomBar: false,
						showGrid: true,
						row: {
							len: layout.rows,
							height: 24
						},
						col: {
							len: layout.cols,
							width: 110
						},
						view: {
							height: () => viewHeight,
							width: () => widthRef.current
						}
					}));
					const ss = built.value;
					listeners = built.listeners;
					ss.loadData(toGridData(visibleSheets));
					if (editable) ss.on("cell-edited", (editedCell, rowIndex, colIndex) => {
						const sheetName = activeSheetName(ss, visibleSheets);
						const text = editedCell && typeof editedCell === "object" ? String(editedCell.text ?? "") : "";
						onCellEdited(`${sheetName ?? visibleSheets[0]?.sheet ?? "Sheet1"}!${columnName(Number(colIndex) + 1)}${Number(rowIndex) + 1}`, text, sheetName);
					});
					scopeGlobalTypingToGrid(listeners, el);
					keepGridFocusInPlace(el);
					observer = new ResizeObserver(() => {
						const width = el.clientWidth;
						if (width <= 0 || width === widthRef.current) return;
						widthRef.current = width;
						ss.sheet?.reload();
					});
					observer.observe(el);
					setInitError(null);
					requestAnimationFrame(() => {
						if (!el.contains(document.activeElement)) return;
						if (focusedBefore !== null && focusedBefore !== document.body && focusedBefore.isConnected) focusedBefore.focus({ preventScroll: true });
						else document.activeElement?.blur();
					});
				} catch (error) {
					setInitError(error instanceof Error ? error.message : String(error));
				}
				return () => {
					if (observer !== null) observer.disconnect();
					removeCapturedListeners(listeners);
					el.innerHTML = "";
				};
			}, [
				visibleSheets,
				editable,
				fullscreen,
				viewportTick,
				layout.rows,
				layout.cols,
				viewHeight
			]);
			const truncationNotice = layout.truncated ? fullscreen ? t("gridTruncatedFull", {
				rows: layout.capRows,
				cols: layout.capCols
			}) : t("gridTruncatedInline", {
				rows: layout.capRows,
				cols: layout.capCols,
				fullRows: FULLSCREEN_RENDER_ROWS,
				fullCols: 500
			}) : null;
			const chrome = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dshe-grid-bar",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dshe-flow",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dshe-pill dshe-pill--accent",
						children: t("sheetCount", { count: sheets.length })
					}), editable && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dshe-pill",
						children: t("editable")
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: "dshe-btn",
					"aria-expanded": fullscreen,
					onClick: () => setFullscreen((value) => !value),
					children: t(fullscreen ? "exitFullscreen" : "fullscreen")
				})]
			});
			const tabs = /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dshe-sheet-tabs",
				role: "tablist",
				"aria-label": t("sheets"),
				children: sheets.map((sheet, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					role: "tab",
					"aria-selected": index === currentIndex,
					className: `dshe-sheet-tab${index === currentIndex ? " dshe-sheet-tab--active" : ""}`,
					onClick: () => setActiveIndex(index),
					children: sheet.sheet
				}, `${index}:${sheet.sheet}`))
			});
			const grid = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				chrome,
				tabs,
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					ref,
					className: `dshe-grid-frame${fullscreen ? "" : " dshe-grid-frame--inline"}`
				}),
				truncationNotice !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
					className: "dshe-status dshe-status--warn",
					role: "status",
					children: ["▲ ", truncationNotice]
				}),
				initError !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
					className: "dshe-status dshe-status--error",
					role: "status",
					children: ["✕ ", t("gridInitFailed", { message: initError })]
				})
			] });
			return fullscreen ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dshe dshe-overlay",
				children: grid
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dshe-grid-shell",
				children: grid
			});
		}
		/** Toolview for one excel_* tool: spreadsheet grid, report card, or fallback. */
		function ExcelToolView(props) {
			const phasedView = "phase" in props && props.phase === "result";
			const { toolName, block, inputActions, openFile } = props;
			const [savedNote, setSavedNote] = (0, react.useState)(null);
			const [dataVersion, setDataVersion] = (0, react.useState)(0);
			const [sheetCounts, setSheetCounts] = (0, react.useState)();
			/** Local display values kept after an in-place edit so undo can restore them. */
			const [overrides, setOverrides] = (0, react.useState)({});
			/** The last in-place edit; `/excel-undo` reverts exactly one edit. */
			const undoTarget = (0, react.useRef)(null);
			const card = useToolCardDisclosure(props.useDisclosure);
			const text = settledText(block);
			/**
			* Parse once per result, not once per render.
			*
			* `JSON.parse` in the render body handed the grid a brand-new `sheets` array
			* on every render of the conversation. The grid's effect keys off that array,
			* so each pass tore the spreadsheet down and rebuilt it; the rebuild forces
			* layout against an emptied card, which resets the surrounding scroll
			* container — the output jumped to the top and then back down, over and over.
			*/
			const parsed = (0, react.useMemo)(() => {
				if (text === null) return null;
				try {
					return JSON.parse(text);
				} catch {
					return null;
				}
			}, [text]);
			(0, react.useEffect)(() => {
				setOverrides({});
			}, [text]);
			const parsedSheets = parsed !== null && typeof parsed === "object" && Array.isArray(parsed.sheets) ? parsed.sheets : null;
			const displaySheets = (0, react.useMemo)(() => parsedSheets === null ? null : applyCellOverrides(parsedSheets, overrides), [parsedSheets, overrides]);
			if (text === null) return toolName === "excel_resheet" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(RecoveringView, {}) : null;
			const canEdit = TABLE_TOOLS.has(toolName) && typeof inputActions?.setDraft === "function";
			const useText = typeof inputActions?.setDraft === "function" ? (value) => inputActions.setDraft(value) : void 0;
			if (RESHEET_TOOLS.has(toolName) && parsed && typeof parsed === "object" && "recoveryId" in parsed) {
				const result = parsed;
				const current = sheetCounts?.recoveryId === result.recoveryId ? sheetCounts : result;
				const summary = (current === result ? t("rsSnapshot") : "") + t("rsSummary", {
					rows: result.rows,
					columns: result.columns,
					count: current.formulas,
					conflicts: current.conflicts
				});
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(ToolCard, {
					title: "ReSheet",
					icon: "▦",
					summary,
					card,
					tone: current.conflicts ? "warn" : "success",
					children: [
						result.timing?.parts && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dshe-note",
							children: t(result.timing.mode === "stitched" ? "rsStitched" : "rsSegments", {
								parts: result.timing.parts,
								calls: result.timing.calls
							})
						}),
						result.outputPath && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							className: "dshe-btn",
							type: "button",
							onClick: () => openFile?.(result.outputPath),
							children: result.outputPath
						}),
						result.previewOnly && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dshe-note",
							children: t("rsPreview")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ReSheetView, {
							id: result.recoveryId,
							openFile,
							onCounts: setSheetCounts,
							run: (payload) => phasedView && workbenchConnection?.rpc?.call ? runWorkbench(workbenchConnection, String(props.sessionId), payload) : runCommand("/excel-resheet " + JSON.stringify(payload), String(props.sessionId), phasedView)
						}, result.recoveryId)
					]
				});
			}
			if (TABLE_TOOLS.has(toolName) && parsed !== null) {
				const value = parsed;
				const tableTitle = toolName === "excel_preview" ? t("excelPreview") : t("excelRead");
				if (Array.isArray(value.sheets) && value.sheets.length > 0) {
					const record = parsed;
					const filePath = record.path ?? (typeof record.previewPath === "string" ? record.previewPath.replace(/\.preview\.html$/i, ".xlsx") : void 0);
					const inPlace = Boolean(filePath && commandsRemote);
					const commitEdit = async (cellId, newValue, sheetName) => {
						if (sheetName === null) {
							setSavedNote({
								kind: "error",
								text: t("sheetMismatch")
							});
							return;
						}
						if (!inPlace || !filePath) {
							if (!newValue) return;
							const instruction = t("setInstruction", {
								cell: cellId,
								value: newValue
							});
							inputActions?.setDraft?.(instruction);
							inputActions?.submit?.();
							return;
						}
						try {
							const result = await runCommand(`/excel-set ${JSON.stringify({
								path: filePath,
								cell: cellId,
								value: newValue
							})}`, String(props.sessionId), phasedView);
							if (result.kind === "success") {
								undoTarget.current = {
									id: cellId,
									previous: findCellText(displaySheets ?? value.sheets ?? [], cellId)
								};
								setSavedNote({
									kind: "success",
									text: t("savedInPlace", { message: result.text ?? `${cellId} = ${newValue}` })
								});
							} else setSavedNote({
								kind: "error",
								text: t("saveFailed", { message: result.text ?? t("unknownError") })
							});
						} catch (error) {
							setSavedNote({
								kind: "error",
								text: t("saveFailed", { message: error instanceof Error ? error.message : String(error) })
							});
						}
					};
					const rollback = async () => {
						if (!filePath || !commandsRemote) return;
						try {
							const result = await runCommand(`/excel-undo ${JSON.stringify({ path: filePath })}`, String(props.sessionId), phasedView);
							if (result.kind === "success") {
								const target = undoTarget.current;
								if (target !== null) {
									setOverrides((current) => ({
										...current,
										[target.id]: target.previous
									}));
									undoTarget.current = null;
								}
								setDataVersion((version) => version + 1);
								setSavedNote({
									kind: "success",
									text: t("rolledBack", { message: result.text ?? "" })
								});
							} else setSavedNote({
								kind: "error",
								text: t("rollbackFailed", { message: result.text ?? t("unknownError") })
							});
						} catch (error) {
							setSavedNote({
								kind: "error",
								text: t("rollbackFailed", { message: error instanceof Error ? error.message : String(error) })
							});
						}
					};
					const firstSheet = value.sheets[0];
					let rows = 0;
					let cols = 0;
					let formulas = 0;
					for (const cell of Array.isArray(firstSheet.cells) ? firstSheet.cells : []) {
						const address = parseCellId(cell.id);
						if (address !== null) {
							rows = Math.max(rows, address.row);
							cols = Math.max(cols, address.col);
						}
						if (cell.formula !== void 0 || cell.type === "formula") formulas += 1;
					}
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(ToolCard, {
						icon: "▦",
						title: tableTitle,
						summary: t("tableSummary", {
							sheet: firstSheet.sheet,
							rows,
							cols,
							formulas
						}),
						badge: value.sheets.length > 1 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dshe-pill",
							children: t("sheetCount", { count: value.sheets.length })
						}) : void 0,
						card,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SpreadsheetView, {
								sheets: displaySheets ?? value.sheets,
								editable: canEdit || inPlace,
								onCellEdited: commitEdit
							}, dataVersion),
							savedNote !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
								className: `dshe-status dshe-status--${savedNote.kind}`,
								role: "status",
								children: [
									savedNote.kind === "success" ? "✓" : "✕",
									" ",
									savedNote.text
								]
							}),
							(canEdit || inPlace) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dshe-grid-bar",
								style: { marginTop: 6 },
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dshe-note",
									children: t(inPlace ? "inPlaceSave" : "inlineSave")
								}), inPlace && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dshe-btn",
									onClick: () => {
										rollback();
									},
									children: t("undo")
								})]
							})
						]
					});
				}
				if (typeof value.markdown === "string") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ToolCard, {
					icon: "▦",
					title: tableTitle,
					summary: t("rawResult"),
					card,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
						className: "dshe-fallback",
						children: value.markdown
					})
				});
			}
			if (DIFF_TOOLS.has(toolName) && parsed !== null && typeof parsed === "object") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DiffView, {
				data: parsed,
				openFile: typeof openFile === "function" ? (path) => openFile(path) : void 0,
				card
			});
			if (toolName === "excel_menu" && parsed !== null && typeof parsed === "object") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MenuView, {
				data: parsed,
				useText,
				card
			});
			if (toolName === "excel_insight" && parsed !== null && typeof parsed === "object") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(InsightView, {
				data: parsed,
				useText,
				card
			});
			if (FIND_TOOLS.has(toolName) && parsed !== null && typeof parsed === "object") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FindView, {
				data: parsed,
				card
			});
			if (PROFILE_TOOLS.has(toolName) && parsed !== null && typeof parsed === "object") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ProfileView, {
				data: parsed,
				card
			});
			if (SEMANTIC_PROFILE_TOOLS.has(toolName) && parsed !== null && typeof parsed === "object") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SemanticProfileView, {
				data: parsed,
				card
			});
			if (VALIDATION_TOOLS.has(toolName) && parsed !== null && typeof parsed === "object") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ValidationView, {
				data: parsed,
				card
			});
			if (TRACE_TOOLS.has(toolName) && parsed !== null && typeof parsed === "object") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TraceView, {
				data: parsed,
				card
			});
			if (WORKBOOK_DIFF_TOOLS.has(toolName) && parsed !== null && typeof parsed === "object") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkbookDiffView, {
				data: parsed,
				card
			});
			if (SUMMARY_TOOLS.has(toolName) && parsed !== null && typeof parsed === "object") {
				const record = parsed;
				const lines = [
					"message",
					"summary",
					"outputPath",
					"repairedPath"
				].filter((key) => typeof record[key] === "string").map((key) => `${key}: ${String(record[key])}`);
				const counts = ["before", "after"].filter((key) => record[key] && typeof record[key] === "object").map((key) => `${key}: ${JSON.stringify(record[key])}`);
				const summary = /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SummaryView, {
					lines,
					counts,
					card
				});
				if (summary !== null) return summary;
			}
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ToolCard, {
				icon: "▤",
				title: t("rawResult"),
				summary: toolName,
				card,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
					className: "dshe-fallback",
					children: text
				})
			});
		}
		/** Client plugin body: register the excel_* toolviews into the details column. */
		function apply(ctx) {
			workbenchConnection = ctx.get("connection");
			commandsRemote = ctx.get("remote.commands") ?? null;
			if (ctx.locale !== void 0) {
				const locale = ctx.locale;
				ctx.effect(() => locale.register(LOCALE_NS, "zh", LOCALE_DICTS.zh), `${LOCALE_NS}: zh`);
				ctx.effect(() => locale.register(LOCALE_NS, "en", LOCALE_DICTS.en), `${LOCALE_NS}: en`);
				setTranslator(locale.bind(LOCALE_NS));
				ctx.effect(() => () => setTranslator(), `${LOCALE_NS}: unbind`);
			} else setTranslator();
			const sheets = document.createElement("style");
			sheets.dataset.plugin = "dsh-excel-chat";
			sheets.textContent = _css_7c2228508ed6_default;
			document.head.appendChild(sheets);
			const views = document.createElement("style");
			views.dataset.plugin = "dsh-excel-chat-views";
			views.textContent = TOOLVIEW_CSS + _css_feca06c5a2fa_default;
			document.head.appendChild(views);
			ctx.effect(() => () => {
				sheets.remove();
				views.remove();
			}, "dsh-excel-chat: styles");
			for (const tool of [
				...RESHEET_TOOLS,
				...TABLE_TOOLS,
				...SUMMARY_TOOLS,
				...FIND_TOOLS,
				...PROFILE_TOOLS,
				...SEMANTIC_PROFILE_TOOLS,
				...VALIDATION_TOOLS,
				...TRACE_TOOLS,
				...WORKBOOK_DIFF_TOOLS
			]) ctx.effect(() => ctx.slots.inject("tool.call.toolview", () => ctx.slots.register({
				name: "tool.call.toolview",
				key: tool
			}, ExcelToolView)), `dsh-excel-chat: toolview ${tool}`);
		}
		exports.ExcelToolView = ExcelToolView;
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map