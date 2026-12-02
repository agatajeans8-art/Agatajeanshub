/* @ds-bundle: {"format":4,"namespace":"ALLEFitnessDesignSystem_e66b24","components":[{"name":"Button","sourcePath":"components/actions/Button.jsx"},{"name":"IconButton","sourcePath":"components/actions/IconButton.jsx"},{"name":"AreaChart","sourcePath":"components/data/AreaChart.jsx"},{"name":"BarChart","sourcePath":"components/data/BarChart.jsx"},{"name":"DataTable","sourcePath":"components/data/DataTable.jsx"},{"name":"DonutChart","sourcePath":"components/data/DonutChart.jsx"},{"name":"Avatar","sourcePath":"components/display/Avatar.jsx"},{"name":"Badge","sourcePath":"components/display/Badge.jsx"},{"name":"Card","sourcePath":"components/display/Card.jsx"},{"name":"DotMeter","sourcePath":"components/display/DotMeter.jsx"},{"name":"HeroCard","sourcePath":"components/display/HeroCard.jsx"},{"name":"ProgressBar","sourcePath":"components/display/ProgressBar.jsx"},{"name":"StatCard","sourcePath":"components/display/StatCard.jsx"},{"name":"Tag","sourcePath":"components/display/Tag.jsx"},{"name":"Dialog","sourcePath":"components/feedback/Dialog.jsx"},{"name":"Toast","sourcePath":"components/feedback/Toast.jsx"},{"name":"Tooltip","sourcePath":"components/feedback/Tooltip.jsx"},{"name":"Checkbox","sourcePath":"components/forms/Checkbox.jsx"},{"name":"Input","sourcePath":"components/forms/Input.jsx"},{"name":"Kbd","sourcePath":"components/forms/Kbd.jsx"},{"name":"Radio","sourcePath":"components/forms/Radio.jsx"},{"name":"SearchInput","sourcePath":"components/forms/SearchInput.jsx"},{"name":"Select","sourcePath":"components/forms/Select.jsx"},{"name":"Switch","sourcePath":"components/forms/Switch.jsx"},{"name":"Icon","sourcePath":"components/icons/Icon.jsx"},{"name":"Menu","sourcePath":"components/navigation/Menu.jsx"},{"name":"NavItem","sourcePath":"components/navigation/NavItem.jsx"},{"name":"SegmentedControl","sourcePath":"components/navigation/SegmentedControl.jsx"},{"name":"Tabs","sourcePath":"components/navigation/Tabs.jsx"}],"sourceHashes":{"components/actions/Button.jsx":"df9aaabd745f","components/actions/IconButton.jsx":"9fbdf6da9d49","components/data/AreaChart.jsx":"1e3be453b952","components/data/BarChart.jsx":"4ce15d072ee9","components/data/DataTable.jsx":"76ea516bcb32","components/data/DonutChart.jsx":"d88abb8445a8","components/display/Avatar.jsx":"fc6b0d436c4b","components/display/Badge.jsx":"d28464a30d39","components/display/Card.jsx":"5da8626e9182","components/display/DotMeter.jsx":"5664ae49fef5","components/display/HeroCard.jsx":"0f0cbdc0f514","components/display/ProgressBar.jsx":"b26acafd0f7f","components/display/StatCard.jsx":"bd8a78268995","components/display/Tag.jsx":"93bbd4b7e62c","components/feedback/Dialog.jsx":"2a5c7d677d6e","components/feedback/Toast.jsx":"3a33ccf5c8a0","components/feedback/Tooltip.jsx":"4955342c2978","components/forms/Checkbox.jsx":"ae80a19a6069","components/forms/Input.jsx":"a2956201d825","components/forms/Kbd.jsx":"902c35112151","components/forms/Radio.jsx":"63811011334b","components/forms/SearchInput.jsx":"c820d464f1d0","components/forms/Select.jsx":"b978ac881dc6","components/forms/Switch.jsx":"89f7d3645f79","components/icons/Icon.jsx":"5746551cd3cb","components/navigation/Menu.jsx":"0980e5f3886a","components/navigation/NavItem.jsx":"c4fe4209f9f4","components/navigation/SegmentedControl.jsx":"e21087999a53","components/navigation/Tabs.jsx":"669fcb288ce9","ui_kits/adm-desktop/App.jsx":"17e87962334d","ui_kits/adm-desktop/DashboardScreen.jsx":"fca3f64de9ec","ui_kits/adm-desktop/EstoqueScreen.jsx":"507c7f77c117","ui_kits/adm-desktop/FinanceiroScreen.jsx":"e3fbd7290da1","ui_kits/adm-desktop/MarketingScreen.jsx":"941fc4b2c208","ui_kits/adm-desktop/RHScreen.jsx":"7748d3b06e46","ui_kits/adm-desktop/Shell.jsx":"fe0b70d774fa","ui_kits/adm-desktop/VendasScreen.jsx":"5bf1bb6a6c32","ui_kits/adm-desktop/data.jsx":"35c180b80279","ui_kits/adm-mobile/MobileApp.jsx":"a94294b437a7","ui_kits/adm-mobile/MobileScreens.jsx":"b4447eb99d0b","ui_kits/adm-mobile/ios-frame.jsx":"24642b887be3"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.ALLEFitnessDesignSystem_e66b24 = window.ALLEFitnessDesignSystem_e66b24 || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// components/data/AreaChart.jsx
try { (() => {
function smooth(pts) {
  if (pts.length < 2) return '';
  let d = 'M' + pts[0][0] + ',' + pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i],
      p1 = pts[i],
      p2 = pts[i + 1],
      p3 = pts[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6,
      c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6,
      c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ' C' + c1x + ',' + c1y + ' ' + c2x + ',' + c2y + ' ' + p2[0] + ',' + p2[1];
  }
  return d;
}
function AreaChart({
  data = [],
  labels = [],
  height = 180,
  color = 'var(--neutral-950)',
  lineColor = 'var(--neutral-950)',
  formatY = v => v,
  formatValue,
  yTicks = 4,
  highlightIndex,
  style
}) {
  const [hov, setHov] = React.useState(null);
  const gid = 'ag' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const W = 1000,
    H = 300;
  const max = Math.max(...data, 1) * 1.1,
    min = 0;
  const pts = data.map((v, i) => [data.length === 1 ? W / 2 : i / (data.length - 1) * W, H - (v - min) / (max - min) * H]);
  const line = smooth(pts);
  const area = line + ' L' + W + ',' + H + ' L0,' + H + ' Z';
  const ticks = Array.from({
    length: yTicks + 1
  }).map((_, i) => max / yTicks * i);
  const a = hov !== null ? hov : highlightIndex;
  const fv = formatValue || formatY;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      minWidth: 0,
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      width: 40,
      height,
      flex: 'none'
    }
  }, ticks.map((t, i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    style: {
      position: 'absolute',
      right: 0,
      bottom: t / max * 100 + '%',
      transform: 'translateY(50%)',
      font: '400 11px/1 var(--font-ui)',
      color: 'var(--chart-axis)',
      whiteSpace: 'nowrap'
    }
  }, formatY(Math.round(t))))), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      height
    },
    onMouseLeave: () => setHov(null)
  }, ticks.map((t, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: t / max * 100 + '%',
      borderTop: '1px dashed var(--chart-grid)'
    }
  })), /*#__PURE__*/React.createElement("svg", {
    viewBox: '0 0 ' + W + ' ' + H,
    preserveAspectRatio: "none",
    width: "100%",
    height: "100%",
    style: {
      position: 'absolute',
      inset: 0,
      overflow: 'visible'
    }
  }, /*#__PURE__*/React.createElement("defs", null, /*#__PURE__*/React.createElement("linearGradient", {
    id: gid,
    x1: "0",
    y1: "0",
    x2: "0",
    y2: "1"
  }, /*#__PURE__*/React.createElement("stop", {
    offset: "0%",
    style: {
      stopColor: color,
      stopOpacity: 0.2
    }
  }), /*#__PURE__*/React.createElement("stop", {
    offset: "100%",
    style: {
      stopColor: color,
      stopOpacity: 0
    }
  }))), /*#__PURE__*/React.createElement("path", {
    d: area,
    fill: 'url(#' + gid + ')'
  }), /*#__PURE__*/React.createElement("path", {
    d: line,
    fill: "none",
    stroke: lineColor,
    strokeWidth: "2",
    vectorEffect: "non-scaling-stroke",
    strokeLinecap: "round"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      display: 'flex'
    }
  }, data.map((_, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    onMouseEnter: () => setHov(i),
    style: {
      flex: 1
    }
  }))), a !== null && a !== undefined && pts[a] && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: pts[a][0] / W * 100 + '%',
      top: pts[a][1] / H * 100 + '%',
      bottom: 0,
      borderLeft: '1px dashed var(--neutral-400)',
      pointerEvents: 'none'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: pts[a][0] / W * 100 + '%',
      top: pts[a][1] / H * 100 + '%',
      width: 12,
      height: 12,
      marginLeft: -6,
      marginTop: -6,
      borderRadius: 99,
      background: lineColor,
      boxShadow: '0 0 0 3px var(--neutral-0), 0 0 0 4px var(--neutral-300)',
      pointerEvents: 'none'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: pts[a][0] / W * 100 + '%',
      top: pts[a][1] / H * 100 + '%',
      transform: 'translate(' + (a > data.length * 0.7 ? 'calc(-100% - 12px)' : '12px') + ', -50%)',
      padding: '8px 10px',
      background: 'var(--surface-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-sm)',
      boxShadow: 'var(--shadow-md)',
      whiteSpace: 'nowrap',
      pointerEvents: 'none',
      zIndex: 2
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 11px/1 var(--font-ui)',
      color: 'var(--text-secondary)'
    }
  }, labels[a]), /*#__PURE__*/React.createElement("div", {
    style: {
      font: '600 14px/1.2 var(--font-display)',
      color: 'var(--text-primary)',
      marginTop: 4
    }
  }, fv(data[a]))))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      marginTop: 8
    }
  }, labels.map((l, i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    style: {
      font: '400 11px/1 var(--font-ui)',
      color: a === i ? 'var(--text-primary)' : 'var(--chart-axis)'
    }
  }, l)))));
}
Object.assign(__ds_scope, { AreaChart });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/AreaChart.jsx", error: String((e && e.message) || e) }); }

// components/data/BarChart.jsx
try { (() => {
function BarChart({
  data = [],
  series = [],
  height = 200,
  mode = 'stacked',
  yTicks,
  formatY = v => v,
  formatValue,
  barWidth = 18,
  highlightIndex,
  showLegend = true,
  style
}) {
  const [hov, setHov] = React.useState(null);
  const totals = data.map(d => mode === 'stacked' ? series.reduce((s, se) => s + (+d[se.key] || 0), 0) : Math.max(...series.map(se => +d[se.key] || 0)));
  const max = Math.max(1, ...totals);
  const ticks = yTicks || [0, 0.25, 0.5, 0.75, 1].map(f => Math.round(max * f));
  const top = Math.max(max, ticks[ticks.length - 1]);
  const active = hov !== null ? hov : highlightIndex;
  const dim = hov !== null;
  const fv = formatValue || formatY;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 12,
      minWidth: 0,
      ...style
    }
  }, showLegend && series.length > 1 && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 16,
      justifyContent: 'flex-end'
    }
  }, series.map(s => /*#__PURE__*/React.createElement("span", {
    key: s.key,
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      font: '500 12px/1 var(--font-ui)',
      color: 'var(--text-primary)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 8,
      height: 8,
      borderRadius: 2,
      background: s.color
    }
  }), s.label))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      width: 36,
      height,
      flex: 'none'
    }
  }, ticks.map(t => /*#__PURE__*/React.createElement("span", {
    key: t,
    style: {
      position: 'absolute',
      right: 0,
      bottom: t / top * 100 + '%',
      transform: 'translateY(50%)',
      font: '400 11px/1 var(--font-ui)',
      color: 'var(--chart-axis)',
      whiteSpace: 'nowrap'
    }
  }, formatY(t)))), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      height
    }
  }, ticks.map(t => /*#__PURE__*/React.createElement("div", {
    key: t,
    style: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: t / top * 100 + '%',
      borderTop: '1px dashed var(--chart-grid)'
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'space-around'
    }
  }, data.map((d, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    onMouseEnter: () => setHov(i),
    onMouseLeave: () => setHov(null),
    style: {
      position: 'relative',
      height: '100%',
      flex: 1,
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'center',
      cursor: 'default'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: mode === 'stacked' ? 'column' : 'row',
      alignItems: 'flex-end',
      gap: 3,
      height: '100%',
      justifyContent: 'flex-end',
      opacity: dim && hov !== i ? 0.5 : 1,
      transition: 'opacity var(--dur-base) var(--ease-out)'
    }
  }, series.map(s => {
    const v = +d[s.key] || 0;
    return /*#__PURE__*/React.createElement("div", {
      key: s.key,
      style: {
        width: mode === 'stacked' ? barWidth : Math.max(6, barWidth / series.length),
        height: 'calc(' + v / top * 100 + '% - ' + (mode === 'stacked' ? 3 : 0) + 'px)',
        minHeight: v > 0 ? 4 : 0,
        background: s.color,
        borderRadius: 5,
        transition: 'height var(--dur-slow) var(--ease-out)'
      }
    });
  })), active === i && /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 'min(calc(' + totals[i] / top * 100 + '% - 24px), calc(100% - 64px))',
      left: i > data.length / 2 ? 'auto' : 'calc(50% + ' + (barWidth / 2 + 8) + 'px)',
      right: i > data.length / 2 ? 'calc(50% + ' + (barWidth / 2 + 8) + 'px)' : 'auto',
      zIndex: 2,
      padding: '8px 10px',
      background: 'var(--surface-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-sm)',
      boxShadow: 'var(--shadow-md)',
      whiteSpace: 'nowrap',
      pointerEvents: 'none'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: '500 11px/1 var(--font-ui)',
      color: 'var(--text-secondary)',
      marginBottom: 6
    }
  }, d.label), series.map(s => /*#__PURE__*/React.createElement("div", {
    key: s.key,
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      gap: 14,
      font: '400 11px/1.5 var(--font-ui)',
      color: 'var(--text-secondary)'
    }
  }, /*#__PURE__*/React.createElement("span", null, s.label), /*#__PURE__*/React.createElement("b", {
    style: {
      fontWeight: 600,
      color: 'var(--text-primary)'
    }
  }, fv(+d[s.key] || 0))))))))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-around',
      marginTop: 8
    }
  }, data.map((d, i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    style: {
      flex: 1,
      textAlign: 'center',
      font: '400 11px/1 var(--font-ui)',
      color: active === i ? 'var(--text-primary)' : 'var(--chart-axis)'
    }
  }, d.label))))));
}
Object.assign(__ds_scope, { BarChart });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/BarChart.jsx", error: String((e && e.message) || e) }); }

// components/data/DonutChart.jsx
try { (() => {
function DonutChart({
  segments = [],
  size = 160,
  thickness = 18,
  gap = 2,
  centerLabel,
  centerValue,
  style
}) {
  const r = (size - thickness) / 2;
  const C = 2 * Math.PI * r;
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  let acc = 0;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      width: size,
      height: size,
      flex: 'none',
      ...style
    }
  }, /*#__PURE__*/React.createElement("svg", {
    width: size,
    height: size,
    viewBox: '0 0 ' + size + ' ' + size,
    style: {
      transform: 'rotate(-90deg)',
      display: 'block'
    }
  }, /*#__PURE__*/React.createElement("circle", {
    cx: size / 2,
    cy: size / 2,
    r: r,
    fill: "none",
    stroke: "var(--neutral-100)",
    strokeWidth: thickness
  }), segments.map((s, i) => {
    const len = Math.max(0, s.value / total * C - gap);
    const el = /*#__PURE__*/React.createElement("circle", {
      key: i,
      cx: size / 2,
      cy: size / 2,
      r: r,
      fill: "none",
      stroke: s.color,
      strokeWidth: thickness,
      strokeDasharray: len + ' ' + (C - len),
      strokeDashoffset: -acc,
      style: {
        transition: 'stroke-dasharray var(--dur-slow) var(--ease-out)'
      }
    });
    acc += s.value / total * C;
    return el;
  })), (centerLabel || centerValue) && /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: thickness,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center'
    }
  }, centerLabel && /*#__PURE__*/React.createElement("span", {
    style: {
      font: '400 11px/1.2 var(--font-ui)',
      color: 'var(--text-secondary)'
    }
  }, centerLabel), centerValue && /*#__PURE__*/React.createElement("span", {
    style: {
      font: '500 ' + Math.round(size * 0.13) + 'px/1.1 var(--font-display)',
      letterSpacing: '-0.02em',
      color: 'var(--text-primary)',
      marginTop: 2
    }
  }, centerValue)));
}
Object.assign(__ds_scope, { DonutChart });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/DonutChart.jsx", error: String((e && e.message) || e) }); }

// components/display/Avatar.jsx
try { (() => {
function Avatar({
  src,
  name = '',
  size = 32,
  status,
  ring,
  style
}) {
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map(s => s[0]).join('').toUpperCase();
  const sc = {
    online: 'var(--green-500)',
    away: 'var(--amber-500)',
    offline: 'var(--neutral-300)'
  }[status];
  return /*#__PURE__*/React.createElement("span", {
    title: name,
    style: {
      position: 'relative',
      display: 'inline-flex',
      width: size,
      height: size,
      flex: 'none',
      ...style
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: '100%',
      height: '100%',
      borderRadius: 99,
      overflow: 'hidden',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--neutral-150)',
      color: 'var(--neutral-950)',
      font: '600 ' + Math.round(size * 0.38) + 'px/1 var(--font-ui)',
      boxShadow: ring ? '0 0 0 2px var(--neutral-0)' : 'none'
    }
  }, src ? /*#__PURE__*/React.createElement("img", {
    src: src,
    alt: name,
    style: {
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    }
  }) : initials), sc && /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      right: 0,
      bottom: 0,
      width: Math.max(8, size * 0.28),
      height: Math.max(8, size * 0.28),
      borderRadius: 99,
      background: sc,
      boxShadow: '0 0 0 2px var(--neutral-0)'
    }
  }));
}
Object.assign(__ds_scope, { Avatar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Avatar.jsx", error: String((e && e.message) || e) }); }

// components/display/Card.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const V = {
  default: {
    background: 'var(--surface-card)',
    border: '1px solid var(--border-subtle)',
    boxShadow: 'var(--shadow-xs)',
    color: 'var(--text-primary)',
    radius: 'var(--radius-card)'
  },
  sunken: {
    background: 'var(--surface-sunken)',
    border: '1px solid transparent',
    boxShadow: 'none',
    color: 'var(--text-primary)',
    radius: 'var(--radius-card)'
  },
  outline: {
    background: 'transparent',
    border: '1px solid var(--border-default)',
    boxShadow: 'none',
    color: 'var(--text-primary)',
    radius: 'var(--radius-card)'
  },
  inverse: {
    background: 'var(--surface-inverse)',
    border: '1px solid transparent',
    boxShadow: 'none',
    color: 'var(--text-inverse)',
    radius: 'var(--radius-card)'
  },
  frost: {
    background: 'var(--gradient-frost)',
    border: '1px solid rgba(255,255,255,.7)',
    boxShadow: 'var(--shadow-inset-frost)',
    color: 'var(--text-primary)',
    radius: 'var(--radius-showcase)'
  },
  glass: {
    background: 'var(--glass-bg)',
    border: '1px solid var(--glass-border)',
    boxShadow: 'var(--shadow-glass)',
    color: 'var(--text-primary)',
    radius: 'var(--radius-card)',
    blur: true
  }
};
function Card({
  title,
  subtitle,
  action,
  children,
  variant = 'default',
  padding = 20,
  style,
  bodyStyle,
  ...rest
}) {
  const v = V[variant] || V.default;
  return /*#__PURE__*/React.createElement("section", _extends({
    style: {
      background: v.background,
      border: v.border,
      boxShadow: v.boxShadow,
      color: v.color,
      borderRadius: v.radius,
      backdropFilter: v.blur ? 'var(--glass-blur)' : undefined,
      WebkitBackdropFilter: v.blur ? 'var(--glass-blur)' : undefined,
      padding,
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: 16,
      ...style
    }
  }, rest), (title || action) && /*#__PURE__*/React.createElement("header", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      minHeight: 32
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      minWidth: 0
    }
  }, title && /*#__PURE__*/React.createElement("h3", {
    style: {
      margin: 0,
      font: 'var(--type-card-title)',
      color: 'inherit'
    }
  }, title), subtitle && /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-caption)',
      color: variant === 'inverse' ? 'var(--neutral-400)' : 'var(--text-secondary)',
      marginTop: 2
    }
  }, subtitle)), action && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      flex: 'none'
    }
  }, action)), children !== undefined && /*#__PURE__*/React.createElement("div", {
    style: {
      minWidth: 0,
      ...bodyStyle
    }
  }, children));
}
Object.assign(__ds_scope, { Card });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Card.jsx", error: String((e && e.message) || e) }); }

// components/display/DotMeter.jsx
try { (() => {
function DotMeter({
  value = 0,
  total = 10,
  tone = 'ink',
  size = 20,
  style
}) {
  const ok = tone === 'success' || tone === 'lime';
  const ring = ok ? 'var(--green-600)' : 'var(--neutral-950)';
  const fill = ok ? 'var(--green-400)' : 'var(--neutral-950)';
  return /*#__PURE__*/React.createElement("div", {
    role: "meter",
    "aria-valuenow": value,
    "aria-valuemax": total,
    style: {
      display: 'flex',
      gap: Math.round(size * 0.2),
      ...style
    }
  }, Array.from({
    length: total
  }).map((_, i) => {
    const on = i < Math.round(value);
    return /*#__PURE__*/React.createElement("span", {
      key: i,
      style: {
        width: size,
        height: size,
        borderRadius: 99,
        flex: 'none',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '2px solid ' + (on ? ring : 'var(--neutral-200)'),
        background: 'var(--neutral-0)'
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        width: '62%',
        height: '62%',
        borderRadius: 99,
        background: on ? fill : 'var(--neutral-0)',
        boxShadow: on ? 'none' : 'inset 0 0 0 1px var(--neutral-200)'
      }
    }));
  }));
}
Object.assign(__ds_scope, { DotMeter });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/DotMeter.jsx", error: String((e && e.message) || e) }); }

// components/display/ProgressBar.jsx
try { (() => {
function ProgressBar({
  value = 0,
  max = 100,
  variant = 'ink',
  height = 8,
  label,
  valueLabel,
  style
}) {
  const pct = Math.max(0, Math.min(100, value / max * 100));
  const head = (label || valueLabel) && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      gap: 8,
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--type-caption)',
      color: 'var(--text-secondary)'
    }
  }, label), /*#__PURE__*/React.createElement("span", {
    style: {
      font: '600 13px/1 var(--font-ui)',
      color: 'var(--text-primary)'
    }
  }, valueLabel !== undefined ? valueLabel : Math.round(pct) + '%'));
  if (variant === 'split') {
    return /*#__PURE__*/React.createElement("div", {
      style: style
    }, head, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        gap: 4,
        height
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        width: pct + '%',
        background: 'var(--neutral-950)',
        borderRadius: 4,
        transition: 'width var(--dur-slow) var(--ease-out)'
      }
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1,
        background: 'var(--neutral-200)',
        borderRadius: 4
      }
    })));
  }
  const fill = variant === 'success' || variant === 'lime' ? 'var(--green-400)' : variant === 'warning' ? 'var(--amber-500)' : variant === 'danger' ? 'var(--red-500)' : variant === 'neutral' ? 'var(--neutral-400)' : 'var(--neutral-950)';
  return /*#__PURE__*/React.createElement("div", {
    style: style
  }, head, /*#__PURE__*/React.createElement("div", {
    role: "progressbar",
    "aria-valuenow": value,
    "aria-valuemax": max,
    style: {
      height,
      borderRadius: 99,
      background: 'var(--neutral-100)',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: pct + '%',
      height: '100%',
      background: fill,
      borderRadius: 99,
      transition: 'width var(--dur-slow) var(--ease-out)'
    }
  })));
}
Object.assign(__ds_scope, { ProgressBar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/ProgressBar.jsx", error: String((e && e.message) || e) }); }

// components/feedback/Tooltip.jsx
try { (() => {
function Tooltip({
  label,
  children,
  side = 'top',
  open,
  style
}) {
  const [h, setH] = React.useState(false);
  const show = open !== undefined ? open : h;
  const pos = side === 'bottom' ? {
    top: '100%',
    marginTop: 8
  } : {
    bottom: '100%',
    marginBottom: 8
  };
  return /*#__PURE__*/React.createElement("span", {
    onMouseEnter: () => setH(true),
    onMouseLeave: () => setH(false),
    onFocus: () => setH(true),
    onBlur: () => setH(false),
    style: {
      position: 'relative',
      display: 'inline-flex',
      ...style
    }
  }, children, /*#__PURE__*/React.createElement("span", {
    role: "tooltip",
    style: {
      position: 'absolute',
      left: '50%',
      ...pos,
      transform: 'translateX(-50%) translateY(' + (show ? 0 : side === 'bottom' ? -3 : 3) + 'px)',
      opacity: show ? 1 : 0,
      pointerEvents: 'none',
      zIndex: 'var(--z-dropdown)',
      padding: '6px 10px',
      borderRadius: 'var(--radius-sm)',
      background: 'var(--neutral-950)',
      color: 'var(--neutral-0)',
      font: '500 12px/1.3 var(--font-ui)',
      whiteSpace: 'nowrap',
      boxShadow: 'var(--shadow-md)',
      transition: 'opacity var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-out)'
    }
  }, label));
}
Object.assign(__ds_scope, { Tooltip });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/Tooltip.jsx", error: String((e && e.message) || e) }); }

// components/forms/Kbd.jsx
try { (() => {
function Kbd({
  children,
  style
}) {
  return /*#__PURE__*/React.createElement("kbd", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 20,
      height: 20,
      padding: '0 5px',
      borderRadius: 'var(--radius-xs)',
      border: '1px solid var(--border-default)',
      background: 'var(--neutral-0)',
      color: 'var(--text-secondary)',
      font: '500 11px/1 var(--font-mono)',
      ...style
    }
  }, children);
}
Object.assign(__ds_scope, { Kbd });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Kbd.jsx", error: String((e && e.message) || e) }); }

// components/forms/Radio.jsx
try { (() => {
function Radio({
  checked,
  onChange,
  label,
  description,
  disabled,
  name,
  value,
  style
}) {
  return /*#__PURE__*/React.createElement("label", {
    onClick: e => {
      e.preventDefault();
      if (!disabled && onChange) onChange(value);
    },
    style: {
      display: 'inline-flex',
      alignItems: description ? 'flex-start' : 'center',
      gap: 10,
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.45 : 1,
      ...style
    }
  }, /*#__PURE__*/React.createElement("span", {
    role: "radio",
    "aria-checked": !!checked,
    "data-name": name,
    style: {
      width: 18,
      height: 18,
      flex: 'none',
      marginTop: description ? 1 : 0,
      borderRadius: 99,
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      border: '1.5px solid ' + (checked ? 'var(--neutral-950)' : 'var(--neutral-300)'),
      background: checked ? 'var(--neutral-950)' : 'var(--neutral-0)',
      transition: 'background var(--dur-fast) var(--ease-out)'
    }
  }, checked && /*#__PURE__*/React.createElement("span", {
    style: {
      width: 6,
      height: 6,
      borderRadius: 99,
      background: 'var(--neutral-0)'
    }
  })), (label || description) && /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 2
    }
  }, label && /*#__PURE__*/React.createElement("span", {
    style: {
      font: '500 14px/1.2 var(--font-ui)',
      color: 'var(--text-primary)'
    }
  }, label), description && /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--type-caption)',
      color: 'var(--text-secondary)'
    }
  }, description)));
}
Object.assign(__ds_scope, { Radio });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Radio.jsx", error: String((e && e.message) || e) }); }

// components/forms/Switch.jsx
try { (() => {
function Switch({
  checked,
  defaultChecked,
  onChange,
  label,
  disabled,
  size = 'md',
  style
}) {
  const [inner, setInner] = React.useState(!!defaultChecked);
  const on = checked !== undefined ? checked : inner;
  const w = size === 'sm' ? 30 : 38,
    h = size === 'sm' ? 18 : 22,
    k = h - 4;
  const toggle = () => {
    if (disabled) return;
    if (checked === undefined) setInner(!on);
    onChange && onChange(!on);
  };
  return /*#__PURE__*/React.createElement("label", {
    onClick: e => {
      e.preventDefault();
      toggle();
    },
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.45 : 1,
      font: '500 14px/1.2 var(--font-ui)',
      color: 'var(--text-primary)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("span", {
    role: "switch",
    "aria-checked": on,
    style: {
      position: 'relative',
      width: w,
      height: h,
      flex: 'none',
      borderRadius: 99,
      background: on ? 'var(--neutral-950)' : 'var(--neutral-200)',
      transition: 'background var(--dur-base) var(--ease-out)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      top: 2,
      left: 2,
      width: k,
      height: k,
      borderRadius: 99,
      background: 'var(--neutral-0)',
      boxShadow: 'var(--shadow-sm)',
      transform: on ? 'translateX(' + (w - h) + 'px)' : 'none',
      transition: 'transform var(--dur-base) var(--ease-spring), background var(--dur-base) var(--ease-out)'
    }
  })), label);
}
Object.assign(__ds_scope, { Switch });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Switch.jsx", error: String((e && e.message) || e) }); }

// components/icons/Icon.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const SRC = 'https://unpkg.com/lucide@0.469.0/dist/umd/lucide.min.js';
let tag = null;
const subs = new Set();
function ensure() {
  if (typeof window === 'undefined' || window.lucide || tag) return;
  tag = document.createElement('script');
  tag.src = SRC;
  tag.onload = () => subs.forEach(f => f());
  document.head.appendChild(tag);
}
const pascal = n => String(n).replace(/(^|-)([a-z0-9])/g, (_, a, b) => b.toUpperCase());
function Icon({
  name,
  size = 20,
  strokeWidth = 1.75,
  color = 'currentColor',
  fill = 'none',
  style,
  ...rest
}) {
  const [, force] = React.useState(0);
  React.useEffect(() => {
    if (window.lucide) return;
    const cb = () => force(x => x + 1);
    subs.add(cb);
    ensure();
    return () => subs.delete(cb);
  }, []);
  const lib = typeof window !== 'undefined' ? window.lucide : null;
  const node = lib && (lib.icons && lib.icons[pascal(name)] || lib[pascal(name)]);
  const kids = node ? node[0] === 'svg' ? node[2] : node : [];
  return /*#__PURE__*/React.createElement("svg", _extends({
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: fill,
    stroke: color,
    strokeWidth: strokeWidth,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
    style: {
      flex: 'none',
      display: 'block',
      ...style
    }
  }, rest), kids.map(([t, a], i) => React.createElement(t, {
    key: i,
    ...a
  })));
}
Object.assign(__ds_scope, { Icon });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/icons/Icon.jsx", error: String((e && e.message) || e) }); }

// components/actions/Button.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const SIZES = {
  sm: {
    h: 32,
    px: 14,
    fs: 13,
    ic: 16,
    gap: 6
  },
  md: {
    h: 40,
    px: 18,
    fs: 14,
    ic: 18,
    gap: 8
  },
  lg: {
    h: 48,
    px: 24,
    fs: 15,
    ic: 20,
    gap: 8
  }
};
const VARIANTS = {
  primary: {
    bg: 'var(--neutral-950)',
    hover: 'var(--neutral-800)',
    press: 'var(--black)',
    fg: 'var(--neutral-0)',
    bd: 'transparent'
  },
  secondary: {
    bg: 'var(--neutral-0)',
    hover: 'var(--neutral-50)',
    press: 'var(--neutral-100)',
    fg: 'var(--neutral-950)',
    bd: 'var(--border-strong)'
  },
  ghost: {
    bg: 'transparent',
    hover: 'var(--neutral-100)',
    press: 'var(--neutral-150)',
    fg: 'var(--neutral-950)',
    bd: 'transparent'
  },
  glass: {
    bg: 'var(--glass-bg)',
    hover: 'var(--glass-bg-hover)',
    press: 'var(--glass-bg)',
    fg: 'var(--neutral-950)',
    bd: 'var(--glass-border)',
    sh: 'var(--shadow-glass)',
    glass: true
  },
  'glass-dark': {
    bg: 'var(--glass-dark-bg)',
    hover: 'var(--glass-dark-bg-hover)',
    press: 'var(--glass-dark-bg)',
    fg: 'var(--neutral-0)',
    bd: 'var(--glass-dark-border)',
    sh: 'var(--shadow-glass-dark)',
    glass: true
  },
  success: {
    bg: 'var(--green-400)',
    hover: 'var(--green-500)',
    press: 'var(--green-600)',
    fg: 'var(--neutral-950)',
    bd: 'transparent'
  },
  danger: {
    bg: 'var(--red-500)',
    hover: 'var(--red-600)',
    press: 'var(--red-700)',
    fg: 'var(--neutral-0)',
    bd: 'transparent'
  }
};
VARIANTS.dark = VARIANTS.primary;
function Button({
  variant = 'primary',
  size = 'md',
  iconLeft,
  iconRight,
  fullWidth,
  disabled,
  children,
  style,
  onClick,
  type = 'button',
  ...rest
}) {
  const [h, setH] = React.useState(false);
  const [p, setP] = React.useState(false);
  const v = VARIANTS[variant] || VARIANTS.primary;
  const s = SIZES[size] || SIZES.md;
  const bg = disabled ? v.bg : p ? v.press : h ? v.hover : v.bg;
  return /*#__PURE__*/React.createElement("button", _extends({
    type: type,
    disabled: disabled,
    onClick: onClick,
    onMouseEnter: () => setH(true),
    onMouseLeave: () => {
      setH(false);
      setP(false);
    },
    onMouseDown: () => setP(true),
    onMouseUp: () => setP(false),
    style: {
      display: fullWidth ? 'flex' : 'inline-flex',
      width: fullWidth ? '100%' : undefined,
      alignItems: 'center',
      justifyContent: 'center',
      gap: s.gap,
      height: s.h,
      padding: '0 ' + s.px + 'px',
      borderRadius: 'var(--radius-pill)',
      border: '1px solid ' + v.bd,
      background: bg,
      color: v.fg,
      boxShadow: v.sh || 'none',
      backdropFilter: v.glass ? 'var(--glass-blur)' : undefined,
      WebkitBackdropFilter: v.glass ? 'var(--glass-blur)' : undefined,
      font: '600 ' + s.fs + 'px/1 var(--font-ui)',
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.45 : 1,
      transform: p && !disabled ? 'scale(0.98)' : 'none',
      transition: 'background var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-out)',
      whiteSpace: 'nowrap',
      flex: fullWidth ? '1 1 auto' : 'none',
      ...style
    }
  }, rest), iconLeft && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: iconLeft,
    size: s.ic
  }), children, iconRight && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: iconRight,
    size: s.ic
  }));
}
Object.assign(__ds_scope, { Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/actions/Button.jsx", error: String((e && e.message) || e) }); }

// components/actions/IconButton.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const SZ = {
  sm: 32,
  md: 40,
  lg: 44
};
const V = {
  glass: {
    bg: 'var(--glass-bg)',
    hover: 'var(--glass-bg-hover)',
    fg: 'var(--neutral-950)',
    sh: 'var(--shadow-glass)',
    bd: '1px solid var(--glass-border)',
    glass: true
  },
  'glass-dark': {
    bg: 'var(--glass-dark-bg)',
    hover: 'var(--glass-dark-bg-hover)',
    fg: 'var(--neutral-0)',
    sh: 'var(--shadow-glass-dark)',
    bd: '1px solid var(--glass-dark-border)',
    glass: true
  },
  solid: {
    bg: 'var(--neutral-0)',
    hover: 'var(--neutral-50)',
    fg: 'var(--neutral-950)',
    sh: 'var(--shadow-xs)',
    bd: '1px solid var(--border-subtle)'
  },
  dark: {
    bg: 'var(--neutral-950)',
    hover: 'var(--neutral-800)',
    fg: 'var(--neutral-0)',
    sh: 'none',
    bd: '1px solid transparent'
  },
  ghost: {
    bg: 'transparent',
    hover: 'var(--neutral-100)',
    fg: 'var(--neutral-950)',
    sh: 'none',
    bd: '1px solid transparent'
  },
  outline: {
    bg: 'transparent',
    hover: 'var(--neutral-50)',
    fg: 'var(--neutral-950)',
    sh: 'none',
    bd: '1px solid var(--border-strong)'
  }
};
V.frost = V.glass;
function IconButton({
  icon,
  variant = 'glass',
  size = 'md',
  label,
  dot,
  disabled,
  onClick,
  style,
  ...rest
}) {
  const [h, setH] = React.useState(false);
  const [p, setP] = React.useState(false);
  const v = V[variant] || V.glass;
  const d = SZ[size] || SZ.md;
  return /*#__PURE__*/React.createElement("button", _extends({
    type: "button",
    "aria-label": label,
    title: label,
    disabled: disabled,
    onClick: onClick,
    onMouseEnter: () => setH(true),
    onMouseLeave: () => {
      setH(false);
      setP(false);
    },
    onMouseDown: () => setP(true),
    onMouseUp: () => setP(false),
    style: {
      position: 'relative',
      width: d,
      height: d,
      flex: 'none',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 'var(--radius-pill)',
      border: v.bd,
      background: h && !disabled ? v.hover : v.bg,
      color: v.fg,
      boxShadow: v.sh,
      backdropFilter: v.glass ? 'var(--glass-blur)' : undefined,
      WebkitBackdropFilter: v.glass ? 'var(--glass-blur)' : undefined,
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.45 : 1,
      padding: 0,
      transform: p && !disabled ? 'scale(0.96)' : 'none',
      transition: 'background var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-out)',
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: icon,
    size: d <= 32 ? 16 : 18
  }), dot && /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      top: d * 0.2,
      right: d * 0.22,
      width: 8,
      height: 8,
      borderRadius: 99,
      background: 'var(--red-500)',
      boxShadow: '0 0 0 2px var(--neutral-0)'
    }
  }));
}
Object.assign(__ds_scope, { IconButton });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/actions/IconButton.jsx", error: String((e && e.message) || e) }); }

// components/display/Badge.jsx
try { (() => {
function Badge({
  tone = 'success',
  variant = 'soft',
  dot = true,
  icon,
  size = 'md',
  children,
  style
}) {
  const fg = 'var(--status-' + tone + '-fg)';
  const bg = 'var(--status-' + tone + '-bg)';
  const solid = variant === 'solid';
  const solidBg = tone === 'success' ? 'var(--green-400)' : tone === 'neutral' ? 'var(--neutral-950)' : fg;
  const solidFg = tone === 'success' ? 'var(--neutral-950)' : 'var(--neutral-0)';
  const h = size === 'sm' ? 20 : 24;
  return /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      height: h,
      padding: '0 ' + (size === 'sm' ? 6 : 8) + 'px',
      borderRadius: 'var(--radius-xs)',
      background: solid ? solidBg : variant === 'outline' ? 'transparent' : bg,
      border: variant === 'outline' ? '1px solid currentColor' : '1px solid transparent',
      color: solid ? solidFg : fg,
      font: '600 ' + (size === 'sm' ? 11 : 12) + 'px/1 var(--font-ui)',
      whiteSpace: 'nowrap',
      flex: 'none',
      ...style
    }
  }, icon ? /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: icon,
    size: 12,
    strokeWidth: 2.25
  }) : dot ? /*#__PURE__*/React.createElement("span", {
    style: {
      width: 6,
      height: 6,
      borderRadius: 99,
      background: 'currentColor'
    }
  }) : null, children);
}
Object.assign(__ds_scope, { Badge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Badge.jsx", error: String((e && e.message) || e) }); }

// components/display/HeroCard.jsx
try { (() => {
function HeroCard({
  label,
  value,
  prefix = 'R$',
  suffix,
  caption,
  delta,
  deltaTone,
  actions,
  onAdd,
  tone = 'dark',
  style
}) {
  const dark = tone !== 'light';
  const dt = deltaTone || (delta && String(delta).trim().startsWith('-') ? 'danger' : 'success');
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      gap: 16,
      minHeight: 168,
      padding: 20,
      borderRadius: 'var(--radius-xl)',
      background: dark ? 'var(--gradient-sheen-dark), var(--neutral-950)' : 'var(--gradient-frost)',
      border: dark ? '1px solid var(--neutral-900)' : '1px solid var(--neutral-0)',
      boxShadow: dark ? 'none' : 'var(--shadow-inset-frost)',
      color: dark ? 'var(--neutral-0)' : 'var(--neutral-950)',
      overflow: 'hidden',
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      font: '500 15px/1.2 var(--font-ui)'
    }
  }, label), onAdd && /*#__PURE__*/React.createElement(__ds_scope.IconButton, {
    icon: "plus",
    size: "sm",
    variant: dark ? 'glass-dark' : 'glass',
    label: "Adicionar",
    onClick: onAdd
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: 6,
      marginTop: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      font: '500 40px/1 var(--font-display)',
      letterSpacing: '-0.02em',
      whiteSpace: 'nowrap'
    }
  }, prefix && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 24,
      marginRight: 4
    }
  }, prefix), value), suffix && /*#__PURE__*/React.createElement("span", {
    style: {
      font: '500 13px/1 var(--font-ui)',
      marginTop: 4,
      color: dark ? 'var(--neutral-400)' : 'var(--neutral-500)'
    }
  }, suffix)), (caption || delta) && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      marginTop: 10,
      flexWrap: 'wrap'
    }
  }, delta && /*#__PURE__*/React.createElement(__ds_scope.Badge, {
    tone: dt,
    variant: dark && dt === 'success' ? 'solid' : 'soft',
    dot: false,
    icon: dt === 'danger' ? 'trending-down' : 'trending-up',
    size: "sm"
  }, delta), caption && /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--type-caption)',
      color: dark ? 'var(--neutral-400)' : 'var(--neutral-500)'
    }
  }, caption))), actions && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      flexWrap: 'wrap'
    }
  }, actions));
}
Object.assign(__ds_scope, { HeroCard });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/HeroCard.jsx", error: String((e && e.message) || e) }); }

// components/display/StatCard.jsx
try { (() => {
function StatCard({
  label,
  value,
  prefix,
  suffix,
  delta,
  deltaTone,
  icon,
  caption,
  variant = 'tile',
  onClick,
  style
}) {
  const tone = deltaTone || (delta && String(delta).trim().startsWith('-') ? 'danger' : 'success');
  const card = variant === 'card';
  return /*#__PURE__*/React.createElement("div", {
    onClick: onClick,
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      minWidth: 0,
      padding: card ? 20 : 14,
      borderRadius: card ? 'var(--radius-card)' : 'var(--radius-md)',
      background: 'var(--surface-card)',
      border: '1px solid ' + (card ? 'var(--border-subtle)' : 'var(--border-default)'),
      boxShadow: card ? 'var(--shadow-xs)' : 'none',
      cursor: onClick ? 'pointer' : 'default',
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8
    }
  }, icon && /*#__PURE__*/React.createElement("span", {
    style: {
      width: 28,
      height: 28,
      borderRadius: 99,
      flex: 'none',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--neutral-50)',
      border: '1px solid var(--border-default)',
      color: 'var(--neutral-950)'
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: icon,
    size: 15
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      font: '500 13px/1.2 var(--font-ui)',
      color: 'var(--text-secondary)',
      minWidth: 0
    }
  }, label)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      font: '500 ' + (card ? 28 : 22) + 'px/1 var(--font-display)',
      letterSpacing: '-0.02em',
      color: 'var(--text-primary)',
      whiteSpace: 'nowrap'
    }
  }, prefix && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: '0.62em',
      marginRight: 3
    }
  }, prefix), value, suffix && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: '0.62em',
      color: 'var(--text-secondary)',
      marginLeft: 3
    }
  }, suffix)), delta && /*#__PURE__*/React.createElement(__ds_scope.Badge, {
    tone: tone,
    dot: false,
    icon: tone === 'danger' ? 'trending-down' : 'trending-up',
    size: "sm"
  }, delta)), caption && /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--type-caption)',
      color: 'var(--text-secondary)'
    }
  }, caption));
}
Object.assign(__ds_scope, { StatCard });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/StatCard.jsx", error: String((e && e.message) || e) }); }

// components/display/Tag.jsx
try { (() => {
function Tag({
  children,
  icon,
  selected,
  onClick,
  onRemove,
  style
}) {
  const [h, setH] = React.useState(false);
  const clickable = !!onClick;
  return /*#__PURE__*/React.createElement("span", {
    onClick: onClick,
    onMouseEnter: () => setH(true),
    onMouseLeave: () => setH(false),
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      height: 28,
      padding: onRemove ? '0 6px 0 10px' : '0 10px',
      borderRadius: 'var(--radius-sm)',
      background: selected ? 'var(--neutral-950)' : h && clickable ? 'var(--neutral-150)' : 'var(--neutral-100)',
      color: selected ? 'var(--neutral-0)' : 'var(--text-primary)',
      font: '500 12px/1 var(--font-ui)',
      cursor: clickable ? 'pointer' : 'default',
      whiteSpace: 'nowrap',
      transition: 'background var(--dur-fast) var(--ease-out)',
      ...style
    }
  }, icon && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: icon,
    size: 14
  }), children, onRemove && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-label": "Remover",
    onClick: e => {
      e.stopPropagation();
      onRemove();
    },
    style: {
      display: 'inline-flex',
      border: 0,
      padding: 2,
      borderRadius: 4,
      background: 'transparent',
      color: 'inherit',
      cursor: 'pointer',
      opacity: 0.7
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "x",
    size: 12,
    strokeWidth: 2.25
  })));
}
Object.assign(__ds_scope, { Tag });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Tag.jsx", error: String((e && e.message) || e) }); }

// components/feedback/Dialog.jsx
try { (() => {
function Dialog({
  open,
  onClose,
  title,
  description,
  icon,
  children,
  footer,
  width = 480,
  contained,
  style
}) {
  React.useEffect(() => {
    if (!open) return;
    const k = e => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return /*#__PURE__*/React.createElement("div", {
    onClick: onClose,
    style: {
      position: contained ? 'absolute' : 'fixed',
      inset: 0,
      zIndex: 'var(--z-modal)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 16,
      background: 'var(--surface-overlay)',
      backdropFilter: 'blur(4px)',
      WebkitBackdropFilter: 'blur(4px)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    role: "dialog",
    "aria-modal": "true",
    onClick: e => e.stopPropagation(),
    style: {
      position: 'relative',
      width: '100%',
      maxWidth: width,
      maxHeight: '100%',
      overflow: 'auto',
      background: 'var(--surface-card)',
      borderRadius: 'var(--radius-xl)',
      boxShadow: 'var(--shadow-lg)',
      padding: 24,
      ...style
    }
  }, onClose && /*#__PURE__*/React.createElement(__ds_scope.IconButton, {
    icon: "x",
    variant: "ghost",
    size: "sm",
    label: "Fechar",
    onClick: onClose,
    style: {
      position: 'absolute',
      top: 16,
      right: 16
    }
  }), icon && /*#__PURE__*/React.createElement("span", {
    style: {
      width: 44,
      height: 44,
      borderRadius: 99,
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--neutral-100)',
      color: 'var(--neutral-950)',
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: icon,
    size: 20
  })), title && /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: 0,
      font: '600 20px/1.25 var(--font-display)',
      paddingRight: 32
    }
  }, title), description && /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '6px 0 0',
      font: 'var(--type-body-sm)',
      color: 'var(--text-secondary)'
    }
  }, description), children && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 20
    }
  }, children), footer && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: 8,
      marginTop: 24
    }
  }, footer)));
}
Object.assign(__ds_scope, { Dialog });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/Dialog.jsx", error: String((e && e.message) || e) }); }

// components/feedback/Toast.jsx
try { (() => {
const T = {
  success: ['check', 'var(--green-100)', 'var(--green-700)'],
  warning: ['triangle-alert', 'var(--amber-100)', 'var(--amber-700)'],
  danger: ['circle-x', 'var(--red-100)', 'var(--red-600)'],
  info: ['info', 'var(--sky-100)', 'var(--sky-600)']
};
function Toast({
  tone = 'success',
  title,
  message,
  actionLabel,
  onAction,
  onClose,
  dark,
  style
}) {
  const [ic, bg, fg] = T[tone] || T.success;
  return /*#__PURE__*/React.createElement("div", {
    role: "status",
    style: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: 12,
      width: 360,
      maxWidth: '100%',
      padding: '14px 14px 14px 16px',
      borderRadius: 'var(--radius-lg)',
      background: dark ? 'var(--neutral-950)' : 'var(--glass-panel)',
      backdropFilter: dark ? undefined : 'var(--glass-blur)',
      WebkitBackdropFilter: dark ? undefined : 'var(--glass-blur)',
      color: dark ? 'var(--neutral-0)' : 'var(--text-primary)',
      boxShadow: 'var(--shadow-lg)',
      border: dark ? 'none' : '1px solid var(--glass-border)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 32,
      height: 32,
      flex: 'none',
      borderRadius: 99,
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: bg,
      color: fg
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: ic,
    size: 16,
    strokeWidth: 2.25
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0,
      paddingTop: 1
    }
  }, title && /*#__PURE__*/React.createElement("div", {
    style: {
      font: '600 14px/1.3 var(--font-ui)'
    }
  }, title), message && /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 13px/1.4 var(--font-body)',
      color: dark ? 'var(--neutral-400)' : 'var(--text-secondary)',
      marginTop: 2
    }
  }, message), actionLabel && /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onAction,
    style: {
      marginTop: 8,
      padding: 0,
      border: 0,
      background: 'transparent',
      color: dark ? 'var(--neutral-0)' : 'var(--neutral-950)',
      textDecoration: 'underline',
      textUnderlineOffset: 3,
      font: '600 13px/1 var(--font-ui)',
      cursor: 'pointer'
    }
  }, actionLabel, " \u2192")), onClose && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-label": "Fechar",
    onClick: onClose,
    style: {
      display: 'inline-flex',
      padding: 4,
      border: 0,
      borderRadius: 6,
      background: 'transparent',
      color: 'inherit',
      opacity: 0.6,
      cursor: 'pointer'
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "x",
    size: 14
  })));
}
Object.assign(__ds_scope, { Toast });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/Toast.jsx", error: String((e && e.message) || e) }); }

// components/forms/Checkbox.jsx
try { (() => {
function Checkbox({
  checked,
  defaultChecked,
  indeterminate,
  onChange,
  label,
  disabled,
  style
}) {
  const [inner, setInner] = React.useState(!!defaultChecked);
  const on = checked !== undefined ? checked : inner;
  const active = on || indeterminate;
  const toggle = () => {
    if (disabled) return;
    if (checked === undefined) setInner(!on);
    onChange && onChange(!on);
  };
  return /*#__PURE__*/React.createElement("label", {
    onClick: e => {
      e.preventDefault();
      toggle();
    },
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8,
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.45 : 1,
      font: '500 14px/1.2 var(--font-ui)',
      color: 'var(--text-primary)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("span", {
    role: "checkbox",
    "aria-checked": indeterminate ? 'mixed' : on,
    style: {
      width: 18,
      height: 18,
      flex: 'none',
      borderRadius: 5,
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      border: '1.5px solid ' + (active ? 'var(--neutral-950)' : 'var(--neutral-300)'),
      background: active ? 'var(--neutral-950)' : 'var(--neutral-0)',
      color: 'var(--neutral-0)',
      transition: 'background var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out)'
    }
  }, indeterminate ? /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "minus",
    size: 12,
    strokeWidth: 3
  }) : on ? /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "check",
    size: 12,
    strokeWidth: 3
  }) : null), label);
}
Object.assign(__ds_scope, { Checkbox });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Checkbox.jsx", error: String((e && e.message) || e) }); }

// components/data/DataTable.jsx
try { (() => {
function DataTable({
  columns = [],
  rows = [],
  rowKey = 'id',
  selectable,
  selected,
  onSelectChange,
  onRowClick,
  dense,
  emptyText = 'Nenhum registro encontrado.',
  style
}) {
  const [inner, setInner] = React.useState([]);
  const [hover, setHover] = React.useState(null);
  const sel = selected !== undefined ? selected : inner;
  const setSel = s => {
    if (selected === undefined) setInner(s);
    onSelectChange && onSelectChange(s);
  };
  const ids = rows.map((r, i) => r[rowKey] !== undefined ? r[rowKey] : i);
  const all = ids.length > 0 && ids.every(id => sel.includes(id));
  const some = !all && ids.some(id => sel.includes(id));
  const padY = dense ? 8 : 12;
  const th = {
    textAlign: 'left',
    padding: '0 12px',
    height: 36,
    background: 'var(--neutral-50)',
    color: 'var(--text-secondary)',
    font: '500 12px/1 var(--font-ui)',
    whiteSpace: 'nowrap',
    borderTop: '1px solid var(--border-subtle)',
    borderBottom: '1px solid var(--border-subtle)'
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      width: '100%',
      overflowX: 'auto',
      ...style
    }
  }, /*#__PURE__*/React.createElement("table", {
    style: {
      width: '100%',
      borderCollapse: 'separate',
      borderSpacing: 0,
      minWidth: 560
    }
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, selectable && /*#__PURE__*/React.createElement("th", {
    style: {
      ...th,
      width: 40,
      borderLeft: '1px solid var(--border-subtle)',
      borderRadius: '10px 0 0 10px'
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Checkbox, {
    checked: all,
    indeterminate: some,
    onChange: () => setSel(all ? [] : ids)
  })), columns.map((c, i) => /*#__PURE__*/React.createElement("th", {
    key: c.key,
    style: {
      ...th,
      textAlign: c.align || 'left',
      width: c.width,
      ...(i === 0 && !selectable ? {
        borderLeft: '1px solid var(--border-subtle)',
        borderRadius: '10px 0 0 10px'
      } : {}),
      ...(i === columns.length - 1 ? {
        borderRight: '1px solid var(--border-subtle)',
        borderRadius: '0 10px 10px 0'
      } : {})
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4
    }
  }, c.label, c.sortable && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "chevrons-up-down",
    size: 12
  })))))), /*#__PURE__*/React.createElement("tbody", null, rows.length === 0 && /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
    colSpan: columns.length + (selectable ? 1 : 0),
    style: {
      padding: '32px 12px',
      textAlign: 'center',
      font: 'var(--type-body-sm)',
      color: 'var(--text-secondary)'
    }
  }, emptyText)), rows.map((r, ri) => {
    const id = ids[ri];
    const on = sel.includes(id);
    const bg = on ? 'var(--neutral-50)' : hover === ri ? 'var(--neutral-25)' : 'transparent';
    return /*#__PURE__*/React.createElement("tr", {
      key: id,
      onClick: onRowClick ? () => onRowClick(r) : undefined,
      onMouseEnter: () => setHover(ri),
      onMouseLeave: () => setHover(null),
      style: {
        cursor: onRowClick ? 'pointer' : 'default'
      }
    }, selectable && /*#__PURE__*/React.createElement("td", {
      style: {
        padding: padY + 'px 12px',
        borderBottom: '1px solid var(--border-subtle)',
        background: bg
      },
      onClick: e => e.stopPropagation()
    }, /*#__PURE__*/React.createElement(__ds_scope.Checkbox, {
      checked: on,
      onChange: () => setSel(on ? sel.filter(x => x !== id) : [...sel, id])
    })), columns.map(c => /*#__PURE__*/React.createElement("td", {
      key: c.key,
      style: {
        padding: padY + 'px 12px',
        borderBottom: '1px solid var(--border-subtle)',
        textAlign: c.align || 'left',
        font: '400 13px/1.35 var(--font-body)',
        color: 'var(--text-primary)',
        background: bg,
        whiteSpace: c.wrap ? 'normal' : 'nowrap',
        fontVariantNumeric: c.align === 'right' ? 'tabular-nums' : 'normal',
        transition: 'background var(--dur-fast) var(--ease-out)'
      }
    }, c.render ? c.render(r) : r[c.key])));
  }))));
}
Object.assign(__ds_scope, { DataTable });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/DataTable.jsx", error: String((e && e.message) || e) }); }

// components/forms/Input.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function Input({
  label,
  hint,
  error,
  iconLeft,
  suffix,
  size = 'md',
  value,
  defaultValue,
  onChange,
  placeholder,
  type = 'text',
  disabled,
  style,
  inputStyle,
  id,
  ...rest
}) {
  const [f, setF] = React.useState(false);
  const auto = React.useId();
  const iid = id || auto;
  const h = size === 'sm' ? 32 : size === 'lg' ? 48 : 40;
  const bd = error ? 'var(--red-500)' : f ? 'var(--border-focus)' : 'var(--border-strong)';
  return /*#__PURE__*/React.createElement("label", {
    htmlFor: iid,
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
      minWidth: 0,
      ...style
    }
  }, label && /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--type-label)',
      color: 'var(--text-primary)'
    }
  }, label), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      height: h,
      padding: '0 12px',
      background: disabled ? 'var(--surface-sunken)' : 'var(--surface-card)',
      border: '1px solid ' + bd,
      borderRadius: 'var(--radius-control)',
      boxShadow: f ? error ? '0 0 0 3px rgba(229,72,77,.18)' : 'var(--shadow-focus)' : 'none',
      color: 'var(--text-secondary)',
      transition: 'border-color var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast) var(--ease-out)'
    }
  }, iconLeft && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: iconLeft,
    size: 18
  }), /*#__PURE__*/React.createElement("input", _extends({
    id: iid,
    type: type,
    value: value,
    defaultValue: defaultValue,
    onChange: onChange,
    placeholder: placeholder,
    disabled: disabled,
    onFocus: () => setF(true),
    onBlur: () => setF(false),
    style: {
      flex: 1,
      minWidth: 0,
      height: '100%',
      border: 0,
      outline: 0,
      background: 'transparent',
      boxShadow: 'none',
      padding: 0,
      font: '400 14px/1 var(--font-body)',
      color: 'var(--text-primary)',
      ...inputStyle
    }
  }, rest)), suffix && /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--type-caption)',
      color: 'var(--text-secondary)',
      flex: 'none'
    }
  }, suffix)), (error || hint) && /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--type-caption)',
      color: error ? 'var(--red-500)' : 'var(--text-secondary)'
    }
  }, error || hint));
}
Object.assign(__ds_scope, { Input });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Input.jsx", error: String((e && e.message) || e) }); }

// components/forms/SearchInput.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function SearchInput({
  placeholder = 'Buscar…',
  value,
  defaultValue,
  onChange,
  shortcut = ['⌘', 'F'],
  size = 'md',
  style,
  ...rest
}) {
  const [f, setF] = React.useState(false);
  const h = size === 'sm' ? 34 : 40;
  return /*#__PURE__*/React.createElement("label", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      height: h,
      padding: '0 8px 0 12px',
      minWidth: 0,
      background: 'var(--surface-card)',
      border: '1px solid ' + (f ? 'var(--border-focus)' : 'var(--border-default)'),
      borderRadius: 'var(--radius-control)',
      boxShadow: f ? 'var(--shadow-focus)' : 'none',
      color: 'var(--text-secondary)',
      transition: 'border-color var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast) var(--ease-out)',
      ...style
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "search",
    size: 16
  }), /*#__PURE__*/React.createElement("input", _extends({
    type: "search",
    value: value,
    defaultValue: defaultValue,
    onChange: onChange,
    placeholder: placeholder,
    onFocus: () => setF(true),
    onBlur: () => setF(false),
    style: {
      flex: 1,
      minWidth: 0,
      border: 0,
      outline: 0,
      background: 'transparent',
      boxShadow: 'none',
      padding: 0,
      font: '400 13px/1 var(--font-ui)',
      color: 'var(--text-primary)'
    }
  }, rest)), shortcut && shortcut.length > 0 && /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      gap: 3
    }
  }, shortcut.map(k => /*#__PURE__*/React.createElement(__ds_scope.Kbd, {
    key: k
  }, k))));
}
Object.assign(__ds_scope, { SearchInput });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/SearchInput.jsx", error: String((e && e.message) || e) }); }

// components/forms/Select.jsx
try { (() => {
function Select({
  options = [],
  value,
  defaultValue,
  onChange,
  label,
  variant = 'field',
  placeholder = 'Selecione',
  disabled,
  align = 'left',
  style,
  selectStyle
}) {
  const opts = options.map(o => typeof o === 'string' ? {
    value: o,
    label: o
  } : o);
  const [inner, setInner] = React.useState(defaultValue !== undefined ? defaultValue : value === undefined && variant === 'pill' && opts[0] ? opts[0].value : '');
  const cur = value !== undefined ? value : inner;
  const [open, setOpen] = React.useState(false);
  const [hov, setHov] = React.useState(-1);
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (!open) return;
    const d = e => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const k = e => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', d);
    document.addEventListener('keydown', k);
    return () => {
      document.removeEventListener('mousedown', d);
      document.removeEventListener('keydown', k);
    };
  }, [open]);
  const pick = v => {
    if (value === undefined) setInner(v);
    setOpen(false);
    onChange && onChange(v);
  };
  const pill = variant === 'pill';
  const sel = opts.find(o => o.value === cur);
  return /*#__PURE__*/React.createElement("div", {
    ref: ref,
    style: {
      position: 'relative',
      display: pill ? 'inline-flex' : 'flex',
      flexDirection: 'column',
      gap: 6,
      minWidth: 0,
      ...style
    }
  }, label && /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--type-label)',
      color: 'var(--text-primary)'
    }
  }, label), /*#__PURE__*/React.createElement("button", {
    type: "button",
    disabled: disabled,
    "aria-haspopup": "listbox",
    "aria-expanded": open,
    onClick: () => setOpen(!open),
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      width: '100%',
      height: pill ? 32 : 40,
      padding: pill ? '0 10px 0 14px' : '0 12px',
      borderRadius: pill ? 'var(--radius-pill)' : 'var(--radius-control)',
      border: '1px solid ' + (open ? 'var(--border-focus)' : pill ? 'var(--glass-border)' : 'var(--border-strong)'),
      background: disabled ? 'var(--surface-sunken)' : pill ? 'var(--glass-bg)' : 'var(--surface-card)',
      boxShadow: pill ? 'var(--shadow-glass)' : open ? 'var(--shadow-focus)' : 'none',
      backdropFilter: pill ? 'var(--glass-blur)' : undefined,
      WebkitBackdropFilter: pill ? 'var(--glass-blur)' : undefined,
      color: sel ? 'var(--text-primary)' : 'var(--text-tertiary)',
      font: pill ? '500 13px/1 var(--font-ui)' : '400 14px/1 var(--font-body)',
      cursor: disabled ? 'not-allowed' : 'pointer',
      textAlign: 'left',
      whiteSpace: 'nowrap',
      ...selectStyle
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      minWidth: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    }
  }, sel ? sel.label : placeholder), /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: "chevron-down",
    size: pill ? 14 : 16,
    color: "var(--text-secondary)",
    style: {
      transform: open ? 'rotate(180deg)' : 'none',
      transition: 'transform var(--dur-base) var(--ease-out)'
    }
  })), open && /*#__PURE__*/React.createElement("div", {
    role: "listbox",
    style: {
      position: 'absolute',
      top: '100%',
      marginTop: 6,
      [align === 'right' ? 'right' : 'left']: 0,
      minWidth: '100%',
      zIndex: 'var(--z-dropdown)',
      padding: 6,
      borderRadius: 'var(--radius-lg)',
      background: 'var(--glass-panel)',
      border: '1px solid var(--glass-border)',
      boxShadow: 'var(--shadow-glass-panel)',
      backdropFilter: 'var(--glass-blur)',
      WebkitBackdropFilter: 'var(--glass-blur)',
      display: 'flex',
      flexDirection: 'column',
      gap: 2
    }
  }, opts.map((o, i) => {
    const on = o.value === cur;
    return /*#__PURE__*/React.createElement("button", {
      key: o.value,
      type: "button",
      role: "option",
      "aria-selected": on,
      onClick: () => pick(o.value),
      onMouseEnter: () => setHov(i),
      onMouseLeave: () => setHov(-1),
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        height: 34,
        padding: '0 10px',
        border: 0,
        borderRadius: 'var(--radius-sm)',
        background: hov === i ? 'rgba(10,10,10,.06)' : 'transparent',
        color: 'var(--text-primary)',
        font: (on ? '600' : '500') + ' 13px/1 var(--font-ui)',
        cursor: 'pointer',
        textAlign: 'left',
        whiteSpace: 'nowrap'
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        flex: 1
      }
    }, o.label), /*#__PURE__*/React.createElement(__ds_scope.Icon, {
      name: "check",
      size: 14,
      strokeWidth: 2.25,
      style: {
        opacity: on ? 1 : 0
      }
    }));
  })));
}
Object.assign(__ds_scope, { Select });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Select.jsx", error: String((e && e.message) || e) }); }

// components/navigation/Menu.jsx
try { (() => {
function Menu({
  items = [],
  trigger,
  icon = 'ellipsis',
  label = 'Mais opções',
  variant = 'ghost',
  align = 'right',
  width = 200,
  style
}) {
  const [open, setOpen] = React.useState(false);
  const [hov, setHov] = React.useState(-1);
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (!open) return;
    const d = e => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const k = e => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', d);
    document.addEventListener('keydown', k);
    return () => {
      document.removeEventListener('mousedown', d);
      document.removeEventListener('keydown', k);
    };
  }, [open]);
  return /*#__PURE__*/React.createElement("div", {
    ref: ref,
    style: {
      position: 'relative',
      display: 'inline-flex',
      ...style
    }
  }, /*#__PURE__*/React.createElement("span", {
    onClick: () => setOpen(!open),
    style: {
      display: 'inline-flex',
      cursor: 'pointer'
    }
  }, trigger || /*#__PURE__*/React.createElement(__ds_scope.IconButton, {
    icon: icon,
    label: label,
    variant: variant,
    size: "sm"
  })), open && /*#__PURE__*/React.createElement("div", {
    role: "menu",
    style: {
      position: 'absolute',
      top: '100%',
      marginTop: 6,
      [align === 'left' ? 'left' : 'right']: 0,
      width,
      zIndex: 'var(--z-dropdown)',
      padding: 6,
      borderRadius: 'var(--radius-lg)',
      background: 'var(--glass-panel)',
      border: '1px solid var(--glass-border)',
      boxShadow: 'var(--shadow-glass-panel)',
      backdropFilter: 'var(--glass-blur)',
      WebkitBackdropFilter: 'var(--glass-blur)',
      display: 'flex',
      flexDirection: 'column',
      gap: 2
    }
  }, items.map((it, i) => it.divider ? /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      height: 1,
      margin: '4px 6px',
      background: 'rgba(10,10,10,.08)'
    }
  }) : it.header ? /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      padding: '6px 10px 4px',
      font: 'var(--type-overline)',
      letterSpacing: 'var(--tracking-caps)',
      color: 'var(--text-tertiary)'
    }
  }, it.header) : /*#__PURE__*/React.createElement("button", {
    key: i,
    type: "button",
    role: "menuitem",
    disabled: it.disabled,
    onMouseEnter: () => setHov(i),
    onMouseLeave: () => setHov(-1),
    onClick: () => {
      setOpen(false);
      it.onClick && it.onClick();
    },
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      height: 36,
      padding: '0 10px',
      border: 0,
      borderRadius: 'var(--radius-sm)',
      background: hov === i ? it.danger ? 'var(--red-50)' : 'rgba(10,10,10,.06)' : 'transparent',
      color: it.danger ? 'var(--red-600)' : 'var(--text-primary)',
      font: '500 13px/1 var(--font-ui)',
      cursor: it.disabled ? 'not-allowed' : 'pointer',
      opacity: it.disabled ? 0.45 : 1,
      textAlign: 'left',
      whiteSpace: 'nowrap'
    }
  }, it.icon && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: it.icon,
    size: 16
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1
    }
  }, it.label), it.shortcut && /*#__PURE__*/React.createElement("span", {
    style: {
      font: '500 11px/1 var(--font-mono)',
      color: 'var(--text-tertiary)'
    }
  }, it.shortcut)))));
}
Object.assign(__ds_scope, { Menu });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/navigation/Menu.jsx", error: String((e && e.message) || e) }); }

// components/navigation/NavItem.jsx
try { (() => {
function NavItem({
  icon,
  label,
  active,
  badge,
  collapsed,
  onClick,
  style
}) {
  const [h, setH] = React.useState(false);
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onClick,
    title: collapsed ? label : undefined,
    "aria-current": active ? 'page' : undefined,
    onMouseEnter: () => setH(true),
    onMouseLeave: () => setH(false),
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: collapsed ? 'center' : 'flex-start',
      gap: 12,
      width: collapsed ? 44 : '100%',
      height: 40,
      padding: collapsed ? 0 : '0 12px',
      border: '1px solid ' + (active ? 'var(--glass-border)' : 'transparent'),
      borderRadius: 'var(--radius-md)',
      background: active ? 'var(--glass-bg-hover)' : h ? 'var(--neutral-100)' : 'transparent',
      boxShadow: active ? 'var(--shadow-glass)' : 'none',
      color: active ? 'var(--text-primary)' : 'var(--neutral-600)',
      font: (active ? '600' : '500') + ' 14px/1 var(--font-ui)',
      cursor: 'pointer',
      textAlign: 'left',
      transition: 'background var(--dur-fast) var(--ease-out)',
      position: 'relative',
      ...style
    }
  }, icon && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
    name: icon,
    size: 18,
    strokeWidth: active ? 2 : 1.75
  }), !collapsed && /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      minWidth: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    }
  }, label), badge !== undefined && !collapsed && /*#__PURE__*/React.createElement("span", {
    style: {
      minWidth: 20,
      height: 20,
      padding: '0 6px',
      borderRadius: 99,
      background: 'var(--neutral-950)',
      color: 'var(--neutral-0)',
      font: '600 11px/20px var(--font-ui)',
      textAlign: 'center'
    }
  }, badge), badge !== undefined && collapsed && /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      top: 7,
      right: 7,
      width: 8,
      height: 8,
      borderRadius: 99,
      background: 'var(--red-500)'
    }
  }));
}
Object.assign(__ds_scope, { NavItem });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/navigation/NavItem.jsx", error: String((e && e.message) || e) }); }

// components/navigation/SegmentedControl.jsx
try { (() => {
function SegmentedControl({
  options = [],
  value,
  defaultValue,
  onChange,
  variant = 'light',
  size = 'md',
  fullWidth,
  style
}) {
  const opts = options.map(o => typeof o === 'string' ? {
    value: o,
    label: o
  } : o);
  const [inner, setInner] = React.useState(defaultValue !== undefined ? defaultValue : opts[0] && opts[0].value);
  const cur = value !== undefined ? value : inner;
  const pick = v => {
    if (value === undefined) setInner(v);
    onChange && onChange(v);
  };
  const h = size === 'sm' ? 28 : 34;
  const dark = variant === 'dark';
  return /*#__PURE__*/React.createElement("div", {
    role: "radiogroup",
    style: {
      display: fullWidth ? 'flex' : 'inline-flex',
      padding: 3,
      gap: 2,
      borderRadius: 'var(--radius-pill)',
      background: 'var(--neutral-150)',
      ...style
    }
  }, opts.map(o => {
    const on = o.value === cur;
    return /*#__PURE__*/React.createElement("button", {
      key: o.value,
      type: "button",
      role: "radio",
      "aria-checked": on,
      onClick: () => pick(o.value),
      style: {
        flex: fullWidth ? 1 : 'none',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        height: h,
        padding: '0 ' + (size === 'sm' ? 10 : 14) + 'px',
        border: 0,
        borderRadius: 'var(--radius-pill)',
        background: on ? dark ? 'var(--neutral-950)' : 'var(--glass-bg-hover)' : 'transparent',
        color: on ? dark ? 'var(--neutral-0)' : 'var(--text-primary)' : 'var(--text-secondary)',
        boxShadow: on && !dark ? 'var(--shadow-glass)' : 'none',
        font: (on ? '600' : '500') + ' ' + (size === 'sm' ? 12 : 13) + 'px/1 var(--font-ui)',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        transition: 'background var(--dur-base) var(--ease-out), color var(--dur-base) var(--ease-out)'
      }
    }, o.icon && /*#__PURE__*/React.createElement(__ds_scope.Icon, {
      name: o.icon,
      size: 14
    }), o.label);
  }));
}
Object.assign(__ds_scope, { SegmentedControl });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/navigation/SegmentedControl.jsx", error: String((e && e.message) || e) }); }

// components/navigation/Tabs.jsx
try { (() => {
function Tabs({
  items = [],
  value,
  defaultValue,
  onChange,
  fullWidth,
  style
}) {
  const [inner, setInner] = React.useState(defaultValue !== undefined ? defaultValue : items[0] && items[0].id);
  const cur = value !== undefined ? value : inner;
  const pick = id => {
    if (value === undefined) setInner(id);
    onChange && onChange(id);
  };
  return /*#__PURE__*/React.createElement("div", {
    role: "tablist",
    style: {
      display: 'flex',
      gap: fullWidth ? 0 : 24,
      boxShadow: 'inset 0 -1px 0 var(--border-subtle)',
      overflowX: 'auto',
      overflowY: 'hidden',
      scrollbarWidth: 'none',
      ...style
    }
  }, items.map(it => {
    const on = it.id === cur;
    return /*#__PURE__*/React.createElement("button", {
      key: it.id,
      role: "tab",
      "aria-selected": on,
      type: "button",
      onClick: () => pick(it.id),
      style: {
        flex: fullWidth ? 1 : 'none',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        padding: '10px 2px',
        border: 0,
        borderBottom: '2px solid ' + (on ? 'var(--neutral-950)' : 'transparent'),
        background: 'transparent',
        color: on ? 'var(--text-primary)' : 'var(--text-secondary)',
        font: (on ? '600' : '500') + ' 13px/1.2 var(--font-ui)',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        transition: 'color var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out)'
      }
    }, it.label, it.meta !== undefined && /*#__PURE__*/React.createElement("span", {
      style: {
        font: '400 11px/1 var(--font-ui)',
        color: 'var(--text-tertiary)'
      }
    }, "(", it.meta, ")"), it.count !== undefined && /*#__PURE__*/React.createElement("span", {
      style: {
        minWidth: 18,
        height: 18,
        padding: '0 5px',
        borderRadius: 99,
        background: on ? 'var(--neutral-950)' : 'var(--neutral-100)',
        color: on ? 'var(--neutral-0)' : 'var(--neutral-600)',
        font: '600 11px/18px var(--font-ui)'
      }
    }, it.count));
  }));
}
Object.assign(__ds_scope, { Tabs });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/navigation/Tabs.jsx", error: String((e && e.message) || e) }); }

// ui_kits/adm-desktop/App.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function NovaVendaDialog({
  open,
  onClose,
  onDone
}) {
  const {
    Dialog,
    Button,
    Input,
    Select,
    Radio
  } = window.ALLE_DS;
  const [pay, setPay] = React.useState('pix');
  const [qtd, setQtd] = React.useState('1');
  const [prod, setProd] = React.useState(ALLE_DATA.products[0].sku);
  const p = ALLE_DATA.products.find(x => x.sku === prod);
  const total = p.preco * (parseInt(qtd, 10) || 0);
  return /*#__PURE__*/React.createElement(Dialog, {
    open: open,
    onClose: onClose,
    icon: "shopping-bag",
    title: "Nova venda",
    description: "Registre uma venda de balc\xE3o ou atacado.",
    width: 520,
    footer: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      onClick: onClose
    }, "Cancelar"), /*#__PURE__*/React.createElement(Button, {
      onClick: () => onDone(total),
      disabled: !total
    }, "Registrar venda"))
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement(Input, {
    label: "Cliente",
    iconLeft: "user",
    placeholder: "Nome, CPF ou CNPJ",
    defaultValue: "Academia Pulse"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 110px',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement(Select, {
    label: "Produto",
    value: prod,
    onChange: setProd,
    options: ALLE_DATA.products.map(x => ({
      value: x.sku,
      label: x.nome
    }))
  }), /*#__PURE__*/React.createElement(Input, {
    label: "Qtd.",
    type: "number",
    value: qtd,
    onChange: e => setQtd(e.target.value),
    suffix: "un"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-label)',
      marginBottom: 10
    }
  }, "Pagamento"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 20,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement(Radio, {
    value: "pix",
    checked: pay === 'pix',
    onChange: setPay,
    label: "Pix"
  }), /*#__PURE__*/React.createElement(Radio, {
    value: "cartao",
    checked: pay === 'cartao',
    onChange: setPay,
    label: "Cart\xE3o"
  }), /*#__PURE__*/React.createElement(Radio, {
    value: "boleto",
    checked: pay === 'boleto',
    onChange: setPay,
    label: "Boleto 28 dias"
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '14px 16px',
      borderRadius: 'var(--radius-md)',
      background: 'var(--surface-app)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--type-label)',
      color: 'var(--text-secondary)'
    }
  }, "Total"), /*#__PURE__*/React.createElement("span", {
    style: {
      font: '500 24px/1 var(--font-display)',
      letterSpacing: '-0.02em'
    }
  }, brl(total)))));
}
function AdmApp() {
  const {
    Toast
  } = window.ALLE_DS;
  const bp = useBreakpoint();
  const [route, setRoute] = React.useState(() => localStorage.getItem('alle-adm-route') || 'dashboard');
  const [collapsed, setCollapsed] = React.useState(false);
  const [sale, setSale] = React.useState(false);
  const [toasts, setToasts] = React.useState([]);
  React.useEffect(() => {
    localStorage.setItem('alle-adm-route', route);
  }, [route]);
  const isCollapsed = collapsed || bp === 'md';
  const toast = t => {
    const id = Date.now() + Math.random();
    setToasts(x => [...x, {
      ...t,
      id
    }]);
    setTimeout(() => setToasts(x => x.filter(y => y.id !== id)), 3600);
  };
  const nav = r => {
    setRoute(r);
    window.scrollTo(0, 0);
  };
  const meta = ADM_NAV.find(n => n.id === route) || ADM_NAV[0];
  const screens = {
    dashboard: DashboardScreen,
    vendas: VendasScreen,
    estoque: EstoqueScreen,
    financeiro: FinanceiroScreen,
    rh: RHScreen,
    marketing: MarketingScreen
  };
  const Screen = screens[route] || DashboardScreen;
  return /*#__PURE__*/React.createElement(BPContext.Provider, {
    value: bp
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      minHeight: '100vh',
      background: 'var(--surface-app)'
    }
  }, /*#__PURE__*/React.createElement(Sidebar, {
    route: route,
    onNav: nav,
    collapsed: isCollapsed,
    onToggle: () => setCollapsed(!collapsed)
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column'
    }
  }, /*#__PURE__*/React.createElement(Topbar, {
    title: meta.title,
    sub: meta.sub,
    onNewSale: () => setSale(true)
  }), /*#__PURE__*/React.createElement("main", {
    "data-screen-label": meta.title,
    style: {
      padding: 'var(--layout-page-pad)',
      maxWidth: 'var(--layout-max)',
      width: '100%'
    }
  }, /*#__PURE__*/React.createElement(Screen, {
    key: route,
    onNav: nav,
    onNewSale: () => setSale(true),
    toast: toast
  })))), /*#__PURE__*/React.createElement(NovaVendaDialog, {
    open: sale,
    onClose: () => setSale(false),
    onDone: t => {
      setSale(false);
      toast({
        title: 'Venda registrada',
        message: 'Pedido #PED-48214 · ' + brl(t),
        actionLabel: 'Ver pedido'
      });
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'fixed',
      right: 20,
      bottom: 20,
      zIndex: 'var(--z-toast)',
      display: 'flex',
      flexDirection: 'column',
      gap: 8
    }
  }, toasts.map(t => /*#__PURE__*/React.createElement(Toast, _extends({
    key: t.id
  }, t, {
    onClose: () => setToasts(x => x.filter(y => y.id !== t.id)),
    onAction: () => {
      nav('vendas');
    }
  })))));
}
window.AdmApp = AdmApp;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/adm-desktop/App.jsx", error: String((e && e.message) || e) }); }

// ui_kits/adm-desktop/DashboardScreen.jsx
try { (() => {
function DashboardScreen({
  onNav,
  onNewSale
}) {
  const {
    HeroCard,
    Card,
    StatCard,
    BarChart,
    DonutChart,
    DataTable,
    Badge,
    Button,
    Select,
    IconButton,
    Icon,
    Tabs,
    Menu
  } = window.ALLE_DS;
  const [period, setPeriod] = React.useState('Este ano');
  const [catTab, setCatTab] = React.useState('rec');
  const alerts = [{
    icon: 'package',
    tone: 'warning',
    title: '3 produtos abaixo do mínimo',
    sub: 'Legging Compressão, Whey 900g, Creatina',
    to: 'estoque',
    cta: 'Repor'
  }, {
    icon: 'receipt',
    tone: 'danger',
    title: 'Meta Ads — fatura atrasada',
    sub: 'R$ 6.240,00 · venceu 25/11',
    to: 'financeiro',
    cta: 'Pagar'
  }, {
    icon: 'handshake',
    tone: 'info',
    title: 'Proposta SmartGym aguardando',
    sub: 'R$ 28.900 · enviada há 3 dias',
    to: 'vendas',
    cta: 'Abrir'
  }, {
    icon: 'plane',
    tone: 'neutral',
    title: 'Férias para aprovar',
    sub: 'Júlia Melo · 02/12 → 16/12',
    to: 'rh',
    cta: 'Revisar'
  }];
  const tint = {
    warning: ['var(--amber-50)', 'var(--amber-700)'],
    danger: ['var(--red-50)', 'var(--red-600)'],
    info: ['var(--sky-50)', 'var(--sky-600)'],
    neutral: ['var(--neutral-100)', 'var(--neutral-950)']
  };
  return /*#__PURE__*/React.createElement(Grid, null, /*#__PURE__*/React.createElement(Col, {
    xl: 4,
    lg: 5
  }, /*#__PURE__*/React.createElement(HeroCard, {
    label: "Faturamento de novembro",
    value: "248.390",
    suffix: ",90",
    delta: "+12,4%",
    caption: "vs. outubro \xB7 1.284 pedidos",
    onAdd: onNewSale,
    style: {
      flex: 1
    },
    actions: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
      variant: "glass-dark",
      size: "sm",
      iconRight: "download"
    }, "Relat\xF3rio"), /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      size: "sm",
      iconRight: "arrow-up-right",
      style: {
        border: 0
      },
      onClick: () => onNav('vendas')
    }, "Ver vendas"))
  })), /*#__PURE__*/React.createElement(Col, {
    xl: 5,
    lg: 7
  }, /*#__PURE__*/React.createElement(Card, {
    title: "Indicadores",
    action: /*#__PURE__*/React.createElement(Menu, {
      items: [{
        icon: 'calendar',
        label: 'Alterar período'
      }, {
        icon: 'layout-grid',
        label: 'Personalizar indicadores'
      }, {
        divider: true
      }, {
        icon: 'download',
        label: 'Exportar CSV'
      }]
    }),
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, minmax(0,1fr))',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement(StatCard, {
    icon: "shopping-bag",
    label: "Pedidos",
    value: "1.284",
    delta: "+8,2%"
  }), /*#__PURE__*/React.createElement(StatCard, {
    icon: "receipt",
    label: "Ticket m\xE9dio",
    prefix: "R$",
    value: "193,40",
    delta: "-2,1%"
  }), /*#__PURE__*/React.createElement(StatCard, {
    icon: "user-plus",
    label: "Novos clientes",
    value: "312",
    delta: "+14%"
  })))), /*#__PURE__*/React.createElement(Col, {
    xl: 3,
    lg: 12
  }, /*#__PURE__*/React.createElement(Card, {
    title: "Margem bruta",
    action: /*#__PURE__*/React.createElement(Badge, {
      tone: "success",
      dot: false,
      icon: "trending-up",
      size: "sm"
    }, "+1,8 p.p."),
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-caption)',
      color: 'var(--text-secondary)'
    }
  }, "Sa\xFAde da opera\xE7\xE3o"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      margin: '4px 0 12px'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      font: '600 22px/1 var(--font-display)'
    }
  }, "Excelente"), /*#__PURE__*/React.createElement("span", {
    style: {
      font: '500 20px/1 var(--font-display)'
    }
  }, "46%")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 4,
      height: 20
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: '72%',
      background: 'var(--neutral-950)',
      borderRadius: 4
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      background: 'var(--neutral-200)',
      borderRadius: 4
    }
  })))), /*#__PURE__*/React.createElement(Col, {
    xl: 8,
    lg: 12
  }, /*#__PURE__*/React.createElement(Card, {
    title: "Vendas por canal",
    subtitle: "Total no ano: R$ 1,24 mi",
    action: /*#__PURE__*/React.createElement(Select, {
      variant: "pill",
      align: "right",
      value: period,
      onChange: setPeriod,
      options: ['Este ano', 'Últimos 6 meses', 'Este trimestre']
    }),
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement(BarChart, {
    height: 210,
    highlightIndex: 10,
    barWidth: 22,
    formatY: v => v + 'k',
    formatValue: v => 'R$ ' + v + ' mil',
    series: [{
      key: 'loja',
      label: 'Loja física',
      color: 'var(--chart-1)'
    }, {
      key: 'online',
      label: 'E-commerce',
      color: 'var(--chart-2)'
    }],
    data: ALLE_DATA.salesByChannel
  }))), /*#__PURE__*/React.createElement(Col, {
    xl: 4,
    lg: 6
  }, /*#__PURE__*/React.createElement(Card, {
    title: "Receita por categoria",
    action: /*#__PURE__*/React.createElement(Select, {
      variant: "pill",
      align: "right",
      options: ['Novembro', 'Outubro']
    }),
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement(Tabs, {
    fullWidth: true,
    value: catTab,
    onChange: setCatTab,
    items: [{
      id: 'rec',
      label: 'Receita',
      meta: 'R$ 248k'
    }, {
      id: 'qtd',
      label: 'Unidades',
      meta: '3.912'
    }]
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 20,
      marginTop: 16
    }
  }, /*#__PURE__*/React.createElement(DonutChart, {
    size: 148,
    thickness: 18,
    centerLabel: catTab === 'rec' ? 'Receita' : 'Unidades',
    centerValue: catTab === 'rec' ? 'R$ 248k' : '3.912',
    segments: ALLE_DATA.revenueByCategory
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      minWidth: 0
    }
  }, ALLE_DATA.revenueByCategory.map(c => /*#__PURE__*/React.createElement("div", {
    key: c.label,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      minWidth: 34,
      height: 20,
      borderRadius: 6,
      background: c.color,
      color: c.color === 'var(--chart-1)' ? '#fff' : 'var(--neutral-950)',
      font: '600 10px/20px var(--font-ui)',
      textAlign: 'center'
    }
  }, c.value, "%"), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      font: '500 13px/1.2 var(--font-ui)',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    }
  }, c.label))))))), /*#__PURE__*/React.createElement(Col, {
    xl: 8,
    lg: 12,
    style: {
      order: 0
    }
  }, /*#__PURE__*/React.createElement(Card, {
    title: "Pedidos recentes",
    action: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Select, {
      variant: "pill",
      align: "right",
      options: ['Hoje', 'Esta semana']
    }), /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      iconRight: "arrow-right",
      onClick: () => onNav('vendas')
    }, "Ver todos")),
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement(DataTable, {
    dense: true,
    rows: ALLE_DATA.orders.slice(0, 6),
    columns: [{
      key: 'cliente',
      label: 'Cliente',
      render: r => /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
        style: {
          font: '600 13px/1.3 var(--font-ui)'
        }
      }, r.cliente), /*#__PURE__*/React.createElement("div", {
        style: {
          font: '400 11px/1.3 var(--font-mono)',
          color: 'var(--text-secondary)'
        }
      }, r.id))
    }, {
      key: 'canal',
      label: 'Canal'
    }, {
      key: 'data',
      label: 'Data',
      render: r => /*#__PURE__*/React.createElement("span", {
        style: {
          color: 'var(--text-secondary)'
        }
      }, r.data)
    }, {
      key: 'total',
      label: 'Total',
      align: 'right',
      render: r => /*#__PURE__*/React.createElement("b", {
        style: {
          fontWeight: 600
        }
      }, brl(r.total))
    }, {
      key: 'status',
      label: 'Status',
      render: r => /*#__PURE__*/React.createElement(Badge, {
        tone: ALLE_TONE[r.status]
      }, r.status)
    }]
  }))), /*#__PURE__*/React.createElement(Col, {
    xl: 4,
    lg: 6
  }, /*#__PURE__*/React.createElement(Card, {
    title: "Aten\xE7\xE3o hoje",
    subtitle: "4 itens precisam de a\xE7\xE3o",
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 8
    }
  }, alerts.map(a => /*#__PURE__*/React.createElement("div", {
    key: a.title,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: 10,
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 36,
      height: 36,
      borderRadius: 99,
      flex: 'none',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: tint[a.tone][0],
      color: tint[a.tone][1]
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: a.icon,
    size: 17
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: '600 13px/1.3 var(--font-ui)',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    }
  }, a.title), /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 12px/1.3 var(--font-ui)',
      color: 'var(--text-secondary)',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    }
  }, a.sub)), /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm",
    onClick: () => onNav(a.to)
  }, a.cta)))))));
}
window.DashboardScreen = DashboardScreen;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/adm-desktop/DashboardScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/adm-desktop/EstoqueScreen.jsx
try { (() => {
function EstoqueScreen({
  toast
}) {
  const {
    Card,
    StatCard,
    DataTable,
    Badge,
    Button,
    Select,
    SearchInput,
    Tag,
    Dialog,
    Input,
    Icon,
    SegmentedControl
  } = window.ALLE_DS;
  const [cat, setCat] = React.useState('Todos');
  const [edit, setEdit] = React.useState(null);
  const [qty, setQty] = React.useState('');
  const [kind, setKind] = React.useState('Entrada');
  const [products, setProducts] = React.useState(ALLE_DATA.products);
  const rows = products.filter(p => cat === 'Todos' || p.cat === cat);
  const low = products.filter(p => p.estoque < p.min);
  const save = () => {
    const n = parseInt(qty, 10) || 0;
    setProducts(ps => ps.map(p => p.sku === edit.sku ? {
      ...p,
      estoque: Math.max(0, p.estoque + (kind === 'Saída' ? -n : n))
    } : p));
    toast({
      title: 'Estoque atualizado',
      message: edit.nome + ' · ' + (kind === 'Saída' ? '-' : '+') + n + ' un'
    });
    setEdit(null);
    setQty('');
  };
  const movIcon = {
    Entrada: ['arrow-down-left', 'var(--green-100)', 'var(--green-700)'],
    Saída: ['arrow-up-right', 'var(--neutral-100)', 'var(--neutral-950)'],
    Ajuste: ['wrench', 'var(--amber-50)', 'var(--amber-700)'],
    Transferência: ['arrow-left-right', 'var(--sky-50)', 'var(--sky-600)']
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--layout-gap)'
    }
  }, /*#__PURE__*/React.createElement(Grid, null, /*#__PURE__*/React.createElement(Col, {
    xl: 3,
    lg: 3,
    md: 6
  }, /*#__PURE__*/React.createElement(StatCard, {
    variant: "card",
    icon: "boxes",
    label: "Itens em estoque",
    value: "8.942",
    suffix: "un",
    caption: "128 SKUs ativos"
  })), /*#__PURE__*/React.createElement(Col, {
    xl: 3,
    lg: 3,
    md: 6
  }, /*#__PURE__*/React.createElement(StatCard, {
    variant: "card",
    icon: "banknote",
    label: "Valor em estoque",
    prefix: "R$",
    value: "612.300",
    caption: "a pre\xE7o de custo"
  })), /*#__PURE__*/React.createElement(Col, {
    xl: 3,
    lg: 3,
    md: 6
  }, /*#__PURE__*/React.createElement(StatCard, {
    variant: "card",
    icon: "triangle-alert",
    label: "Baixo estoque",
    value: String(low.filter(p => p.estoque > 0).length),
    caption: "abaixo do m\xEDnimo"
  })), /*#__PURE__*/React.createElement(Col, {
    xl: 3,
    lg: 3,
    md: 6
  }, /*#__PURE__*/React.createElement(StatCard, {
    variant: "card",
    icon: "circle-off",
    label: "Esgotados",
    value: String(products.filter(p => p.estoque === 0).length),
    caption: "perdendo vendas agora"
  }))), /*#__PURE__*/React.createElement(Grid, null, /*#__PURE__*/React.createElement(Col, {
    xl: 8,
    lg: 12
  }, /*#__PURE__*/React.createElement(Card, {
    title: "Produtos",
    subtitle: "Clique em um produto para ajustar o estoque",
    action: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      size: "sm",
      iconLeft: "upload"
    }, "Importar"), /*#__PURE__*/React.createElement(Button, {
      size: "sm",
      iconLeft: "plus"
    }, "Novo produto")),
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      flexWrap: 'wrap',
      alignItems: 'center',
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement(SearchInput, {
    size: "sm",
    shortcut: [],
    placeholder: "Buscar por nome ou SKU",
    style: {
      width: 240
    }
  }), /*#__PURE__*/React.createElement(SegmentedControl, {
    size: "sm",
    options: ['Todos', 'Vestuário', 'Suplementos', 'Acessórios'],
    value: cat,
    onChange: setCat
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }), /*#__PURE__*/React.createElement(Select, {
    variant: "pill",
    align: "right",
    options: ['Todas as unidades', 'Matriz', 'Loja Moema', 'Loja Pinheiros', 'CD Barueri']
  })), /*#__PURE__*/React.createElement(DataTable, {
    rows: rows,
    rowKey: "sku",
    onRowClick: r => {
      setEdit(r);
      setKind('Entrada');
    },
    columns: [{
      key: 'nome',
      label: 'Produto',
      render: r => /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
        style: {
          font: '600 13px/1.3 var(--font-ui)'
        }
      }, r.nome), /*#__PURE__*/React.createElement("div", {
        style: {
          font: '400 11px/1.3 var(--font-mono)',
          color: 'var(--text-secondary)'
        }
      }, r.sku, " \xB7 ", r.cat))
    }, {
      key: 'estoque',
      label: 'Estoque',
      sortable: true,
      render: r => {
        const pct = Math.min(100, r.estoque / (r.min * 2) * 100);
        const c = r.estoque === 0 ? 'var(--red-500)' : r.estoque < r.min ? 'var(--amber-500)' : 'var(--neutral-950)';
        return /*#__PURE__*/React.createElement("div", {
          style: {
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            minWidth: 130
          }
        }, /*#__PURE__*/React.createElement("div", {
          style: {
            width: 56,
            height: 6,
            borderRadius: 99,
            background: 'var(--neutral-100)'
          }
        }, /*#__PURE__*/React.createElement("div", {
          style: {
            width: pct + '%',
            height: '100%',
            borderRadius: 99,
            background: c
          }
        })), /*#__PURE__*/React.createElement("span", {
          style: {
            font: '600 13px var(--font-ui)'
          }
        }, r.estoque), /*#__PURE__*/React.createElement("span", {
          style: {
            font: '400 11px var(--font-ui)',
            color: 'var(--text-tertiary)'
          }
        }, "/ m\xEDn ", r.min));
      }
    }, {
      key: 'vendidos',
      label: '30 dias',
      align: 'right'
    }, {
      key: 'preco',
      label: 'Preço',
      align: 'right',
      render: r => brl(r.preco)
    }, {
      key: 'status',
      label: 'Status',
      render: r => /*#__PURE__*/React.createElement(Badge, {
        tone: ALLE_TONE[stockStatus(r)]
      }, stockStatus(r))
    }]
  }))), /*#__PURE__*/React.createElement(Col, {
    xl: 4,
    lg: 12
  }, /*#__PURE__*/React.createElement(Card, {
    title: "Repor agora",
    subtitle: "Sugest\xE3o pela m\xE9dia de vendas",
    style: {
      flex: 'none'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 8
    }
  }, low.map(p => /*#__PURE__*/React.createElement("div", {
    key: p.sku,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: 10,
      borderRadius: 'var(--radius-md)',
      background: p.estoque === 0 ? 'var(--red-50)' : 'var(--amber-50)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: '600 13px/1.3 var(--font-ui)',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    }
  }, p.nome), /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 12px/1.3 var(--font-ui)',
      color: 'var(--text-secondary)'
    }
  }, p.estoque, " un \xB7 sugerido +", Math.max(p.min * 2 - p.estoque, 0), " un")), /*#__PURE__*/React.createElement(Button, {
    variant: "dark",
    size: "sm",
    onClick: () => toast({
      title: 'Pedido de compra criado',
      message: p.nome
    })
  }, "Comprar"))))), /*#__PURE__*/React.createElement(Card, {
    title: "Movimenta\xE7\xF5es",
    action: /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      iconRight: "arrow-right"
    }, "Hist\xF3rico"),
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column'
    }
  }, ALLE_DATA.movements.map((m, i) => {
    const [ic, bg, fg] = movIcon[m.tipo];
    return /*#__PURE__*/React.createElement("div", {
      key: i,
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '10px 0',
        borderTop: i ? '1px solid var(--border-subtle)' : 0
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        width: 34,
        height: 34,
        borderRadius: 99,
        flex: 'none',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: bg,
        color: fg
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: ic,
      size: 16
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        font: '600 13px/1.3 var(--font-ui)',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis'
      }
    }, m.produto), /*#__PURE__*/React.createElement("div", {
      style: {
        font: '400 12px/1.3 var(--font-ui)',
        color: 'var(--text-secondary)'
      }
    }, m.tipo, " \xB7 ", m.ref, " \xB7 ", m.quando)), /*#__PURE__*/React.createElement("b", {
      style: {
        font: '600 13px var(--font-ui)',
        color: m.qtd > 0 ? 'var(--text-positive)' : 'var(--text-primary)'
      }
    }, m.qtd > 0 ? '+' : '', m.qtd));
  }))))), /*#__PURE__*/React.createElement(Dialog, {
    open: !!edit,
    onClose: () => setEdit(null),
    icon: "package",
    title: "Ajustar estoque",
    description: edit ? edit.nome + ' · ' + edit.sku + ' · atual ' + edit.estoque + ' un' : '',
    footer: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      onClick: () => setEdit(null)
    }, "Cancelar"), /*#__PURE__*/React.createElement(Button, {
      onClick: save,
      disabled: !qty
    }, "Salvar ajuste"))
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement(SegmentedControl, {
    fullWidth: true,
    options: ['Entrada', 'Saída', 'Ajuste'],
    value: kind,
    onChange: setKind
  }), /*#__PURE__*/React.createElement(Input, {
    label: "Quantidade",
    type: "number",
    suffix: "un",
    placeholder: "0",
    value: qty,
    onChange: e => setQty(e.target.value)
  }), /*#__PURE__*/React.createElement(Select, {
    label: "Motivo",
    options: ['Compra de fornecedor', 'Venda balcão', 'Avaria', 'Inventário', 'Transferência entre unidades']
  }))));
}
window.EstoqueScreen = EstoqueScreen;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/adm-desktop/EstoqueScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/adm-desktop/FinanceiroScreen.jsx
try { (() => {
function FinanceiroScreen({
  toast
}) {
  const {
    Card,
    HeroCard,
    StatCard,
    AreaChart,
    DonutChart,
    DataTable,
    Badge,
    Button,
    Select,
    Tabs,
    SegmentedControl,
    IconButton,
    Menu
  } = window.ALLE_DS;
  const [flow, setFlow] = React.useState('entradas');
  const [filter, setFilter] = React.useState('Todas');
  const cf = ALLE_DATA.cashflow;
  const bills = ALLE_DATA.bills.filter(b => filter === 'Todas' || (filter === 'A pagar' ? b.valor < 0 : b.valor > 0));
  return /*#__PURE__*/React.createElement(Grid, null, /*#__PURE__*/React.createElement(Col, {
    xl: 4,
    lg: 5
  }, /*#__PURE__*/React.createElement(HeroCard, {
    tone: "light",
    label: "Saldo em caixa",
    value: "184.920",
    suffix: ",40",
    caption: "3 contas \xB7 atualizado \xE0s 14:40",
    onAdd: () => {},
    style: {
      flex: 1
    },
    actions: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
      size: "sm",
      iconLeft: "arrow-down-left"
    }, "Receber"), /*#__PURE__*/React.createElement(Button, {
      variant: "glass",
      size: "sm",
      iconLeft: "arrow-up-right"
    }, "Pagar"))
  })), /*#__PURE__*/React.createElement(Col, {
    xl: 8,
    lg: 7
  }, /*#__PURE__*/React.createElement(Card, {
    title: "Resumo de novembro",
    action: /*#__PURE__*/React.createElement(Select, {
      variant: "pill",
      align: "right",
      options: ['Novembro', 'Outubro', 'Setembro']
    }),
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement(StatCard, {
    icon: "arrow-down-left",
    label: "Receitas",
    prefix: "R$",
    value: "268.140",
    delta: "+16%"
  }), /*#__PURE__*/React.createElement(StatCard, {
    icon: "arrow-up-right",
    label: "Despesas",
    prefix: "R$",
    value: "196.300",
    delta: "+6,5%",
    deltaTone: "warning"
  }), /*#__PURE__*/React.createElement(StatCard, {
    icon: "piggy-bank",
    label: "Lucro l\xEDquido",
    prefix: "R$",
    value: "71.840",
    delta: "+52%"
  }), /*#__PURE__*/React.createElement(StatCard, {
    icon: "calendar-clock",
    label: "A pagar (7 dias)",
    prefix: "R$",
    value: "173.520",
    caption: "4 contas"
  })))), /*#__PURE__*/React.createElement(Col, {
    xl: 8,
    lg: 12
  }, /*#__PURE__*/React.createElement(Card, {
    title: "Fluxo de caixa",
    subtitle: "\xDAltimos 6 meses \xB7 valores em milhares",
    action: /*#__PURE__*/React.createElement(SegmentedControl, {
      size: "sm",
      value: flow,
      onChange: setFlow,
      options: [{
        value: 'entradas',
        label: 'Entradas'
      }, {
        value: 'saidas',
        label: 'Saídas'
      }]
    }),
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 24,
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-caption)',
      color: 'var(--text-secondary)'
    }
  }, "M\xE9dia mensal"), /*#__PURE__*/React.createElement("div", {
    style: {
      font: '500 22px/1.1 var(--font-display)'
    }
  }, brl(cf[flow].reduce((a, b) => a + b, 0) / 6 * 1000, 0))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-caption)',
      color: 'var(--text-secondary)'
    }
  }, "Novembro"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      font: '500 22px/1.1 var(--font-display)'
    }
  }, brl(cf[flow][5] * 1000, 0)), /*#__PURE__*/React.createElement(Badge, {
    tone: flow === 'entradas' ? 'success' : 'warning',
    dot: false,
    icon: "trending-up",
    size: "sm"
  }, flow === 'entradas' ? '+16%' : '+6,5%')))), /*#__PURE__*/React.createElement(AreaChart, {
    height: 200,
    data: cf[flow],
    labels: cf.labels,
    highlightIndex: 5,
    formatY: v => v + 'k',
    formatValue: v => brl(v * 1000, 0),
    color: flow === 'entradas' ? 'var(--green-400)' : 'var(--neutral-950)',
    lineColor: flow === 'entradas' ? 'var(--green-600)' : 'var(--neutral-950)'
  }))), /*#__PURE__*/React.createElement(Col, {
    xl: 4,
    lg: 12
  }, /*#__PURE__*/React.createElement(Card, {
    title: "Despesas por categoria",
    action: /*#__PURE__*/React.createElement(Menu, {
      items: [{
        icon: 'list',
        label: 'Ver lançamentos'
      }, {
        icon: 'download',
        label: 'Exportar'
      }]
    }),
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'center',
      margin: '4px 0 12px'
    }
  }, /*#__PURE__*/React.createElement(DonutChart, {
    size: 170,
    thickness: 20,
    centerLabel: "Total",
    centerValue: "R$ 196k",
    segments: ALLE_DATA.expenses
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 8
    }
  }, ALLE_DATA.expenses.map(e => /*#__PURE__*/React.createElement("div", {
    key: e.label,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      font: '500 13px/1.2 var(--font-ui)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 10,
      height: 10,
      borderRadius: 3,
      background: e.color
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1
    }
  }, e.label), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-secondary)'
    }
  }, e.value, "%"), /*#__PURE__*/React.createElement("b", {
    style: {
      fontWeight: 600,
      minWidth: 80,
      textAlign: 'right'
    }
  }, brl(196300 * e.value / 100, 0))))))), /*#__PURE__*/React.createElement(Col, {
    xl: 12
  }, /*#__PURE__*/React.createElement(Card, {
    title: "Contas a pagar e receber",
    action: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(SegmentedControl, {
      size: "sm",
      value: filter,
      onChange: setFilter,
      options: ['Todas', 'A pagar', 'A receber']
    }), /*#__PURE__*/React.createElement(Button, {
      size: "sm",
      iconLeft: "plus"
    }, "Lan\xE7amento"))
  }, /*#__PURE__*/React.createElement(DataTable, {
    selectable: true,
    rows: bills,
    columns: [{
      key: 'desc',
      label: 'Descrição',
      render: r => /*#__PURE__*/React.createElement("span", {
        style: {
          font: '600 13px var(--font-ui)'
        }
      }, r.desc)
    }, {
      key: 'cat',
      label: 'Categoria'
    }, {
      key: 'venc',
      label: 'Vencimento',
      sortable: true
    }, {
      key: 'valor',
      label: 'Valor',
      align: 'right',
      render: r => /*#__PURE__*/React.createElement("b", {
        style: {
          fontWeight: 600,
          color: r.valor > 0 ? 'var(--text-positive)' : 'var(--text-primary)'
        }
      }, r.valor > 0 ? '+ ' : '', brl(r.valor))
    }, {
      key: 'status',
      label: 'Status',
      render: r => /*#__PURE__*/React.createElement(Badge, {
        tone: ALLE_TONE[r.status]
      }, r.status)
    }, {
      key: 'act',
      label: '',
      align: 'right',
      render: r => r.status === 'Vence hoje' || r.status === 'Atrasado' ? /*#__PURE__*/React.createElement(Button, {
        size: "sm",
        variant: "dark",
        onClick: () => toast({
          title: 'Pagamento agendado',
          message: r.desc
        })
      }, "Pagar") : /*#__PURE__*/React.createElement(Menu, {
        items: [{
          icon: 'check',
          label: 'Marcar como pago'
        }, {
          icon: 'pencil',
          label: 'Editar'
        }, {
          icon: 'paperclip',
          label: 'Anexar comprovante'
        }, {
          divider: true
        }, {
          icon: 'trash-2',
          label: 'Excluir',
          danger: true
        }]
      })
    }]
  }))));
}
window.FinanceiroScreen = FinanceiroScreen;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/adm-desktop/FinanceiroScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/adm-desktop/MarketingScreen.jsx
try { (() => {
function MarketingScreen({
  toast
}) {
  const {
    Card,
    StatCard,
    DataTable,
    Badge,
    Button,
    Select,
    BarChart,
    DotMeter,
    ProgressBar,
    Switch,
    IconButton,
    Tag
  } = window.ALLE_DS;
  const [camps, setCamps] = React.useState(ALLE_DATA.campaigns);
  const toggle = id => setCamps(cs => cs.map(c => c.id === id ? {
    ...c,
    status: c.status === 'Ativa' ? 'Pausada' : 'Ativa'
  } : c));
  return /*#__PURE__*/React.createElement(Grid, null, /*#__PURE__*/React.createElement(Col, {
    xl: 3,
    lg: 3,
    md: 6
  }, /*#__PURE__*/React.createElement(StatCard, {
    variant: "card",
    icon: "megaphone",
    label: "Investimento no m\xEAs",
    prefix: "R$",
    value: "12.850",
    caption: "de R$ 18.400 planejados"
  })), /*#__PURE__*/React.createElement(Col, {
    xl: 3,
    lg: 3,
    md: 6
  }, /*#__PURE__*/React.createElement(StatCard, {
    variant: "card",
    icon: "user-round-plus",
    label: "Leads",
    value: "2.340",
    delta: "+31%"
  })), /*#__PURE__*/React.createElement(Col, {
    xl: 3,
    lg: 3,
    md: 6
  }, /*#__PURE__*/React.createElement(StatCard, {
    variant: "card",
    icon: "target",
    label: "CAC",
    prefix: "R$",
    value: "5,49",
    delta: "-12%",
    deltaTone: "success"
  })), /*#__PURE__*/React.createElement(Col, {
    xl: 3,
    lg: 3,
    md: 6
  }, /*#__PURE__*/React.createElement(StatCard, {
    variant: "card",
    icon: "trending-up",
    label: "ROAS m\xE9dio",
    value: "4,4",
    suffix: "x",
    delta: "+0,6x"
  })), /*#__PURE__*/React.createElement(Col, {
    xl: 12
  }, /*#__PURE__*/React.createElement(Card, {
    title: "Campanhas",
    action: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Select, {
      variant: "pill",
      align: "right",
      options: ['Todos os canais', 'Meta Ads', 'Google Ads', 'Instagram', 'E-mail', 'B2B']
    }), /*#__PURE__*/React.createElement(Button, {
      size: "sm",
      iconLeft: "plus"
    }, "Nova campanha"))
  }, /*#__PURE__*/React.createElement(DataTable, {
    rows: camps,
    columns: [{
      key: 'nome',
      label: 'Campanha',
      render: r => /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
        style: {
          font: '600 13px/1.3 var(--font-ui)'
        }
      }, r.nome), /*#__PURE__*/React.createElement("div", {
        style: {
          font: '400 12px/1.3 var(--font-ui)',
          color: 'var(--text-secondary)'
        }
      }, r.canal))
    }, {
      key: 'gasto',
      label: 'Orçamento usado',
      render: r => /*#__PURE__*/React.createElement("div", {
        style: {
          minWidth: 180
        }
      }, /*#__PURE__*/React.createElement(ProgressBar, {
        value: r.gasto,
        max: r.orcamento,
        height: 6,
        variant: r.status === 'Pausada' ? 'neutral' : 'ink',
        label: brl(r.gasto, 0),
        valueLabel: /*#__PURE__*/React.createElement("span", {
          style: {
            fontWeight: 500,
            color: 'var(--text-secondary)'
          }
        }, "de ", brl(r.orcamento, 0))
      }))
    }, {
      key: 'leads',
      label: 'Leads',
      align: 'right',
      render: r => r.leads.toLocaleString('pt-BR')
    }, {
      key: 'roas',
      label: 'ROAS',
      align: 'right',
      render: r => r.roas ? /*#__PURE__*/React.createElement("b", {
        style: {
          fontWeight: 600
        }
      }, r.roas.toLocaleString('pt-BR'), "x") : '—'
    }, {
      key: 'status',
      label: 'Status',
      render: r => /*#__PURE__*/React.createElement(Badge, {
        tone: ALLE_TONE[r.status]
      }, r.status)
    }, {
      key: 'on',
      label: 'Veiculação',
      align: 'right',
      render: r => r.status === 'Agendada' ? /*#__PURE__*/React.createElement("span", {
        style: {
          font: 'var(--type-caption)',
          color: 'var(--text-secondary)'
        }
      }, "inicia 01/12") : /*#__PURE__*/React.createElement(Switch, {
        size: "sm",
        checked: r.status === 'Ativa',
        onChange: () => toggle(r.id)
      })
    }]
  }))), /*#__PURE__*/React.createElement(Col, {
    xl: 8,
    lg: 12
  }, /*#__PURE__*/React.createElement(Card, {
    title: "Leads por semana",
    subtitle: "Novembro \xB7 pago vs. org\xE2nico",
    action: /*#__PURE__*/React.createElement(Select, {
      variant: "pill",
      align: "right",
      options: ['Novembro', 'Outubro']
    }),
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement(BarChart, {
    height: 200,
    mode: "grouped",
    barWidth: 44,
    highlightIndex: 3,
    series: [{
      key: 'pago',
      label: 'Mídia paga',
      color: 'var(--chart-1)'
    }, {
      key: 'organico',
      label: 'Orgânico',
      color: 'var(--chart-2)'
    }],
    data: ALLE_DATA.leadsWeekly
  }))), /*#__PURE__*/React.createElement(Col, {
    xl: 4,
    lg: 12
  }, /*#__PURE__*/React.createElement(Card, {
    variant: "frost",
    padding: 24,
    style: {
      flex: 1,
      justifyContent: 'space-between'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: '500 13px var(--font-ui)',
      color: 'var(--text-secondary)'
    }
  }, "Taxa de recompra"), /*#__PURE__*/React.createElement("div", {
    style: {
      font: '500 64px/1 var(--font-display)',
      letterSpacing: '-0.03em',
      margin: '12px 0'
    }
  }, "68%"), /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-body-sm)',
      color: 'var(--text-secondary)',
      maxWidth: 260,
      margin: '0 auto'
    }
  }, "dos clientes compraram de novo em at\xE9 90 dias.")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'center',
      marginTop: 20
    }
  }, /*#__PURE__*/React.createElement(DotMeter, {
    value: 7,
    size: 22
  })))));
}
window.MarketingScreen = MarketingScreen;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/adm-desktop/MarketingScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/adm-desktop/RHScreen.jsx
try { (() => {
function RHScreen({
  toast
}) {
  const {
    Card,
    StatCard,
    DataTable,
    Badge,
    Button,
    Select,
    SearchInput,
    Avatar,
    ProgressBar,
    Icon,
    Tabs,
    IconButton,
    Menu
  } = window.ALLE_DS;
  const [reqs, setReqs] = React.useState(ALLE_DATA.requests);
  const [tab, setTab] = React.useState('todos');
  const people = ALLE_DATA.people.filter(p => tab === 'todos' || (tab === 'ferias' ? p.status === 'Férias' : p.status === 'Afastado'));
  const decide = (r, ok) => {
    setReqs(x => x.filter(y => y.id !== r.id));
    toast({
      tone: ok ? 'success' : 'info',
      title: ok ? 'Solicitação aprovada' : 'Solicitação recusada',
      message: r.tipo + ' · ' + r.nome
    });
  };
  const maxH = Math.max(...ALLE_DATA.headcount.map(h => h[1]));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--layout-gap)'
    }
  }, /*#__PURE__*/React.createElement(Grid, null, /*#__PURE__*/React.createElement(Col, {
    xl: 3,
    lg: 3,
    md: 6
  }, /*#__PURE__*/React.createElement(StatCard, {
    variant: "card",
    icon: "users",
    label: "Colaboradores",
    value: "86",
    delta: "+4",
    caption: "4 admiss\xF5es no m\xEAs"
  })), /*#__PURE__*/React.createElement(Col, {
    xl: 3,
    lg: 3,
    md: 6
  }, /*#__PURE__*/React.createElement(StatCard, {
    variant: "card",
    icon: "plane",
    label: "Em f\xE9rias",
    value: "6",
    caption: "2 retornam esta semana"
  })), /*#__PURE__*/React.createElement(Col, {
    xl: 3,
    lg: 3,
    md: 6
  }, /*#__PURE__*/React.createElement(StatCard, {
    variant: "card",
    icon: "user-minus",
    label: "Turnover (12m)",
    value: "1,8",
    suffix: "%",
    delta: "-0,4 p.p.",
    deltaTone: "success"
  })), /*#__PURE__*/React.createElement(Col, {
    xl: 3,
    lg: 3,
    md: 6
  }, /*#__PURE__*/React.createElement(StatCard, {
    variant: "card",
    icon: "wallet",
    label: "Folha de novembro",
    prefix: "R$",
    value: "142.300",
    caption: "paga em 05/12"
  }))), /*#__PURE__*/React.createElement(Grid, null, /*#__PURE__*/React.createElement(Col, {
    xl: 8,
    lg: 12
  }, /*#__PURE__*/React.createElement(Card, {
    title: "Colaboradores",
    action: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(SearchInput, {
      size: "sm",
      shortcut: [],
      placeholder: "Buscar pessoa",
      style: {
        width: 200
      }
    }), /*#__PURE__*/React.createElement(Button, {
      size: "sm",
      iconLeft: "user-plus"
    }, "Admitir")),
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement(Tabs, {
    value: tab,
    onChange: setTab,
    items: [{
      id: 'todos',
      label: 'Todos',
      count: 86
    }, {
      id: 'ferias',
      label: 'Férias',
      count: 6
    }, {
      id: 'afast',
      label: 'Afastados',
      count: 1
    }],
    style: {
      marginBottom: 12
    }
  }), /*#__PURE__*/React.createElement(DataTable, {
    rows: people,
    columns: [{
      key: 'nome',
      label: 'Nome',
      sortable: true,
      render: r => /*#__PURE__*/React.createElement("div", {
        style: {
          display: 'flex',
          alignItems: 'center',
          gap: 10
        }
      }, /*#__PURE__*/React.createElement(Avatar, {
        name: r.nome,
        size: 32
      }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
        style: {
          font: '600 13px/1.3 var(--font-ui)'
        }
      }, r.nome), /*#__PURE__*/React.createElement("div", {
        style: {
          font: '400 12px/1.3 var(--font-ui)',
          color: 'var(--text-secondary)'
        }
      }, r.cargo)))
    }, {
      key: 'setor',
      label: 'Setor'
    }, {
      key: 'unidade',
      label: 'Unidade'
    }, {
      key: 'admissao',
      label: 'Admissão',
      render: r => /*#__PURE__*/React.createElement("span", {
        style: {
          font: 'var(--type-data)'
        }
      }, r.admissao)
    }, {
      key: 'status',
      label: 'Status',
      render: r => /*#__PURE__*/React.createElement(Badge, {
        tone: ALLE_TONE[r.status]
      }, r.status)
    }, {
      key: 'a',
      label: '',
      align: 'right',
      render: () => /*#__PURE__*/React.createElement(Menu, {
        items: [{
          icon: 'user',
          label: 'Ver perfil'
        }, {
          icon: 'file-text',
          label: 'Holerites'
        }, {
          icon: 'plane',
          label: 'Registrar férias'
        }, {
          divider: true
        }, {
          icon: 'user-x',
          label: 'Desligar',
          danger: true
        }]
      })
    }]
  }))), /*#__PURE__*/React.createElement(Col, {
    xl: 4,
    lg: 12
  }, /*#__PURE__*/React.createElement(Card, {
    title: "Solicita\xE7\xF5es",
    subtitle: reqs.length ? reqs.length + ' aguardando aprovação' : 'Tudo em dia',
    style: {
      flex: 'none'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 8
    }
  }, reqs.length === 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '20px 0',
      textAlign: 'center',
      font: 'var(--type-body-sm)',
      color: 'var(--text-secondary)'
    }
  }, "Nenhuma solicita\xE7\xE3o pendente."), reqs.map(r => /*#__PURE__*/React.createElement("div", {
    key: r.id,
    style: {
      padding: 12,
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)',
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    name: r.nome,
    size: 32
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: '600 13px/1.3 var(--font-ui)'
    }
  }, r.nome), /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 12px/1.3 var(--font-ui)',
      color: 'var(--text-secondary)'
    }
  }, r.detalhe)), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
      font: '600 11px var(--font-ui)',
      color: 'var(--text-secondary)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: r.icon,
    size: 13
  }), r.tipo)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement(Button, {
    size: "sm",
    variant: "secondary",
    fullWidth: true,
    onClick: () => decide(r, false)
  }, "Recusar"), /*#__PURE__*/React.createElement(Button, {
    size: "sm",
    variant: "success",
    iconLeft: "check",
    fullWidth: true,
    onClick: () => decide(r, true)
  }, "Aprovar")))))), /*#__PURE__*/React.createElement(Card, {
    title: "Equipe por setor",
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 12
    }
  }, ALLE_DATA.headcount.map(([s, n], i) => /*#__PURE__*/React.createElement("div", {
    key: s,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 96,
      font: '500 13px var(--font-ui)'
    }
  }, s), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 10,
      borderRadius: 99,
      background: 'var(--neutral-100)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: n / maxH * 100 + '%',
      height: '100%',
      borderRadius: 99,
      background: i === 0 ? 'var(--neutral-950)' : 'var(--neutral-300)'
    }
  })), /*#__PURE__*/React.createElement("b", {
    style: {
      width: 24,
      textAlign: 'right',
      font: '600 13px var(--font-ui)'
    }
  }, n))))))));
}
window.RHScreen = RHScreen;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/adm-desktop/RHScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/adm-desktop/Shell.jsx
try { (() => {
const BPContext = React.createContext('xl');
function useBreakpoint() {
  const get = () => window.innerWidth >= 1380 ? 'xl' : window.innerWidth >= 1080 ? 'lg' : 'md';
  const [bp, setBp] = React.useState(get);
  React.useEffect(() => {
    const f = () => setBp(get());
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  return bp;
}
function Grid({
  children,
  style
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(12, minmax(0, 1fr))',
      gap: 'var(--layout-gap)',
      alignItems: 'stretch',
      ...style
    }
  }, children);
}
function Col({
  xl = 12,
  lg,
  md = 12,
  children,
  style
}) {
  const bp = React.useContext(BPContext);
  const n = bp === 'xl' ? xl : bp === 'lg' ? lg || xl : md;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      gridColumn: 'span ' + n,
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--layout-gap)',
      ...style
    }
  }, children);
}
const ADM_NAV = [{
  id: 'dashboard',
  icon: 'layout-dashboard',
  label: 'Dashboard',
  title: 'Dashboard',
  sub: '“Visão geral do negócio em tempo real.”'
}, {
  id: 'vendas',
  icon: 'shopping-bag',
  label: 'Vendas',
  badge: 9,
  title: 'Vendas & Comercial',
  sub: '“Acompanhe pedidos, pipeline e metas da equipe.”'
}, {
  id: 'estoque',
  icon: 'package',
  label: 'Estoque',
  badge: 3,
  title: 'Estoque',
  sub: '“Produtos, níveis mínimos e movimentações.”'
}, {
  id: 'financeiro',
  icon: 'wallet',
  label: 'Financeiro',
  title: 'Financeiro',
  sub: '“Caixa, contas a pagar e a receber.”'
}, {
  id: 'rh',
  icon: 'users',
  label: 'RH',
  title: 'Recursos humanos',
  sub: '“Equipe, solicitações e folha.”'
}, {
  id: 'marketing',
  icon: 'megaphone',
  label: 'Marketing',
  title: 'Marketing',
  sub: '“Campanhas, leads e retorno do investimento.”'
}];
function Sidebar({
  route,
  onNav,
  collapsed,
  onToggle
}) {
  const {
    NavItem,
    ProgressBar,
    Button,
    Avatar,
    Icon,
    IconButton
  } = window.ALLE_DS;
  const overline = t => !collapsed && /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-overline)',
      letterSpacing: 'var(--tracking-caps)',
      color: 'var(--text-tertiary)',
      padding: '0 12px',
      marginTop: 8
    }
  }, t);
  return /*#__PURE__*/React.createElement("aside", {
    style: {
      width: collapsed ? 'var(--layout-sidebar-collapsed)' : 'var(--layout-sidebar)',
      flex: 'none',
      height: '100vh',
      position: 'sticky',
      top: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
      padding: collapsed ? '16px 14px' : 16,
      background: 'var(--surface-app)',
      borderRight: '1px solid var(--border-subtle)',
      transition: 'width var(--dur-slow) var(--ease-out)',
      overflowY: 'auto',
      overflowX: 'hidden',
      alignItems: collapsed ? 'center' : 'stretch'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      height: 40,
      marginBottom: 4
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/logo/alle-logo-black.png",
    alt: "ALLE Fitness",
    style: {
      width: 40,
      height: 40,
      borderRadius: 10,
      objectFit: 'cover',
      flex: 'none'
    }
  }), !collapsed && /*#__PURE__*/React.createElement("span", {
    style: {
      font: '600 16px/1 var(--font-display)',
      flex: 1
    }
  }, "ADM"), !collapsed && /*#__PURE__*/React.createElement(IconButton, {
    icon: "panel-left-close",
    variant: "ghost",
    size: "sm",
    label: "Recolher menu",
    onClick: onToggle
  })), collapsed && /*#__PURE__*/React.createElement(IconButton, {
    icon: "panel-left-open",
    variant: "ghost",
    size: "sm",
    label: "Expandir menu",
    onClick: onToggle
  }), !collapsed && /*#__PURE__*/React.createElement("button", {
    type: "button",
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: 10,
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)',
      background: 'var(--surface-card)',
      boxShadow: 'var(--shadow-xs)',
      cursor: 'pointer',
      textAlign: 'left',
      marginBottom: 4
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    name: ALLE_DATA.user.name,
    size: 32
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'block',
      font: '600 13px/1.2 var(--font-ui)'
    }
  }, ALLE_DATA.company.name), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'block',
      font: 'var(--type-caption)',
      color: 'var(--text-secondary)'
    }
  }, ALLE_DATA.company.unit)), /*#__PURE__*/React.createElement(Icon, {
    name: "chevrons-up-down",
    size: 16,
    color: "var(--text-secondary)"
  })), overline('MENU PRINCIPAL'), ADM_NAV.map(n => /*#__PURE__*/React.createElement(NavItem, {
    key: n.id,
    icon: n.icon,
    label: n.label,
    badge: n.badge,
    active: route === n.id,
    collapsed: collapsed,
    onClick: () => onNav(n.id)
  })), overline('PREFERÊNCIAS'), /*#__PURE__*/React.createElement(NavItem, {
    icon: "chart-pie",
    label: "Relat\xF3rios",
    collapsed: collapsed
  }), /*#__PURE__*/React.createElement(NavItem, {
    icon: "settings",
    label: "Configura\xE7\xF5es",
    collapsed: collapsed
  }), /*#__PURE__*/React.createElement(NavItem, {
    icon: "circle-help",
    label: "Central de ajuda",
    collapsed: collapsed
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }), !collapsed && /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 16,
      borderRadius: 'var(--radius-xl)',
      background: 'var(--gradient-sheen-dark), var(--neutral-950)',
      border: '1px solid var(--neutral-900)',
      color: 'var(--neutral-0)',
      display: 'flex',
      flexDirection: 'column',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-caption)',
      color: 'var(--neutral-400)'
    }
  }, "Meta de novembro"), /*#__PURE__*/React.createElement("div", {
    style: {
      font: '500 22px/1.1 var(--font-display)',
      letterSpacing: '-0.02em',
      marginTop: 4
    }
  }, "R$ 248k ", /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: 'var(--neutral-400)'
    }
  }, "de 320k"))), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 6,
      borderRadius: 99,
      background: 'rgba(255,255,255,.16)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: '78%',
      height: '100%',
      borderRadius: 99,
      background: 'var(--neutral-0)'
    }
  })), /*#__PURE__*/React.createElement(Button, {
    variant: "glass-dark",
    size: "sm",
    iconRight: "arrow-up-right",
    fullWidth: true,
    onClick: () => onNav('vendas')
  }, "Ver metas")));
}
function Topbar({
  title,
  sub,
  onNewSale
}) {
  const {
    SearchInput,
    IconButton,
    Avatar,
    Button,
    Menu
  } = window.ALLE_DS;
  const bp = React.useContext(BPContext);
  return /*#__PURE__*/React.createElement("header", {
    style: {
      position: 'sticky',
      top: 0,
      zIndex: 'var(--z-sticky)',
      height: 'var(--layout-topbar)',
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      padding: '0 var(--layout-page-pad)',
      background: 'rgba(246,246,246,.88)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("h1", {
    style: {
      margin: 0,
      font: '600 18px/1.2 var(--font-display)'
    }
  }, title), /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-caption)',
      color: 'var(--text-secondary)',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    }
  }, sub)), bp !== 'md' && /*#__PURE__*/React.createElement(SearchInput, {
    placeholder: "Buscar pedidos, produtos, pessoas\u2026",
    style: {
      width: 340
    }
  }), bp === 'md' && /*#__PURE__*/React.createElement(IconButton, {
    icon: "search",
    label: "Buscar"
  }), /*#__PURE__*/React.createElement(IconButton, {
    icon: "bell",
    label: "Notifica\xE7\xF5es",
    dot: true
  }), /*#__PURE__*/React.createElement(IconButton, {
    icon: "settings",
    label: "Configura\xE7\xF5es"
  }), /*#__PURE__*/React.createElement(Button, {
    iconLeft: "plus",
    onClick: onNewSale
  }, "Nova venda"), /*#__PURE__*/React.createElement(Menu, {
    width: 230,
    trigger: /*#__PURE__*/React.createElement(Avatar, {
      name: ALLE_DATA.user.name,
      size: 40,
      status: "online"
    }),
    items: [{
      header: ALLE_DATA.user.name + ' · ' + ALLE_DATA.user.role
    }, {
      icon: 'user',
      label: 'Meu perfil'
    }, {
      icon: 'building-2',
      label: 'Trocar unidade',
      shortcut: '⌘U'
    }, {
      icon: 'settings',
      label: 'Preferências'
    }, {
      divider: true
    }, {
      icon: 'log-out',
      label: 'Sair',
      danger: true
    }]
  }));
}
function SectionTitle({
  children,
  right
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: 0,
      font: '600 15px/1.2 var(--font-ui)'
    }
  }, children), right);
}
Object.assign(window, {
  BPContext,
  useBreakpoint,
  Grid,
  Col,
  ADM_NAV,
  Sidebar,
  Topbar,
  SectionTitle
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/adm-desktop/Shell.jsx", error: String((e && e.message) || e) }); }

// ui_kits/adm-desktop/VendasScreen.jsx
try { (() => {
function VendasScreen({
  onNewSale,
  toast
}) {
  const {
    Card,
    StatCard,
    DataTable,
    Badge,
    Button,
    Select,
    SearchInput,
    Tag,
    Tabs,
    SegmentedControl,
    Avatar,
    ProgressBar,
    IconButton,
    Icon
  } = window.ALLE_DS;
  const [tab, setTab] = React.useState('pedidos');
  const [status, setStatus] = React.useState('Todos');
  const [q, setQ] = React.useState('');
  const [sel, setSel] = React.useState([]);
  const statuses = ['Todos', 'Pago', 'Pendente', 'Em separação', 'Enviado', 'Cancelado'];
  const rows = ALLE_DATA.orders.filter(o => (status === 'Todos' || o.status === status) && (o.cliente + o.id + o.itens).toLowerCase().includes(q.toLowerCase()));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--layout-gap)'
    }
  }, /*#__PURE__*/React.createElement(Grid, null, /*#__PURE__*/React.createElement(Col, {
    xl: 3,
    lg: 3,
    md: 6
  }, /*#__PURE__*/React.createElement(StatCard, {
    variant: "card",
    icon: "banknote",
    label: "Vendas hoje",
    prefix: "R$",
    value: "8.420",
    delta: "+6,3%",
    caption: "46 pedidos"
  })), /*#__PURE__*/React.createElement(Col, {
    xl: 3,
    lg: 3,
    md: 6
  }, /*#__PURE__*/React.createElement(StatCard, {
    variant: "card",
    icon: "shopping-cart",
    label: "Convers\xE3o e-commerce",
    value: "3,8",
    suffix: "%",
    delta: "+0,4 p.p."
  })), /*#__PURE__*/React.createElement(Col, {
    xl: 3,
    lg: 3,
    md: 6
  }, /*#__PURE__*/React.createElement(StatCard, {
    variant: "card",
    icon: "handshake",
    label: "Pipeline B2B",
    prefix: "R$",
    value: "63.317",
    caption: "7 neg\xF3cios abertos"
  })), /*#__PURE__*/React.createElement(Col, {
    xl: 3,
    lg: 3,
    md: 6
  }, /*#__PURE__*/React.createElement(StatCard, {
    variant: "card",
    icon: "rotate-ccw",
    label: "Devolu\xE7\xF5es",
    value: "1,2",
    suffix: "%",
    delta: "-0,3 p.p.",
    deltaTone: "success"
  }))), /*#__PURE__*/React.createElement(Card, {
    padding: 0,
    style: {
      gap: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '4px 20px 0'
    }
  }, /*#__PURE__*/React.createElement(Tabs, {
    value: tab,
    onChange: setTab,
    items: [{
      id: 'pedidos',
      label: 'Pedidos',
      count: 128
    }, {
      id: 'pipeline',
      label: 'Pipeline comercial',
      count: 7
    }, {
      id: 'equipe',
      label: 'Equipe & metas'
    }],
    style: {
      boxShadow: 'none'
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      borderTop: '1px solid var(--border-subtle)',
      padding: 20
    }
  }, tab === 'pedidos' && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      flexWrap: 'wrap',
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement(SearchInput, {
    size: "sm",
    shortcut: [],
    placeholder: "Buscar pedido ou cliente",
    value: q,
    onChange: e => setQ(e.target.value),
    style: {
      width: 260
    }
  }), /*#__PURE__*/React.createElement(Select, {
    variant: "pill",
    align: "right",
    options: ['Todos os canais', 'Loja física', 'E-commerce', 'Atacado']
  }), /*#__PURE__*/React.createElement(Tag, {
    icon: "calendar",
    onRemove: () => {}
  }, "01\u201328 nov"), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }), sel.length > 0 && /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--type-label)',
      color: 'var(--text-secondary)'
    }
  }, sel.length, " selecionado(s)"), /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm",
    iconLeft: "download",
    onClick: () => toast({
      title: 'Exportação iniciada',
      message: 'pedidos-novembro.xlsx'
    })
  }, "Exportar"), /*#__PURE__*/React.createElement(Button, {
    size: "sm",
    iconLeft: "plus",
    onClick: onNewSale
  }, "Nova venda")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6,
      flexWrap: 'wrap'
    }
  }, statuses.map(s => /*#__PURE__*/React.createElement(Tag, {
    key: s,
    selected: status === s,
    onClick: () => setStatus(s)
  }, s))), /*#__PURE__*/React.createElement(DataTable, {
    selectable: true,
    selected: sel,
    onSelectChange: setSel,
    rows: rows,
    columns: [{
      key: 'id',
      label: 'Pedido',
      render: r => /*#__PURE__*/React.createElement("span", {
        style: {
          font: 'var(--type-data)'
        }
      }, "#", r.id)
    }, {
      key: 'cliente',
      label: 'Cliente',
      sortable: true,
      render: r => /*#__PURE__*/React.createElement("span", {
        style: {
          font: '600 13px var(--font-ui)'
        }
      }, r.cliente)
    }, {
      key: 'itens',
      label: 'Itens',
      render: r => /*#__PURE__*/React.createElement("span", {
        style: {
          color: 'var(--text-secondary)',
          display: 'inline-block',
          maxWidth: 200,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          verticalAlign: 'bottom'
        }
      }, r.itens)
    }, {
      key: 'canal',
      label: 'Canal',
      render: r => /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", null, r.canal), /*#__PURE__*/React.createElement("div", {
        style: {
          font: '400 12px/1.3 var(--font-ui)',
          color: 'var(--text-secondary)'
        }
      }, r.pagamento, r.vendedor !== '—' ? ' · ' + r.vendedor : ''))
    }, {
      key: 'data',
      label: 'Data',
      sortable: true
    }, {
      key: 'total',
      label: 'Total',
      align: 'right',
      render: r => /*#__PURE__*/React.createElement("b", {
        style: {
          fontWeight: 600
        }
      }, brl(r.total))
    }, {
      key: 'status',
      label: 'Status',
      render: r => /*#__PURE__*/React.createElement(Badge, {
        tone: ALLE_TONE[r.status]
      }, r.status)
    }],
    emptyText: "Nenhum pedido com esses filtros."
  })), tab === 'pipeline' && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, minmax(220px, 1fr))',
      gap: 12,
      overflowX: 'auto'
    }
  }, ALLE_DATA.pipeline.map(col => {
    const total = col.deals.reduce((s, d) => s + d.valor, 0);
    const won = col.stage === 'Fechado';
    return /*#__PURE__*/React.createElement("div", {
      key: col.stage,
      style: {
        background: won ? 'var(--green-50)' : 'var(--surface-app)',
        borderRadius: 'var(--radius-lg)',
        padding: 12,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        minHeight: 320
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        font: '600 13px var(--font-ui)'
      }
    }, col.stage, " ", /*#__PURE__*/React.createElement("span", {
      style: {
        color: 'var(--text-tertiary)',
        fontWeight: 500
      }
    }, "\xB7 ", col.deals.length)), /*#__PURE__*/React.createElement(IconButton, {
      icon: "plus",
      variant: "ghost",
      size: "sm",
      label: "Novo neg\xF3cio"
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        font: '500 18px/1 var(--font-display)',
        letterSpacing: '-0.02em'
      }
    }, brl(total, 0)), col.deals.map(d => /*#__PURE__*/React.createElement("div", {
      key: d.id,
      style: {
        background: 'var(--surface-card)',
        border: '1px solid ' + (won ? 'var(--border-positive)' : 'var(--border-subtle)'),
        borderRadius: 'var(--radius-md)',
        padding: 12,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        boxShadow: 'var(--shadow-xs)',
        cursor: 'grab'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        font: '600 13px/1.3 var(--font-ui)'
      }
    }, d.nome), /*#__PURE__*/React.createElement("div", {
      style: {
        font: '400 12px/1.3 var(--font-body)',
        color: 'var(--text-secondary)'
      }
    }, d.desc), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }
    }, /*#__PURE__*/React.createElement("b", {
      style: {
        font: '600 13px var(--font-ui)'
      }
    }, brl(d.valor, 0)), /*#__PURE__*/React.createElement(Avatar, {
      name: d.dono,
      size: 24
    })))));
  })), tab === 'equipe' && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
      gap: 12
    }
  }, ALLE_DATA.team.map((p, i) => {
    const pct = Math.round(p.vendido / p.meta * 100);
    return /*#__PURE__*/React.createElement("div", {
      key: p.nome,
      style: {
        border: '1px solid var(--border-default)',
        borderRadius: 'var(--radius-lg)',
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 14
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 10
      }
    }, /*#__PURE__*/React.createElement(Avatar, {
      name: p.nome,
      size: 40
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        font: '600 14px var(--font-ui)'
      }
    }, p.nome), /*#__PURE__*/React.createElement("div", {
      style: {
        font: 'var(--type-caption)',
        color: 'var(--text-secondary)'
      }
    }, p.pedidos, " pedidos no m\xEAs")), /*#__PURE__*/React.createElement("span", {
      style: {
        width: 28,
        height: 28,
        borderRadius: 99,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: i === 0 ? 'var(--neutral-950)' : 'var(--neutral-100)',
        color: i === 0 ? 'var(--neutral-0)' : 'var(--neutral-950)',
        font: '600 12px var(--font-ui)'
      }
    }, i + 1, "\xBA")), /*#__PURE__*/React.createElement("div", {
      style: {
        font: '500 24px/1 var(--font-display)',
        letterSpacing: '-0.02em'
      }
    }, brl(p.vendido, 0)), /*#__PURE__*/React.createElement(ProgressBar, {
      value: pct,
      variant: pct >= 90 ? 'success' : 'ink',
      label: 'Meta ' + brl(p.meta, 0),
      valueLabel: pct + '%'
    }));
  })))));
}
window.VendasScreen = VendasScreen;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/adm-desktop/VendasScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/adm-desktop/data.jsx
try { (() => {
const ALLE_MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const ALLE_DATA = {
  user: {
    name: 'Marina Alves',
    role: 'Diretora comercial'
  },
  company: {
    name: 'ALLE Fitness',
    unit: 'Matriz · São Paulo'
  },
  salesByChannel: [[42, 28], [38, 30], [51, 26], [46, 34], [58, 31], [49, 38], [62, 35], [55, 41], [68, 44], [71, 47], [86, 58], [0, 0]].map(([loja, online], i) => ({
    label: ALLE_MONTHS[i],
    loja,
    online
  })),
  revenueByCategory: [{
    label: 'Vestuário',
    value: 58,
    color: 'var(--chart-1)'
  }, {
    label: 'Suplementos',
    value: 24,
    color: 'var(--chart-2)'
  }, {
    label: 'Acessórios',
    value: 12,
    color: 'var(--chart-3)'
  }, {
    label: 'Atacado B2B',
    value: 6,
    color: 'var(--chart-4)'
  }],
  orders: [{
    id: 'PED-48213',
    cliente: 'Camila Rocha',
    itens: 'Legging Compressão Preta, Top Alça Dupla',
    canal: 'E-commerce',
    vendedor: '—',
    data: '28/11 14:32',
    total: 389.7,
    pagamento: 'Pix',
    status: 'Pago'
  }, {
    id: 'PED-48212',
    cliente: 'Academia Pulse',
    itens: '40× Camiseta Dry-Fit ALLE',
    canal: 'Atacado',
    vendedor: 'Bruno Lima',
    data: '28/11 13:05',
    total: 3196,
    pagamento: 'Boleto',
    status: 'Pendente'
  }, {
    id: 'PED-48211',
    cliente: 'Rafael Dias',
    itens: 'Whey Protein 900g Baunilha',
    canal: 'Loja física',
    vendedor: 'Júlia Melo',
    data: '28/11 12:47',
    total: 169.9,
    pagamento: 'Cartão',
    status: 'Pago'
  }, {
    id: 'PED-48210',
    cliente: 'Larissa Moura',
    itens: 'Shorts Runner 2 em 1, Garrafa Térmica 1L',
    canal: 'E-commerce',
    vendedor: '—',
    data: '28/11 11:20',
    total: 224.8,
    pagamento: 'Cartão',
    status: 'Em separação'
  }, {
    id: 'PED-48209',
    cliente: 'Pedro Henrique',
    itens: 'Jaqueta Corta-Vento',
    canal: 'E-commerce',
    vendedor: '—',
    data: '28/11 10:02',
    total: 279.9,
    pagamento: 'Pix',
    status: 'Enviado'
  }, {
    id: 'PED-48208',
    cliente: 'Ana Beatriz',
    itens: '2× Creatina Monohidratada 300g',
    canal: 'Loja física',
    vendedor: 'Beatriz Nunes',
    data: '27/11 19:41',
    total: 199.8,
    pagamento: 'Pix',
    status: 'Cancelado'
  }, {
    id: 'PED-48207',
    cliente: 'CrossBox Vila Nova',
    itens: '25× Legging Compressão Preta',
    canal: 'Atacado',
    vendedor: 'Camila Rocha',
    data: '27/11 17:15',
    total: 3247.5,
    pagamento: 'Boleto',
    status: 'Pago'
  }, {
    id: 'PED-48206',
    cliente: 'Thiago Ramos',
    itens: 'Top Alça Dupla Lime',
    canal: 'E-commerce',
    vendedor: '—',
    data: '27/11 16:58',
    total: 119.9,
    pagamento: 'Cartão',
    status: 'Entregue'
  }],
  products: [{
    sku: 'ALF-LEG-0231',
    nome: 'Legging Compressão Preta',
    cat: 'Vestuário',
    estoque: 12,
    min: 40,
    preco: 189.9,
    vendidos: 342
  }, {
    sku: 'ALF-TOP-0118',
    nome: 'Top Alça Dupla Lime',
    cat: 'Vestuário',
    estoque: 86,
    min: 30,
    preco: 119.9,
    vendidos: 215
  }, {
    sku: 'ALF-SHR-0420',
    nome: 'Shorts Runner 2 em 1',
    cat: 'Vestuário',
    estoque: 54,
    min: 25,
    preco: 129.9,
    vendidos: 132
  }, {
    sku: 'ALF-CAM-0077',
    nome: 'Camiseta Dry-Fit ALLE',
    cat: 'Vestuário',
    estoque: 210,
    min: 60,
    preco: 79.9,
    vendidos: 488
  }, {
    sku: 'ALF-WHY-0900',
    nome: 'Whey Protein 900g Baunilha',
    cat: 'Suplementos',
    estoque: 8,
    min: 20,
    preco: 169.9,
    vendidos: 96
  }, {
    sku: 'ALF-CRT-0300',
    nome: 'Creatina Monohidratada 300g',
    cat: 'Suplementos',
    estoque: 0,
    min: 20,
    preco: 99.9,
    vendidos: 121
  }, {
    sku: 'ALF-GRF-1000',
    nome: 'Garrafa Térmica 1L',
    cat: 'Acessórios',
    estoque: 64,
    min: 20,
    preco: 94.9,
    vendidos: 77
  }, {
    sku: 'ALF-JQT-0310',
    nome: 'Jaqueta Corta-Vento',
    cat: 'Vestuário',
    estoque: 19,
    min: 15,
    preco: 279.9,
    vendidos: 41
  }],
  movements: [{
    tipo: 'Entrada',
    produto: 'Camiseta Dry-Fit ALLE',
    qtd: 120,
    quando: 'Hoje, 09:12',
    ref: 'NF 8812 · TexFit'
  }, {
    tipo: 'Saída',
    produto: 'Legging Compressão Preta',
    qtd: -25,
    quando: 'Ontem, 17:15',
    ref: 'PED-48207'
  }, {
    tipo: 'Ajuste',
    produto: 'Garrafa Térmica 1L',
    qtd: -2,
    quando: 'Ontem, 11:40',
    ref: 'Avaria'
  }, {
    tipo: 'Transferência',
    produto: 'Top Alça Dupla Lime',
    qtd: 30,
    quando: '26/11, 15:03',
    ref: 'Matriz → Moema'
  }],
  cashflow: {
    labels: ['Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov'],
    entradas: [182, 196, 188, 214, 231, 268],
    saidas: [151, 160, 172, 169, 184, 196]
  },
  expenses: [{
    label: 'Pessoal',
    value: 46,
    color: 'var(--chart-1)'
  }, {
    label: 'Fornecedores',
    value: 28,
    color: 'var(--chart-2)'
  }, {
    label: 'Ocupação',
    value: 12,
    color: 'var(--chart-3)'
  }, {
    label: 'Marketing',
    value: 9,
    color: 'var(--chart-4)'
  }, {
    label: 'Outros',
    value: 5,
    color: 'var(--chart-5)'
  }],
  bills: [{
    id: 1,
    desc: 'Fornecedor TexFit — NF 8812',
    cat: 'Fornecedores',
    venc: '28/11/2026',
    valor: -18420,
    status: 'Vence hoje'
  }, {
    id: 2,
    desc: 'Meta Ads — novembro',
    cat: 'Marketing',
    venc: '25/11/2026',
    valor: -6240,
    status: 'Atrasado'
  }, {
    id: 3,
    desc: 'Repasse marketplace',
    cat: 'E-commerce',
    venc: '27/11/2026',
    valor: 24810,
    status: 'Recebido'
  }, {
    id: 4,
    desc: 'Academia Pulse — boleto PED-48212',
    cat: 'Atacado',
    venc: '02/12/2026',
    valor: 3196,
    status: 'A receber'
  }, {
    id: 5,
    desc: 'Aluguel loja Moema',
    cat: 'Ocupação',
    venc: '05/12/2026',
    valor: -12800,
    status: 'Agendado'
  }, {
    id: 6,
    desc: 'Folha de pagamento — novembro',
    cat: 'Pessoal',
    venc: '05/12/2026',
    valor: -142300,
    status: 'Agendado'
  }],
  people: [{
    id: 1,
    nome: 'Camila Rocha',
    cargo: 'Executiva de vendas',
    setor: 'Comercial',
    unidade: 'Matriz',
    admissao: '03/2022',
    status: 'Ativo'
  }, {
    id: 2,
    nome: 'Bruno Lima',
    cargo: 'Consultor B2B',
    setor: 'Comercial',
    unidade: 'Matriz',
    admissao: '08/2023',
    status: 'Ativo'
  }, {
    id: 3,
    nome: 'Júlia Melo',
    cargo: 'Vendedora',
    setor: 'Lojas',
    unidade: 'Moema',
    admissao: '01/2024',
    status: 'Férias'
  }, {
    id: 4,
    nome: 'Rafael Dias',
    cargo: 'Analista de estoque',
    setor: 'Logística',
    unidade: 'CD Barueri',
    admissao: '11/2021',
    status: 'Ativo'
  }, {
    id: 5,
    nome: 'Ana Souza',
    cargo: 'Analista financeira',
    setor: 'Financeiro',
    unidade: 'Matriz',
    admissao: '05/2023',
    status: 'Ativo'
  }, {
    id: 6,
    nome: 'Lucas Ferreira',
    cargo: 'Social media',
    setor: 'Marketing',
    unidade: 'Matriz',
    admissao: '02/2025',
    status: 'Afastado'
  }, {
    id: 7,
    nome: 'Beatriz Nunes',
    cargo: 'Gerente de loja',
    setor: 'Lojas',
    unidade: 'Pinheiros',
    admissao: '06/2020',
    status: 'Ativo'
  }],
  requests: [{
    id: 1,
    nome: 'Júlia Melo',
    tipo: 'Férias',
    detalhe: '02/12 → 16/12 · 15 dias',
    icon: 'plane'
  }, {
    id: 2,
    nome: 'Rafael Dias',
    tipo: 'Reembolso',
    detalhe: 'Combustível · R$ 184,60',
    icon: 'receipt'
  }, {
    id: 3,
    nome: 'Beatriz Nunes',
    tipo: 'Banco de horas',
    detalhe: '+6h · novembro',
    icon: 'clock'
  }],
  headcount: [['Lojas', 32], ['Comercial', 24], ['Logística', 12], ['Marketing', 7], ['Financeiro', 6], ['Administrativo', 5]],
  campaigns: [{
    id: 1,
    nome: 'Black Friday ALLE',
    canal: 'Meta Ads',
    status: 'Ativa',
    orcamento: 8000,
    gasto: 6240,
    leads: 1180,
    roas: 5.1
  }, {
    id: 2,
    nome: 'Lançamento Linha Lime',
    canal: 'Instagram',
    status: 'Ativa',
    orcamento: 4500,
    gasto: 2980,
    leads: 640,
    roas: 3.8
  }, {
    id: 3,
    nome: 'Google Shopping',
    canal: 'Google Ads',
    status: 'Ativa',
    orcamento: 3000,
    gasto: 2210,
    leads: 310,
    roas: 4.4
  }, {
    id: 4,
    nome: 'Parceria Academias',
    canal: 'B2B',
    status: 'Pausada',
    orcamento: 2300,
    gasto: 1420,
    leads: 210,
    roas: 2.6
  }, {
    id: 5,
    nome: 'E-mail Recompra',
    canal: 'E-mail',
    status: 'Agendada',
    orcamento: 600,
    gasto: 0,
    leads: 0,
    roas: 0
  }],
  leadsWeekly: [['S1', 380, 210], ['S2', 420, 240], ['S3', 510, 260], ['S4', 690, 310]].map(([label, pago, organico]) => ({
    label,
    pago,
    organico
  })),
  pipeline: [{
    stage: 'Prospecção',
    deals: [{
      id: 'd1',
      nome: 'Academia Corpo em Forma',
      desc: 'Uniformes equipe · 30 kits',
      valor: 6400,
      dono: 'Bruno Lima'
    }, {
      id: 'd2',
      nome: 'Studio Pilates Vida',
      desc: 'Revenda tops e leggings',
      valor: 2100,
      dono: 'Camila Rocha'
    }]
  }, {
    stage: 'Proposta',
    deals: [{
      id: 'd3',
      nome: 'Rede SmartGym Regional',
      desc: '6 unidades · contrato anual',
      valor: 28900,
      dono: 'Bruno Lima'
    }, {
      id: 'd4',
      nome: 'CrossFit Leste',
      desc: 'Kit atleta + garrafas',
      valor: 4750,
      dono: 'Camila Rocha'
    }]
  }, {
    stage: 'Negociação',
    deals: [{
      id: 'd5',
      nome: 'Academia Pulse',
      desc: 'Reposição trimestral',
      valor: 12800,
      dono: 'Bruno Lima'
    }]
  }, {
    stage: 'Fechado',
    deals: [{
      id: 'd6',
      nome: 'CrossBox Vila Nova',
      desc: '25 leggings · PED-48207',
      valor: 3247.5,
      dono: 'Camila Rocha'
    }, {
      id: 'd7',
      nome: 'Box 360',
      desc: 'Camisetas personalizadas',
      valor: 5120,
      dono: 'Bruno Lima'
    }]
  }],
  team: [{
    nome: 'Camila Rocha',
    vendido: 86400,
    meta: 90000,
    pedidos: 214
  }, {
    nome: 'Bruno Lima',
    vendido: 71200,
    meta: 80000,
    pedidos: 38
  }, {
    nome: 'Júlia Melo',
    vendido: 48900,
    meta: 60000,
    pedidos: 302
  }, {
    nome: 'Beatriz Nunes',
    vendido: 41300,
    meta: 60000,
    pedidos: 266
  }]
};
const brl = (v, dec = 2) => (v < 0 ? '- ' : '') + 'R$ ' + Math.abs(v).toLocaleString('pt-BR', {
  minimumFractionDigits: dec,
  maximumFractionDigits: dec
});
const ALLE_TONE = {
  Pago: 'success',
  Entregue: 'success',
  Recebido: 'success',
  Ativo: 'success',
  Ativa: 'success',
  'Em estoque': 'success',
  Pendente: 'danger',
  Atrasado: 'danger',
  Esgotado: 'danger',
  Afastado: 'danger',
  'Em separação': 'warning',
  'Vence hoje': 'warning',
  'Baixo estoque': 'warning',
  Férias: 'warning',
  Pausada: 'warning',
  Enviado: 'info',
  'A receber': 'info',
  Agendado: 'neutral',
  Agendada: 'info',
  Cancelado: 'neutral'
};
const stockStatus = p => p.estoque === 0 ? 'Esgotado' : p.estoque < p.min ? 'Baixo estoque' : 'Em estoque';
Object.assign(window, {
  ALLE_DATA,
  ALLE_MONTHS,
  ALLE_TONE,
  brl,
  stockStatus
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/adm-desktop/data.jsx", error: String((e && e.message) || e) }); }

// ui_kits/adm-mobile/MobileApp.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function MobileTabBar({
  tab,
  onTab,
  onNewSale
}) {
  const {
    Icon
  } = window.ALLE_DS;
  const items = [['inicio', 'house', 'Início'], ['pedidos', 'receipt', 'Pedidos'], ['estoque', 'package', 'Estoque'], ['equipe', 'users', 'Equipe']];
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 14,
      right: 14,
      bottom: 26,
      zIndex: 5,
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("nav", {
    style: {
      flex: 1,
      display: 'flex',
      alignItems: 'center',
      height: 62,
      padding: 5,
      borderRadius: 999,
      background: 'var(--glass-bg)',
      border: '1px solid var(--glass-border)',
      boxShadow: 'var(--shadow-glass-panel)',
      backdropFilter: 'blur(22px) saturate(190%)',
      WebkitBackdropFilter: 'blur(22px) saturate(190%)'
    }
  }, items.map(([id, ic, label]) => {
    const on = tab === id;
    return /*#__PURE__*/React.createElement("button", {
      key: id,
      type: "button",
      onClick: () => onTab(id),
      style: {
        flex: 1,
        height: 52,
        borderRadius: 999,
        border: 0,
        background: on ? 'rgba(10,10,10,.07)' : 'transparent',
        color: on ? 'var(--neutral-950)' : 'var(--neutral-500)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
        font: (on ? '600' : '500') + ' 10px/1 var(--font-ui)',
        cursor: 'pointer',
        transition: 'background var(--dur-base) var(--ease-out), color var(--dur-base) var(--ease-out)'
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: ic,
      size: 21,
      strokeWidth: on ? 2.1 : 1.75
    }), label);
  })), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-label": "Nova venda",
    onClick: onNewSale,
    style: {
      width: 62,
      height: 62,
      flex: 'none',
      borderRadius: 999,
      border: '1px solid var(--neutral-800)',
      background: 'var(--gradient-sheen-dark), var(--neutral-950)',
      color: 'var(--neutral-0)',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: 'var(--shadow-glass-dark), 0 10px 24px -8px rgba(0,0,0,.45)',
      cursor: 'pointer'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "plus",
    size: 24,
    strokeWidth: 2.25
  })));
}
function OrderSheet({
  order,
  onClose,
  toast
}) {
  const {
    Badge,
    Button,
    IconButton
  } = window.ALLE_DS;
  if (!order) return null;
  return /*#__PURE__*/React.createElement("div", {
    onClick: onClose,
    style: {
      position: 'absolute',
      inset: 0,
      zIndex: 40,
      background: 'var(--surface-overlay)',
      display: 'flex',
      alignItems: 'flex-end'
    }
  }, /*#__PURE__*/React.createElement("div", {
    onClick: e => e.stopPropagation(),
    style: {
      width: '100%',
      background: 'rgba(250,250,250,.8)',
      backdropFilter: 'blur(24px) saturate(180%)',
      WebkitBackdropFilter: 'blur(24px) saturate(180%)',
      borderTop: '1px solid var(--glass-border)',
      borderRadius: '28px 28px 0 0',
      padding: '10px 20px 36px',
      display: 'flex',
      flexDirection: 'column',
      gap: 16,
      boxShadow: 'var(--shadow-lg)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 40,
      height: 5,
      borderRadius: 99,
      background: 'var(--neutral-200)',
      alignSelf: 'center'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 12px var(--font-mono)',
      color: 'var(--text-secondary)'
    }
  }, "#", order.id), /*#__PURE__*/React.createElement("div", {
    style: {
      font: '600 20px/1.2 var(--font-display)',
      marginTop: 2
    }
  }, order.cliente)), /*#__PURE__*/React.createElement(IconButton, {
    icon: "x",
    variant: "ghost",
    size: "sm",
    label: "Fechar",
    onClick: onClose
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 10
    }
  }, [['Status', /*#__PURE__*/React.createElement(Badge, {
    tone: ALLE_TONE[order.status]
  }, order.status)], ['Canal', order.canal], ['Pagamento', order.pagamento], ['Data', order.data]].map(([k, v]) => /*#__PURE__*/React.createElement("div", {
    key: k,
    style: {
      padding: 12,
      borderRadius: 'var(--radius-md)',
      background: 'rgba(255,255,255,.72)',
      boxShadow: 'var(--shadow-glass)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-caption)',
      color: 'var(--text-secondary)',
      marginBottom: 6
    }
  }, k), /*#__PURE__*/React.createElement("div", {
    style: {
      font: '600 14px var(--font-ui)'
    }
  }, v)))), /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-body-sm)',
      color: 'var(--text-secondary)'
    }
  }, order.itens), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'baseline'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--type-label)',
      color: 'var(--text-secondary)'
    }
  }, "Total"), /*#__PURE__*/React.createElement("span", {
    style: {
      font: '500 28px/1 var(--font-display)',
      letterSpacing: '-0.02em'
    }
  }, brl(order.total))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "glass",
    fullWidth: true,
    iconLeft: "message-circle"
  }, "WhatsApp"), /*#__PURE__*/React.createElement(Button, {
    fullWidth: true,
    iconLeft: "truck",
    onClick: () => {
      onClose();
      toast({
        title: 'Pedido em separação',
        message: '#' + order.id
      });
    }
  }, "Separar"))));
}
function MobileApp() {
  const {
    Toast
  } = window.ALLE_DS;
  const [tab, setTab] = React.useState(() => localStorage.getItem('alle-mobile-tab') || 'inicio');
  const [order, setOrder] = React.useState(null);
  const [t, setT] = React.useState(null);
  const scroller = React.useRef(null);
  React.useEffect(() => {
    localStorage.setItem('alle-mobile-tab', tab);
    if (scroller.current) scroller.current.scrollTop = 0;
  }, [tab]);
  const toast = x => {
    setT(x);
    setTimeout(() => setT(null), 2800);
  };
  const newSale = () => toast({
    title: 'Nova venda',
    message: 'Abra o leitor de código para começar.',
    tone: 'info'
  });
  const screens = {
    inicio: /*#__PURE__*/React.createElement(MobileHome, {
      go: setTab,
      onNewSale: newSale
    }),
    pedidos: /*#__PURE__*/React.createElement(MobileOrders, {
      onOpen: setOrder
    }),
    estoque: /*#__PURE__*/React.createElement(MobileStock, {
      toast: toast
    }),
    equipe: /*#__PURE__*/React.createElement(MobileTeam, null)
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--surface-app)',
      position: 'relative',
      fontFamily: 'var(--font-ui)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    ref: scroller,
    "data-screen-label": tab,
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: '60px 16px 120px',
      scrollbarWidth: 'none'
    }
  }, screens[tab]), /*#__PURE__*/React.createElement(MobileTabBar, {
    tab: tab,
    onTab: setTab,
    onNewSale: newSale
  }), /*#__PURE__*/React.createElement(OrderSheet, {
    order: order,
    onClose: () => setOrder(null),
    toast: toast
  }), t && /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 56,
      left: 12,
      right: 12,
      zIndex: 45,
      display: 'flex',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement(Toast, _extends({}, t, {
    style: {
      width: '100%'
    },
    onClose: () => setT(null)
  }))));
}
window.MobileApp = MobileApp;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/adm-mobile/MobileApp.jsx", error: String((e && e.message) || e) }); }

// ui_kits/adm-mobile/MobileScreens.jsx
try { (() => {
const M_HOURLY = [['9h', 3, 2], ['10h', 5, 3], ['11h', 7, 4], ['12h', 9, 6], ['13h', 6, 5], ['14h', 8, 7], ['15h', 5, 4], ['16h', 4, 6], ['17h', 7, 5], ['18h', 10, 8]].map(([label, loja, online]) => ({
  label,
  loja,
  online
}));
function MTitle({
  children,
  right
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      margin: '4px 2px 0'
    }
  }, /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: 0,
      font: '600 17px/1.2 var(--font-display)'
    }
  }, children), right);
}
function MHeader({
  title,
  sub
}) {
  const {
    IconButton,
    Avatar
  } = window.ALLE_DS;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '0 2px'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/logo/alle-logo-black.png",
    alt: "ALLE Fitness",
    style: {
      width: 40,
      height: 40,
      borderRadius: 10
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: '600 17px/1.2 var(--font-display)'
    }
  }, title), /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-caption)',
      color: 'var(--text-secondary)'
    }
  }, sub)), /*#__PURE__*/React.createElement(IconButton, {
    icon: "bell",
    label: "Notifica\xE7\xF5es",
    dot: true
  }), /*#__PURE__*/React.createElement(Avatar, {
    name: ALLE_DATA.user.name,
    size: 40
  }));
}
function MobileHome({
  go,
  onNewSale
}) {
  const {
    HeroCard,
    Card,
    StatCard,
    BarChart,
    SegmentedControl,
    Button,
    ProgressBar,
    Avatar,
    Icon
  } = window.ALLE_DS;
  const [p, setP] = React.useState('Hoje');
  const v = {
    Hoje: ['8.420', '46 pedidos · +6,3% vs. ontem'],
    Semana: ['52.870', '291 pedidos · +9,1%'],
    'Mês': ['248.390', '1.284 pedidos · +12,4%']
  }[p];
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement(MHeader, {
    title: "Ol\xE1, Marina",
    sub: "Sexta, 28 de novembro"
  }), /*#__PURE__*/React.createElement(SegmentedControl, {
    fullWidth: true,
    options: ['Hoje', 'Semana', 'Mês'],
    value: p,
    onChange: setP
  }), /*#__PURE__*/React.createElement(HeroCard, {
    label: 'Vendas · ' + p.toLowerCase(),
    value: v[0],
    caption: v[1],
    style: {
      minHeight: 0
    },
    actions: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
      variant: "glass-dark",
      size: "sm",
      iconRight: "chart-pie"
    }, "Relat\xF3rio"), /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      size: "sm",
      iconLeft: "plus",
      style: {
        border: 0
      },
      onClick: onNewSale
    }, "Nova venda"))
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      overflowX: 'auto',
      margin: '0 -16px',
      padding: '0 16px',
      scrollbarWidth: 'none'
    }
  }, /*#__PURE__*/React.createElement(StatCard, {
    icon: "shopping-bag",
    label: "Pedidos",
    value: "46",
    delta: "+4",
    style: {
      flex: '0 0 148px'
    }
  }), /*#__PURE__*/React.createElement(StatCard, {
    icon: "receipt",
    label: "Ticket m\xE9dio",
    prefix: "R$",
    value: "183",
    delta: "-2%",
    style: {
      flex: '0 0 148px'
    }
  }), /*#__PURE__*/React.createElement(StatCard, {
    icon: "shopping-cart",
    label: "Convers\xE3o",
    value: "3,8",
    suffix: "%",
    delta: "+0,4",
    style: {
      flex: '0 0 148px'
    }
  }), /*#__PURE__*/React.createElement(StatCard, {
    icon: "user-plus",
    label: "Novos clientes",
    value: "12",
    style: {
      flex: '0 0 148px'
    }
  })), /*#__PURE__*/React.createElement(Card, {
    title: "Vendas por hora",
    padding: 16
  }, /*#__PURE__*/React.createElement(BarChart, {
    height: 130,
    barWidth: 12,
    highlightIndex: 9,
    formatY: v => v,
    formatValue: v => v + ' pedidos',
    series: [{
      key: 'loja',
      label: 'Loja',
      color: 'var(--chart-1)'
    }, {
      key: 'online',
      label: 'Online',
      color: 'var(--chart-2)'
    }],
    data: M_HOURLY
  })), /*#__PURE__*/React.createElement(Card, {
    title: "Meta de novembro",
    action: /*#__PURE__*/React.createElement("span", {
      style: {
        font: '600 13px var(--font-ui)'
      }
    }, "78%"),
    padding: 16
  }, /*#__PURE__*/React.createElement(ProgressBar, {
    variant: "split",
    height: 14,
    value: 78
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      marginTop: 10,
      font: 'var(--type-caption)',
      color: 'var(--text-secondary)'
    }
  }, /*#__PURE__*/React.createElement("span", null, "R$ 248.390 vendidos"), /*#__PURE__*/React.createElement("span", null, "faltam R$ 71.610"))), /*#__PURE__*/React.createElement(MTitle, {
    right: /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      size: "sm",
      iconRight: "arrow-right",
      onClick: () => go('equipe')
    }, "Ver equipe")
  }, "Top vendedores"), /*#__PURE__*/React.createElement(Card, {
    padding: 6
  }, ALLE_DATA.team.slice(0, 3).map((t, i) => /*#__PURE__*/React.createElement("div", {
    key: t.nome,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: 10,
      borderTop: i ? '1px solid var(--border-subtle)' : 0
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    name: t.nome,
    size: 36
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: '600 14px/1.2 var(--font-ui)'
    }
  }, t.nome), /*#__PURE__*/React.createElement("div", {
    style: {
      font: 'var(--type-caption)',
      color: 'var(--text-secondary)'
    }
  }, Math.round(t.vendido / t.meta * 100), "% da meta")), /*#__PURE__*/React.createElement("b", {
    style: {
      font: '600 14px var(--font-ui)'
    }
  }, brl(t.vendido, 0))))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => go('estoque'),
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: 14,
      borderRadius: 'var(--radius-lg)',
      border: 0,
      background: 'var(--amber-50)',
      cursor: 'pointer',
      textAlign: 'left'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 36,
      height: 36,
      borderRadius: 99,
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--amber-100)',
      color: 'var(--amber-700)',
      flex: 'none'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "triangle-alert",
    size: 18
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'block',
      font: '600 14px/1.2 var(--font-ui)'
    }
  }, "3 produtos acabando"), /*#__PURE__*/React.createElement("span", {
    style: {
      font: 'var(--type-caption)',
      color: 'var(--text-secondary)'
    }
  }, "Reponha antes do fim de semana")), /*#__PURE__*/React.createElement(Icon, {
    name: "chevron-right",
    size: 18
  })));
}
function MobileOrders({
  onOpen
}) {
  const {
    SearchInput,
    Tag,
    Badge,
    Icon
  } = window.ALLE_DS;
  const [st, setSt] = React.useState('Todos');
  const rows = ALLE_DATA.orders.filter(o => st === 'Todos' || o.status === st);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement(MHeader, {
    title: "Pedidos",
    sub: "128 em novembro"
  }), /*#__PURE__*/React.createElement(SearchInput, {
    shortcut: [],
    placeholder: "Buscar pedido ou cliente",
    style: {
      background: 'var(--glass-bg)',
      border: '1px solid var(--glass-border)',
      boxShadow: 'var(--shadow-glass)',
      borderRadius: 999
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6,
      overflowX: 'auto',
      margin: '0 -16px',
      padding: '0 16px',
      scrollbarWidth: 'none'
    }
  }, ['Todos', 'Pago', 'Pendente', 'Em separação', 'Enviado'].map(s => /*#__PURE__*/React.createElement(Tag, {
    key: s,
    selected: st === s,
    onClick: () => setSt(s),
    style: {
      height: 34,
      padding: '0 14px'
    }
  }, s))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 8
    }
  }, rows.map(o => /*#__PURE__*/React.createElement("button", {
    key: o.id,
    type: "button",
    onClick: () => onOpen(o),
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      padding: 14,
      borderRadius: 'var(--radius-lg)',
      border: '1px solid var(--border-subtle)',
      background: 'var(--surface-card)',
      boxShadow: 'var(--shadow-xs)',
      cursor: 'pointer',
      textAlign: 'left'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      width: '100%'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      font: '600 15px/1.2 var(--font-ui)',
      color: 'var(--text-primary)'
    }
  }, o.cliente), /*#__PURE__*/React.createElement(Badge, {
    tone: ALLE_TONE[o.status]
  }, o.status)), /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 13px/1.35 var(--font-body)',
      color: 'var(--text-secondary)',
      width: '100%',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    }
  }, o.itens), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      width: '100%'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      font: '400 12px/1 var(--font-mono)',
      color: 'var(--text-tertiary)'
    }
  }, "#", o.id, " \xB7 ", o.data), /*#__PURE__*/React.createElement("b", {
    style: {
      font: '600 15px var(--font-display)',
      color: 'var(--text-primary)'
    }
  }, brl(o.total)))))));
}
function MobileStock({
  toast
}) {
  const {
    Card,
    Badge,
    Button,
    SegmentedControl,
    StatCard
  } = window.ALLE_DS;
  const low = ALLE_DATA.products.filter(p => p.estoque < p.min);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement(MHeader, {
    title: "Estoque",
    sub: "Alertas e reposi\xE7\xE3o"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement(StatCard, {
    icon: "triangle-alert",
    label: "Baixo estoque",
    value: "2"
  }), /*#__PURE__*/React.createElement(StatCard, {
    icon: "circle-off",
    label: "Esgotados",
    value: "1"
  })), /*#__PURE__*/React.createElement(MTitle, null, "Repor agora"), low.map(p => /*#__PURE__*/React.createElement(Card, {
    key: p.sku,
    padding: 14,
    bodyStyle: {
      display: 'flex',
      flexDirection: 'column',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: '600 15px/1.25 var(--font-ui)'
    }
  }, p.nome), /*#__PURE__*/React.createElement("div", {
    style: {
      font: '400 12px/1.4 var(--font-mono)',
      color: 'var(--text-secondary)'
    }
  }, p.sku)), /*#__PURE__*/React.createElement(Badge, {
    tone: ALLE_TONE[stockStatus(p)]
  }, stockStatus(p))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 8,
      borderRadius: 99,
      background: 'var(--neutral-100)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: Math.max(3, p.estoque / p.min * 100) + '%',
      height: '100%',
      borderRadius: 99,
      background: p.estoque ? 'var(--amber-500)' : 'var(--red-500)'
    }
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      font: '600 13px var(--font-ui)'
    }
  }, p.estoque, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-tertiary)',
      fontWeight: 400
    }
  }, " / ", p.min))), /*#__PURE__*/React.createElement(Button, {
    variant: "dark",
    fullWidth: true,
    iconLeft: "shopping-cart",
    onClick: () => toast({
      title: 'Pedido de compra criado',
      message: p.nome + ' · +' + (p.min * 2 - p.estoque) + ' un'
    })
  }, 'Comprar ' + (p.min * 2 - p.estoque) + ' un'))));
}
function MobileTeam() {
  const {
    Card,
    ProgressBar,
    Avatar,
    SegmentedControl,
    DotMeter
  } = window.ALLE_DS;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement(MHeader, {
    title: "Equipe",
    sub: "Metas de novembro"
  }), /*#__PURE__*/React.createElement(SegmentedControl, {
    fullWidth: true,
    options: ['Lojas', 'B2B', 'Online'],
    defaultValue: "Lojas"
  }), ALLE_DATA.team.map((t, i) => {
    const pct = Math.round(t.vendido / t.meta * 100);
    return /*#__PURE__*/React.createElement(Card, {
      key: t.nome,
      padding: 16,
      bodyStyle: {
        display: 'flex',
        flexDirection: 'column',
        gap: 14
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 10
      }
    }, /*#__PURE__*/React.createElement(Avatar, {
      name: t.nome,
      size: 44
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        font: '600 15px var(--font-ui)'
      }
    }, t.nome), /*#__PURE__*/React.createElement("div", {
      style: {
        font: 'var(--type-caption)',
        color: 'var(--text-secondary)'
      }
    }, t.pedidos, " pedidos")), /*#__PURE__*/React.createElement("span", {
      style: {
        width: 32,
        height: 32,
        borderRadius: 99,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: i === 0 ? 'var(--neutral-950)' : 'var(--neutral-100)',
        color: i === 0 ? 'var(--neutral-0)' : 'var(--neutral-950)',
        font: '600 13px var(--font-ui)'
      }
    }, i + 1, "\xBA")), /*#__PURE__*/React.createElement("div", {
      style: {
        font: '500 26px/1 var(--font-display)',
        letterSpacing: '-0.02em'
      }
    }, brl(t.vendido, 0)), /*#__PURE__*/React.createElement(ProgressBar, {
      value: pct,
      variant: pct >= 90 ? 'success' : 'ink',
      label: 'Meta ' + brl(t.meta, 0),
      valueLabel: pct + '%'
    }));
  }));
}
Object.assign(window, {
  MobileHome,
  MobileOrders,
  MobileStock,
  MobileTeam,
  MHeader,
  MTitle
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/adm-mobile/MobileScreens.jsx", error: String((e && e.message) || e) }); }

// ui_kits/adm-mobile/ios-frame.jsx
try { (() => {
// @ds-adherence-ignore -- omelette starter scaffold (raw elements/hex/px by design)
// Copied omelette starter. Re-running copy_starter_component with this kind overwrites this file with the latest version (page content is unaffected).

/* BEGIN USAGE */
// iOS.jsx — Simplified iOS 26 (Liquid Glass) device frame
// Based on the iOS 26 UI Kit + Figma status bar spec. No assets, no deps.
// Exports (to window): IOSDevice, IOSStatusBar, IOSNavBar, IOSGlassPill, IOSList, IOSListRow, IOSKeyboard
//
// Usage — wrap your screen content in <IOSDevice> to get the bezel, status bar
// and home indicator (props: title, dark, keyboard):
//
//   <IOSDevice title="Settings">
//     ...your screen content...
//   </IOSDevice>
//   <IOSDevice dark title="Search" keyboard>…</IOSDevice>
/* END USAGE */

// ─────────────────────────────────────────────────────────────
// Status bar
// ─────────────────────────────────────────────────────────────
function IOSStatusBar({
  dark = false,
  time = '9:41'
}) {
  const c = dark ? '#fff' : '#000';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 154,
      alignItems: 'center',
      justifyContent: 'center',
      padding: '21px 24px 19px',
      boxSizing: 'border-box',
      position: 'relative',
      zIndex: 20,
      width: '100%'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 22,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 1.5
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: '-apple-system, "SF Pro", system-ui',
      fontWeight: 590,
      fontSize: 17,
      lineHeight: '22px',
      color: c
    }
  }, time)), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 22,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
      paddingTop: 1,
      paddingRight: 1
    }
  }, /*#__PURE__*/React.createElement("svg", {
    width: "19",
    height: "12",
    viewBox: "0 0 19 12"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "0",
    y: "7.5",
    width: "3.2",
    height: "4.5",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "4.8",
    y: "5",
    width: "3.2",
    height: "7",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "9.6",
    y: "2.5",
    width: "3.2",
    height: "9.5",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "14.4",
    y: "0",
    width: "3.2",
    height: "12",
    rx: "0.7",
    fill: c
  })), /*#__PURE__*/React.createElement("svg", {
    width: "17",
    height: "12",
    viewBox: "0 0 17 12"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M8.5 3.2C10.8 3.2 12.9 4.1 14.4 5.6L15.5 4.5C13.7 2.7 11.2 1.5 8.5 1.5C5.8 1.5 3.3 2.7 1.5 4.5L2.6 5.6C4.1 4.1 6.2 3.2 8.5 3.2Z",
    fill: c
  }), /*#__PURE__*/React.createElement("path", {
    d: "M8.5 6.8C9.9 6.8 11.1 7.3 12 8.2L13.1 7.1C11.8 5.9 10.2 5.1 8.5 5.1C6.8 5.1 5.2 5.9 3.9 7.1L5 8.2C5.9 7.3 7.1 6.8 8.5 6.8Z",
    fill: c
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "8.5",
    cy: "10.5",
    r: "1.5",
    fill: c
  })), /*#__PURE__*/React.createElement("svg", {
    width: "27",
    height: "13",
    viewBox: "0 0 27 13"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "0.5",
    y: "0.5",
    width: "23",
    height: "12",
    rx: "3.5",
    stroke: c,
    strokeOpacity: "0.35",
    fill: "none"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "2",
    y: "2",
    width: "20",
    height: "9",
    rx: "2",
    fill: c
  }), /*#__PURE__*/React.createElement("path", {
    d: "M25 4.5V8.5C25.8 8.2 26.5 7.2 26.5 6.5C26.5 5.8 25.8 4.8 25 4.5Z",
    fill: c,
    fillOpacity: "0.4"
  }))));
}

// ─────────────────────────────────────────────────────────────
// Liquid glass pill — blur + tint + shine
// ─────────────────────────────────────────────────────────────
function IOSGlassPill({
  children,
  dark = false,
  style = {}
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      height: 44,
      minWidth: 44,
      borderRadius: 9999,
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: dark ? '0 2px 6px rgba(0,0,0,0.35), 0 6px 16px rgba(0,0,0,0.2)' : '0 1px 3px rgba(0,0,0,0.07), 0 3px 10px rgba(0,0,0,0.06)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 9999,
      backdropFilter: 'blur(12px) saturate(180%)',
      WebkitBackdropFilter: 'blur(12px) saturate(180%)',
      background: dark ? 'rgba(120,120,128,0.28)' : 'rgba(255,255,255,0.5)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 9999,
      boxShadow: dark ? 'inset 1.5px 1.5px 1px rgba(255,255,255,0.15), inset -1px -1px 1px rgba(255,255,255,0.08)' : 'inset 1.5px 1.5px 1px rgba(255,255,255,0.7), inset -1px -1px 1px rgba(255,255,255,0.4)',
      border: dark ? '0.5px solid rgba(255,255,255,0.15)' : '0.5px solid rgba(0,0,0,0.06)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 1,
      display: 'flex',
      alignItems: 'center',
      padding: '0 4px'
    }
  }, children));
}

// ─────────────────────────────────────────────────────────────
// Navigation bar — glass pills + large title
// ─────────────────────────────────────────────────────────────
function IOSNavBar({
  title = 'Title',
  dark = false,
  trailingIcon = true
}) {
  const muted = dark ? 'rgba(255,255,255,0.6)' : '#404040';
  const text = dark ? '#fff' : '#000';
  const pillIcon = content => /*#__PURE__*/React.createElement(IOSGlassPill, {
    dark: dark
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 36,
      height: 36,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, content));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      paddingTop: 62,
      paddingBottom: 10,
      position: 'relative',
      zIndex: 5
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 16px'
    }
  }, pillIcon(/*#__PURE__*/React.createElement("svg", {
    width: "12",
    height: "20",
    viewBox: "0 0 12 20",
    fill: "none",
    style: {
      marginLeft: -1
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: "M10 2L2 10l8 8",
    stroke: muted,
    strokeWidth: "2.5",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }))), trailingIcon && pillIcon(/*#__PURE__*/React.createElement("svg", {
    width: "22",
    height: "6",
    viewBox: "0 0 22 6"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "3",
    cy: "3",
    r: "2.5",
    fill: muted
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "11",
    cy: "3",
    r: "2.5",
    fill: muted
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "19",
    cy: "3",
    r: "2.5",
    fill: muted
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '0 16px',
      fontFamily: '-apple-system, system-ui',
      fontSize: 34,
      fontWeight: 700,
      lineHeight: '41px',
      color: text,
      letterSpacing: 0.4
    }
  }, title));
}

// ─────────────────────────────────────────────────────────────
// Grouped list (inset card, r:26) + row (52px)
// ─────────────────────────────────────────────────────────────
function IOSListRow({
  title,
  detail,
  icon,
  chevron = true,
  isLast = false,
  dark = false
}) {
  const text = dark ? '#fff' : '#000';
  const sec = dark ? 'rgba(235,235,245,0.6)' : 'rgba(60,60,67,0.6)';
  const ter = dark ? 'rgba(235,235,245,0.3)' : 'rgba(60,60,67,0.3)';
  const sep = dark ? 'rgba(84,84,88,0.65)' : 'rgba(60,60,67,0.12)';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      minHeight: 52,
      padding: '0 16px',
      position: 'relative',
      fontFamily: '-apple-system, system-ui',
      fontSize: 17,
      letterSpacing: -0.43
    }
  }, icon && /*#__PURE__*/React.createElement("div", {
    style: {
      width: 30,
      height: 30,
      borderRadius: 7,
      background: icon,
      marginRight: 12,
      flexShrink: 0
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      color: text
    }
  }, title), detail && /*#__PURE__*/React.createElement("span", {
    style: {
      color: sec,
      marginRight: 6
    }
  }, detail), chevron && /*#__PURE__*/React.createElement("svg", {
    width: "8",
    height: "14",
    viewBox: "0 0 8 14",
    style: {
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: "M1 1l6 6-6 6",
    stroke: ter,
    strokeWidth: "2",
    fill: "none",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  })), !isLast && /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      left: icon ? 58 : 16,
      height: 0.5,
      background: sep
    }
  }));
}
function IOSList({
  header,
  children,
  dark = false
}) {
  const hc = dark ? 'rgba(235,235,245,0.6)' : 'rgba(60,60,67,0.6)';
  const bg = dark ? '#1C1C1E' : '#fff';
  return /*#__PURE__*/React.createElement("div", null, header && /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: '-apple-system, system-ui',
      fontSize: 13,
      color: hc,
      textTransform: 'uppercase',
      padding: '8px 36px 6px',
      letterSpacing: -0.08
    }
  }, header), /*#__PURE__*/React.createElement("div", {
    style: {
      background: bg,
      borderRadius: 26,
      margin: '0 16px',
      overflow: 'hidden'
    }
  }, children));
}

// ─────────────────────────────────────────────────────────────
// Device frame
// ─────────────────────────────────────────────────────────────
function IOSDevice({
  children,
  width = 402,
  height = 874,
  dark = false,
  title,
  keyboard = false
}) {
  return (
    /*#__PURE__*/
    // data-om-starter: inert presence marker — Claude Design's starter-usage
    // probe reads it; it renders nothing. Keep it on this root element.
    React.createElement("div", {
      "data-om-starter": "ios-frame",
      style: {
        width,
        height,
        borderRadius: 48,
        overflow: 'hidden',
        position: 'relative',
        background: dark ? '#000' : '#F2F2F7',
        boxShadow: '0 40px 80px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.12)',
        fontFamily: '-apple-system, system-ui, sans-serif',
        WebkitFontSmoothing: 'antialiased'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        position: 'absolute',
        top: 11,
        left: '50%',
        transform: 'translateX(-50%)',
        width: 126,
        height: 37,
        borderRadius: 24,
        background: '#000',
        zIndex: 50
      }
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10
      }
    }, /*#__PURE__*/React.createElement(IOSStatusBar, {
      dark: dark
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        height: '100%',
        display: 'flex',
        flexDirection: 'column'
      }
    }, title !== undefined && /*#__PURE__*/React.createElement(IOSNavBar, {
      title: title,
      dark: dark
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1,
        overflow: 'auto'
      }
    }, children), keyboard && /*#__PURE__*/React.createElement(IOSKeyboard, {
      dark: dark
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 60,
        height: 34,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-end',
        paddingBottom: 8,
        pointerEvents: 'none'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        width: 139,
        height: 5,
        borderRadius: 100,
        background: dark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.25)'
      }
    })))
  );
}

// ─────────────────────────────────────────────────────────────
// Keyboard — iOS 26 liquid glass
// ─────────────────────────────────────────────────────────────
function IOSKeyboard({
  dark = false
}) {
  const glyph = dark ? 'rgba(255,255,255,0.7)' : '#595959';
  const sugg = dark ? 'rgba(255,255,255,0.6)' : '#333';
  const keyBg = dark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.85)';

  // special-key icons
  const icons = {
    shift: /*#__PURE__*/React.createElement("svg", {
      width: "19",
      height: "17",
      viewBox: "0 0 19 17"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M9.5 1L1 9.5h4.5V16h8V9.5H18L9.5 1z",
      fill: glyph
    })),
    del: /*#__PURE__*/React.createElement("svg", {
      width: "23",
      height: "17",
      viewBox: "0 0 23 17"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M7 1h13a2 2 0 012 2v11a2 2 0 01-2 2H7l-6-7.5L7 1z",
      fill: "none",
      stroke: glyph,
      strokeWidth: "1.6",
      strokeLinejoin: "round"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M10 5l7 7M17 5l-7 7",
      stroke: glyph,
      strokeWidth: "1.6",
      strokeLinecap: "round"
    })),
    ret: /*#__PURE__*/React.createElement("svg", {
      width: "20",
      height: "14",
      viewBox: "0 0 20 14"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M18 1v6H4m0 0l4-4M4 7l4 4",
      fill: "none",
      stroke: "#fff",
      strokeWidth: "1.8",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }))
  };
  const key = (content, {
    w,
    flex,
    ret,
    fs = 25,
    k
  } = {}) => /*#__PURE__*/React.createElement("div", {
    key: k,
    style: {
      height: 42,
      borderRadius: 8.5,
      flex: flex ? 1 : undefined,
      width: w,
      minWidth: 0,
      background: ret ? '#08f' : keyBg,
      boxShadow: '0 1px 0 rgba(0,0,0,0.075)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: '-apple-system, "SF Compact", system-ui',
      fontSize: fs,
      fontWeight: 458,
      color: ret ? '#fff' : glyph
    }
  }, content);
  const row = (keys, pad = 0) => /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6.5,
      justifyContent: 'center',
      padding: `0 ${pad}px`
    }
  }, keys.map(l => key(l, {
    flex: true,
    k: l
  })));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 15,
      borderRadius: 27,
      overflow: 'hidden',
      padding: '11px 0 2px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      boxShadow: dark ? '0 -2px 20px rgba(0,0,0,0.09)' : '0 -1px 6px rgba(0,0,0,0.018), 0 -3px 20px rgba(0,0,0,0.012)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 27,
      backdropFilter: 'blur(12px) saturate(180%)',
      WebkitBackdropFilter: 'blur(12px) saturate(180%)',
      background: dark ? 'rgba(120,120,128,0.14)' : 'rgba(255,255,255,0.25)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 27,
      boxShadow: dark ? 'inset 1.5px 1.5px 1px rgba(255,255,255,0.15)' : 'inset 1.5px 1.5px 1px rgba(255,255,255,0.7), inset -1px -1px 1px rgba(255,255,255,0.4)',
      border: dark ? '0.5px solid rgba(255,255,255,0.15)' : '0.5px solid rgba(0,0,0,0.06)',
      pointerEvents: 'none'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 20,
      alignItems: 'center',
      padding: '8px 22px 13px',
      width: '100%',
      boxSizing: 'border-box',
      position: 'relative'
    }
  }, ['"The"', 'the', 'to'].map((w, i) => /*#__PURE__*/React.createElement(React.Fragment, {
    key: i
  }, i > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      width: 1,
      height: 25,
      background: '#ccc',
      opacity: 0.3
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      textAlign: 'center',
      fontFamily: '-apple-system, system-ui',
      fontSize: 17,
      color: sugg,
      letterSpacing: -0.43,
      lineHeight: '22px'
    }
  }, w)))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 13,
      padding: '0 6.5px',
      width: '100%',
      boxSizing: 'border-box',
      position: 'relative'
    }
  }, row(['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p']), row(['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], 20), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 14.25,
      alignItems: 'center'
    }
  }, key(icons.shift, {
    w: 45,
    k: 'shift'
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6.5,
      flex: 1
    }
  }, ['z', 'x', 'c', 'v', 'b', 'n', 'm'].map(l => key(l, {
    flex: true,
    k: l
  }))), key(icons.del, {
    w: 45,
    k: 'del'
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6,
      alignItems: 'center'
    }
  }, key('ABC', {
    w: 92.25,
    fs: 18,
    k: 'abc'
  }), key('', {
    flex: true,
    k: 'space'
  }), key(icons.ret, {
    w: 92.25,
    ret: true,
    k: 'ret'
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 56,
      width: '100%',
      position: 'relative'
    }
  }));
}
Object.assign(window, {
  IOSDevice,
  IOSStatusBar,
  IOSNavBar,
  IOSGlassPill,
  IOSList,
  IOSListRow,
  IOSKeyboard
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/adm-mobile/ios-frame.jsx", error: String((e && e.message) || e) }); }

__ds_ns.Button = __ds_scope.Button;

__ds_ns.IconButton = __ds_scope.IconButton;

__ds_ns.AreaChart = __ds_scope.AreaChart;

__ds_ns.BarChart = __ds_scope.BarChart;

__ds_ns.DataTable = __ds_scope.DataTable;

__ds_ns.DonutChart = __ds_scope.DonutChart;

__ds_ns.Avatar = __ds_scope.Avatar;

__ds_ns.Badge = __ds_scope.Badge;

__ds_ns.Card = __ds_scope.Card;

__ds_ns.DotMeter = __ds_scope.DotMeter;

__ds_ns.HeroCard = __ds_scope.HeroCard;

__ds_ns.ProgressBar = __ds_scope.ProgressBar;

__ds_ns.StatCard = __ds_scope.StatCard;

__ds_ns.Tag = __ds_scope.Tag;

__ds_ns.Dialog = __ds_scope.Dialog;

__ds_ns.Toast = __ds_scope.Toast;

__ds_ns.Tooltip = __ds_scope.Tooltip;

__ds_ns.Checkbox = __ds_scope.Checkbox;

__ds_ns.Input = __ds_scope.Input;

__ds_ns.Kbd = __ds_scope.Kbd;

__ds_ns.Radio = __ds_scope.Radio;

__ds_ns.SearchInput = __ds_scope.SearchInput;

__ds_ns.Select = __ds_scope.Select;

__ds_ns.Switch = __ds_scope.Switch;

__ds_ns.Icon = __ds_scope.Icon;

__ds_ns.Menu = __ds_scope.Menu;

__ds_ns.NavItem = __ds_scope.NavItem;

__ds_ns.SegmentedControl = __ds_scope.SegmentedControl;

__ds_ns.Tabs = __ds_scope.Tabs;

})();
