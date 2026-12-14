/**
 * Built-ins missing from Chrome 83 (Android 11 ZC-356 browser / WebView) that
 * Next's own polyfill-module does not cover. Inline ES5, runs before any chunk.
 * `String.prototype.replaceAll` (Chrome 85) crashed tarot's i18n formatting.
 */
export const LEGACY_BUILTINS_SCRIPT = `(function(){try{if(!String.prototype.replaceAll){Object.defineProperty(String.prototype,"replaceAll",{configurable:true,writable:true,value:function(p,r){if(p instanceof RegExp){if(!p.global)throw new TypeError("replaceAll must be called with a global RegExp");return this.replace(p,r)}return this.replace(new RegExp(String(p).replace(/[.*+?^\${}()|[\\]\\\\]/g,"\\\\$&"),"g"),r)}})}}catch(e){}})();`;
