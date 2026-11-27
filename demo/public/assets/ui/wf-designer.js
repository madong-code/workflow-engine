/**
 * wf-designer.js —— visual-flow 组件直挂工具（对齐 webman-wf 的 wf-flow-designer-boot 模式）
 *
 * demo 不再用 iframe 承载设计器：按需加载 Vue / visual-flow UMD / 节点面板，
 * 然后把 <visual-flow> 直接挂载到宿主 DOM，避免 iframe 二次加载与 postMessage 往返。
 *
 * 用法：
 *   const bridge = WfDesignerKit.create(el, {
 *     mode: 'dingtalk', viewer: false, graph: {}, highLight: {},
 *     interactive: true, onSave: function (data) {}, onReady: function (bridge) {}
 *   });
 *   bridge.setGraph(data); bridge.setMode('canvas'); bridge.setHighlight(h); bridge.destroy();
 */
window.WfDesignerKit = (function () {
  'use strict';

  var VENDOR = '/assets/ui/vendor/';
  var assetsPromise = null;

  function loadCss(href) {
    if (document.querySelector('link[href="' + href + '"]')) return;
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = function () { reject(new Error('failed to load ' + src)); };
      document.head.appendChild(s);
    });
  }

  function injectStyle() {
    if (document.getElementById('wf-designer-kit-style')) return;
    var css = '.wf-designer-root{width:100%;height:100%;}'
      + '.wf-designer-root .visual-flow,.wf-designer-root .flow-container{width:100%;height:100%;}';
    var s = document.createElement('style');
    s.id = 'wf-designer-kit-style';
    s.textContent = css;
    document.head.appendChild(s);
  }

  function ensureAssets() {
    if (assetsPromise) return assetsPromise;
    assetsPromise = (async function () {
      loadCss(VENDOR + 'style.css');
      if (!window.Vue) await loadScript(VENDOR + 'vue.global.prod.js');
      if (!window.vue && window.Vue) window.vue = window.Vue;
      if (!window.FlowDesigner) await loadScript(VENDOR + 'visual-flow.umd.cjs');
      if (!window.WfFlowNodePanel) await loadScript(VENDOR + 'wf-flow-node-panel.js');
      injectStyle();
    })();
    return assetsPromise;
  }

  function create(el, opts) {
    opts = opts || {};
    var state = {
      graph: opts.graph && typeof opts.graph === 'object' ? opts.graph : {},
      mode: opts.mode === 'canvas' ? 'canvas' : 'dingtalk',
      viewer: !!opts.viewer,
      highLight: opts.highLight && typeof opts.highLight === 'object' ? opts.highLight : {}
    };
    var refs = null;
    var app = null;
    var destroyed = false;

    var bridge = {
      setGraph: function (g) {
        state.graph = g && typeof g === 'object' ? g : {};
        if (refs) refs.graph.value = state.graph;
      },
      setMode: function (m) {
        state.mode = m === 'canvas' ? 'canvas' : 'dingtalk';
        if (refs) refs.mode.value = state.mode;
      },
      setViewer: function (v) {
        state.viewer = !!v;
        if (refs) refs.viewer.value = state.viewer;
      },
      setHighlight: function (h) {
        state.highLight = h && typeof h === 'object' ? h : {};
        if (refs) refs.highLight.value = state.highLight;
      },
      destroy: function () {
        destroyed = true;
        if (app) app.unmount();
        app = null;
        refs = null;
      }
    };

    ensureAssets().then(function () {
      if (destroyed) return;
      var Vue = window.Vue;
      var graph = Vue.ref(state.graph);
      var mode = Vue.ref(state.mode);
      var viewer = Vue.ref(state.viewer);
      var highLight = Vue.ref(state.highLight);
      var panelVisible = Vue.ref(false);
      var panelNode = Vue.ref(null);
      var panelLf = Vue.ref(null);
      var lastClick = {key: '', ts: 0};

      function onPanelOpen(payload) {
        if (viewer.value || opts.interactive === false || !payload || !payload.data) return;
        var data = payload.data;
        var key = String(data.id || '') + ':' + String(data.type || '');
        var now = Date.now();
        if (key === lastClick.key && now - lastClick.ts < 80) return;
        lastClick = {key: key, ts: now};
        panelNode.value = data;
        panelLf.value = payload.lf || null;
        panelVisible.value = true;
      }

      function onPanelConfirm(payload) {
        var lf = panelLf.value;
        if (!lf || !payload || !payload.id) {
          panelVisible.value = false;
          return;
        }
        try {
          var patch = payload.properties || {};
          if (payload.text && typeof lf.updateText === 'function') lf.updateText(payload.id, payload.text);
          if (Object.keys(patch).length && typeof lf.setProperties === 'function') lf.setProperties(payload.id, patch);
        } catch (e) {
          console.error('[WfDesignerKit] node panel confirm failed', e);
        }
        panelVisible.value = false;
      }

      function onSave(data) {
        if (typeof opts.onSave === 'function') opts.onSave(data);
      }

      app = Vue.createApp({
        setup: function () {
          return {
            graph: graph, mode: mode, viewer: viewer, highLight: highLight,
            panelVisible: panelVisible, panelNode: panelNode, panelLf: panelLf,
            onNodeClick: onPanelOpen, onEdgeClick: onPanelOpen, onPanelConfirm: onPanelConfirm,
            onInit: function () {}, onSave: onSave
          };
        },
        template: '<div class="wf-designer-root">'
          + `<visual-flow :key="viewer + '-' + mode" :value="graph" :mode="mode" :viewer="viewer"`
          + ' :high-light="highLight" :init-dnd-panel="!viewer"'
          + ' :node-click="onNodeClick" :edge-click="onEdgeClick"'
          + ' @on-init="onInit" @on-save="onSave" @node-click="onNodeClick" @edge-click="onEdgeClick"></visual-flow>'
          + '<wf-node-panel v-if="!viewer" :visible="panelVisible" :node="panelNode" :lf="panelLf"'
          + ' @confirm="onPanelConfirm" @update:visible="panelVisible = $event"></wf-node-panel>'
          + '</div>'
      });
      app.use(window.FlowDesigner.default);
      if (window.WfFlowNodePanel) app.component('wf-node-panel', window.WfFlowNodePanel);
      app.mount(el);
      refs = {graph: graph, mode: mode, viewer: viewer, highLight: highLight};
      if (typeof opts.onReady === 'function') opts.onReady(bridge);
    }).catch(function (err) {
      console.error('[WfDesignerKit] init failed', err);
      if (typeof opts.onError === 'function') opts.onError(err);
    });

    return bridge;
  }

  return { create: create, ensureAssets: ensureAssets };
})();
