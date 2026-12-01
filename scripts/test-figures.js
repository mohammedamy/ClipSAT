#!/usr/bin/env node
/**
 * scripts/test-figures.js
 * Unit test suite for ClipSAT's theme-aware, accessible figure renderers (Plan 10.3a).
 * Tests both window._renderFig and window.renderMathFigure across all 14 figure types.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');

// Load compiled figures module in a simulated window environment
const figuresPath = path.join(__dirname, '..', 'public', 'js', 'figures.js');
if (!fs.existsSync(figuresPath)) {
  console.error('figures.js not found. Run "node build.js" first.');
  process.exit(1);
}

const window = {};
global.window = window;

const code = fs.readFileSync(figuresPath, 'utf8');
// Evaluate in global context
const fn = new Function('window', code);
fn(window);

console.log('── Running Plan 10.3a Figure Renderer Unit Tests ──');

let passed = 0;
let failed = 0;

function it(desc, fnTest) {
  try {
    fnTest();
    console.log(`  ✓ ${desc}`);
    passed++;
  } catch (err) {
    console.error(`  ✗ ${desc}`);
    console.error(`    ${err.message}`);
    failed++;
  }
}

// 1. Palette check
it('Palette defines CSS custom property variables with fallbacks', () => {
  assert.strictEqual(typeof window.FIG_INDIGO, 'string');
  assert.ok(window.FIG_INDIGO.includes('var(--fig-indigo'), 'FIG_INDIGO should use var(--fig-indigo)');
  assert.ok(window.FIG_BG.includes('var(--fig-bg'), 'FIG_BG should use var(--fig-bg)');
  assert.ok(window.FIG_INK.includes('var(--fig-ink'), 'FIG_INK should use var(--fig-ink)');
  assert.ok(window.FIG_BORDER.includes('var(--fig-border'), 'FIG_BORDER should use var(--fig-border)');
  assert.ok(window.FIG_GRID.includes('var(--fig-grid'), 'FIG_GRID should use var(--fig-grid)');
  assert.ok(window.FIG_AMBER.includes('var(--fig-amber'), 'FIG_AMBER should use var(--fig-amber)');
  assert.ok(window.FIG_TEAL.includes('var(--fig-teal'), 'FIG_TEAL should use var(--fig-teal)');
});

// 2. Export check
it('Exposes _renderFig, renderMathFigure, and _figA11yLabel on window', () => {
  assert.strictEqual(typeof window._renderFig, 'function');
  assert.strictEqual(typeof window.renderMathFigure, 'function');
  assert.strictEqual(typeof window._figA11yLabel, 'function');
});

// Fixtures for all 14 figure types
const fixtures = [
  {
    type: 'fn',
    name: 'Function Plot (fn)',
    fig: {
      type: 'fn',
      fns: [{ fn: 'x^2 - 4', label: 'f(x) = x^2 - 4' }],
      points: [{ x: 2, y: 0, label: 'Root (2,0)' }, { x: 0, y: -4, open: true }],
      xrange: [-4, 4],
      yrange: [-5, 5]
    }
  },
  {
    type: 'triangle',
    name: 'Triangle',
    fig: {
      type: 'triangle',
      vertices: [[0, 0], [4, 0], [0, 3]],
      labels: ['A', 'B', 'C'],
      sides: ['4', '5', '3'],
      angles: ['', '', '90°'],
      right: 0
    }
  },
  {
    type: 'polygon',
    name: 'Polygon / Rectangle',
    fig: {
      type: 'rect',
      vertices: [[0, 0], [6, 0], [6, 4], [0, 4]],
      labels: ['A', 'B', 'C', 'D'],
      sides: ['6', '4', '6', '4']
    }
  },
  {
    type: 'circle',
    name: 'Circle',
    fig: {
      type: 'circle',
      center: 'O',
      radius: '5',
      sector: { start_deg: 0, end_deg: 60, label: '60°' }
    }
  },
  {
    type: 'vertex_angles',
    name: 'Vertex Angles (Vertical)',
    fig: {
      type: 'vertex_angles',
      mode: 'vertical',
      labels: { 1: 'x + 10', 2: '40°' }
    }
  },
  {
    type: 'similar',
    name: 'Similar Shapes',
    fig: {
      type: 'similar',
      vertices: [[0, 0], [6, 0], [3, 4]],
      ratio: 0.6,
      left: { labels: ['A','B','C'], sides: ['6','5','5'], caption: 'Triangle 1' },
      right: { labels: ['D','E','F'], sides: ['10','x','y'], caption: 'Triangle 2' }
    }
  },
  {
    type: 'nested_triangles',
    name: 'Nested Triangles (Thales)',
    fig: {
      type: 'nested_triangles',
      labels: ['A', 'B', 'C', 'D', 'E'],
      sides: { ad: '8', db: '12', ae: '10', ec: 'x', de: '6', bc: '15' }
    }
  },
  {
    type: 'bowtie',
    name: 'Bowtie / Hourglass Triangles',
    fig: {
      type: 'bowtie',
      labels: ['A', 'B', 'C', 'D', 'E'],
      sides: { ab: '12', cd: '20', ae: '9', ec: '15', be: 'x', ed: '10' }
    }
  },
  {
    type: 'right_triangle_altitude',
    name: 'Right Triangle Altitude (Geometric Mean)',
    fig: {
      type: 'right_triangle_altitude',
      labels: ['A', 'B', 'C', 'D'],
      altitude: 'h',
      p: '9',
      q: '16',
      a: '20',
      b: '15'
    }
  },
  {
    type: 'shadow_similarity',
    name: 'Shadow Similarity (Indirect Measurement)',
    fig: {
      type: 'shadow_similarity',
      obj1: { label: 'Surveyor', height: '6 ft', shadow: '8 ft' },
      obj2: { label: 'Tower', height: 'h', shadow: '60 ft' },
      angle_label: 'θ'
    }
  },
  {
    type: 'angle_bisector',
    name: 'Angle Bisector Triangle',
    fig: {
      type: 'angle_bisector',
      labels: ['A', 'B', 'C', 'D'],
      sides: { ab: '12', ac: '18', bd: '6', dc: 'x' }
    }
  },
  {
    type: 'overlapping_triangles',
    name: 'Overlapping Inverted Similar Triangles',
    fig: {
      type: 'overlapping_triangles',
      labels: ['A', 'B', 'C', 'D', 'E'],
      sides: { ad: '6', db: '10', ae: '8', ec: '4', de: '7', bc: 'x' }
    }
  },
  {
    type: 'circle_chords_similarity',
    name: 'Circle Intersecting Chords Similarity',
    fig: {
      type: 'circle_chords_similarity',
      labels: ['A', 'B', 'C', 'D', 'P'],
      sides: { pa: '4', pb: '9', pc: '6', pd: 'x' }
    }
  },
  {
    type: 'trapezoid_diagonals',
    name: 'Trapezoid Diagonals Similarity',
    fig: {
      type: 'trapezoid_diagonals',
      labels: ['A', 'B', 'C', 'D', 'P'],
      sides: { ab: '8', cd: '14' }
    }
  },
  {
    type: 'transversal',
    name: 'Transversal',
    fig: {
      type: 'transversal',
      angle: 65,
      labels: { 1: '115°', 5: 'x' }
    }
  },
  {
    type: 'bar',
    name: 'Bar Chart',
    fig: {
      type: 'bar',
      title: 'Exam Scores',
      data: [{ label: 'A', val: 12 }, { label: 'B', val: 24 }, { label: 'C', val: 18 }]
    }
  },
  {
    type: 'dots',
    name: 'Dots Diagram',
    fig: {
      type: 'dots',
      total: 15,
      groups: [{ n: 10, label: 'Blue' }, { n: 5, label: 'Red' }],
      bag: true
    }
  },
  {
    type: 'venn',
    name: 'Venn Diagram',
    fig: {
      type: 'venn',
      title: 'Probability Events',
      textA: 'P(A)=0.5',
      textB: 'P(B)=0.4'
    }
  },
  {
    type: 'scatter',
    name: 'Scatter Plot',
    fig: {
      type: 'scatter',
      title: 'Height vs Weight',
      pts: [[150, 50], [160, 58], [170, 65], [180, 75]],
      xlabel: 'Height (cm)',
      ylabel: 'Weight (kg)'
    }
  },
  {
    type: 'numberline',
    name: 'Number Line',
    fig: {
      type: 'numberline',
      range: [-3, 7],
      points: [{ x: 2, label: 'P' }, { x: 5, open: true, label: 'Q' }],
      shade: [[0, 4]]
    }
  },
  {
    type: 'geometry_3d',
    name: '3D Geometry (renderMathFigure)',
    fig: {
      type: 'geometry_3d',
      solid: 'cylinder',
      radius: 4,
      height: 10,
      labels: { r: '4', h: '10' }
    }
  },
  {
    type: 'pie',
    name: 'Pie Chart (renderMathFigure)',
    fig: {
      type: 'pie',
      title: 'Budget Allocation',
      slices: [{ label: 'Tuition', val: 60 }, { label: 'Books', val: 40 }]
    }
  },
  {
    type: 'box_plot',
    name: 'Box Plot (box_plot)',
    fig: {
      type: 'box_plot',
      title: 'Class Scores',
      min: 45,
      q1: 62,
      med: 74,
      q3: 88,
      max: 98,
      outliers: [30]
    }
  },
  {
    type: 'histogram',
    name: 'Histogram',
    fig: {
      type: 'histogram',
      title: 'Commute Times',
      bins: ['0–10', '10–20', '20–30', '30–40', '40–50'],
      freqs: [4, 12, 18, 9, 3],
      xlabel: 'Minutes'
    }
  },
  {
    type: 'dot_plot',
    name: 'Dot Plot',
    fig: {
      type: 'dot_plot',
      title: 'Siblings per Student',
      data: [0, 1, 1, 2, 2, 2, 2, 3, 3, 4],
      xlabel: 'Number of Siblings'
    }
  },
  {
    type: 'unit_circle',
    name: 'Unit Circle',
    fig: {
      type: 'unit_circle',
      title: 'Trig Reference',
      angle: 45,
      showTriangle: true
    }
  },
  {
    type: 'sinusoid',
    name: 'Sinusoid',
    fig: {
      type: 'sinusoid',
      title: 'Tidal Wave',
      amp: 3,
      period: 6.28,
      midline: 2,
      fnType: 'sin'
    }
  },
  {
    type: 'normal_curve',
    name: 'Normal Curve',
    fig: {
      type: 'normal_curve',
      title: 'Standard Normal Distribution',
      mean: 100,
      sd: 15,
      shade: [85, 115]
    }
  },
  {
    type: 'slope_field',
    name: 'Slope Field',
    fig: {
      type: 'slope_field',
      title: 'dy/dx = x - y',
      fn: 'x - y',
      xrange: [-3, 3],
      yrange: [-3, 3],
      solution: { x0: 0, y0: 1 }
    }
  },
  {
    type: 'two_way_table',
    name: 'Two-Way Table',
    fig: {
      type: 'two_way_table',
      title: 'Survey Results',
      rows: ['Grade 10', 'Grade 11'],
      cols: ['Pass', 'Fail'],
      data: [[45, 5], [48, 2]],
      highlight: { row: 0, col: 0 }
    }
  },
  {
    type: 'cumulative_frequency',
    name: 'Cumulative Frequency Curve',
    fig: {
      type: 'cumulative_frequency',
      title: 'Exam Marks Cumulative Frequency',
      points: [[0, 0], [20, 10], [40, 25], [60, 60], [80, 90], [100, 100]],
      xrange: [0, 100],
      yrange: [0, 100],
      median: 55,
      q1: 38,
      q3: 72
    }
  },
  {
    type: 'tree_diagram',
    name: 'Tree Diagram',
    fig: {
      type: 'tree_diagram',
      title: 'Probability Tree',
      branches: [
        {
          label: 'Pass',
          prob: '0.8',
          branches: [
            { label: 'Honors', prob: '0.3', outcome: 'PH' },
            { label: 'Regular', prob: '0.7', outcome: 'PR' }
          ]
        },
        {
          label: 'Fail',
          prob: '0.2',
          branches: [
            { label: 'Retake', prob: '0.9', outcome: 'FR' },
            { label: 'Drop', prob: '0.1', outcome: 'FD' }
          ]
        }
      ]
    }
  },
  {
    type: 'bearings',
    name: 'Compass Bearings',
    fig: {
      type: 'bearings',
      title: 'Navigation Bearing',
      pointA: { name: 'A', x: 80, y: 160 },
      pointB: { name: 'B', x: 200, y: 70 },
      bearing: '058°',
      distance: '15 km'
    }
  },
  {
    type: 'sign_chart',
    name: 'Sign Chart',
    fig: {
      type: 'sign_chart',
      title: 'First Derivative Analysis',
      points: [-2, 3],
      rows: [
        { label: "f'(x)", signs: ['+', '0', '-', '0', '+'] },
        { label: "f(x)", shape: ['↗', 'Max', '↘', 'Min', '↗'] }
      ]
    }
  },
  {
    type: 'transformation_grid',
    name: 'Transformation Grid',
    fig: {
      type: 'transformation_grid',
      title: 'Reflection across y = x',
      object: [[1, 1], [3, 1], [3, 4]],
      image: [[1, 1], [1, 3], [4, 3]],
      objectLabels: ['A', 'B', 'C'],
      mirrorLine: { m: 1, c: 0, label: 'y = x' }
    }
  },
  {
    type: 'voronoi',
    name: 'Voronoi Diagram',
    fig: {
      type: 'voronoi',
      title: 'IB AI Voronoi Cells',
      sites: [
        { x: 2, y: 3, label: 'A' },
        { x: 8, y: 2, label: 'B' },
        { x: 5, y: 8, label: 'C' }
      ],
      edges: [
        { x1: 5, y1: 0, x2: 5, y2: 4.25 },
        { x1: 5, y1: 4.25, x2: 0, y2: 6.5 },
        { x1: 5, y1: 4.25, x2: 10, y2: 6.8 }
      ],
      queryPoint: { x: 4, y: 4, label: 'P', toSite: 'A' },
      emptyCircle: { cx: 5, cy: 4.25, r: 3.25, label: 'Toxic Waste Site' }
    }
  }
];

// Test each fixture
fixtures.forEach(({ type, name, fig }) => {
  it(`Renders accessible output for ${name}`, () => {
    const out = window._renderFig(fig);
    assert.ok(out && out.length > 50, `Rendered output should not be empty for ${type}`);
    if (type === 'two_way_table' || type === 'table') {
      assert.ok(out.includes('<table') && out.includes('role="table"'), `Table for ${type} must have role="table"`);
      assert.ok(out.includes('aria-label="'), `Table for ${type} must have aria-label`);
    } else {
      assert.ok(out.includes('role="img"'), `SVG for ${type} must have role="img"`);
      assert.ok(out.includes('aria-label="'), `SVG for ${type} must have aria-label`);
      assert.ok(out.includes('<title>'), `SVG for ${type} must have <title>`);
      assert.ok(!out.includes('style="background:#fbfcfe'), `SVG for ${type} should not have hardcoded white background`);
    }

    // Verify accessible description is meaningful
    const label = window._figA11yLabel(fig);
    assert.ok(label && label.length > 5, `_figA11yLabel for ${type} should return descriptive text (got: "${label}")`);
    assert.notStrictEqual(label, 'Mathematical figure', `_figA11yLabel for ${type} should not fallback to generic placeholder`);
  });
});

// Test open point theming
it('Open points on numberline and fn plots use FIG_BG instead of hardcoded white (#fff)', () => {
  const fnSvg = window._renderFig({
    type: 'fn',
    fns: [{ fn: 'x' }],
    points: [{ x: 1, y: 1, open: true }]
  });
  assert.ok(!fnSvg.includes('fill="#fff"'), 'Open point on fn should use FIG_BG, not #fff');

  const nlSvg = window._renderFig({
    type: 'numberline',
    range: [-2, 2],
    points: [{ x: 0, open: true }]
  });
  assert.ok(!nlSvg.includes('fill="#fff"'), 'Open point on numberline should use FIG_BG, not #fff');
});

// Test cylinder and sphere shading in 3D geometry
it('3D Geometry cylinder and sphere use theme-aware fills', () => {
  const cylSvg = window._renderFig({
    type: 'geometry_3d',
    solid: 'cylinder',
    radius: 3,
    height: 6
  });
  assert.ok(!cylSvg.includes('fill="#eef2fa"'), 'Cylinder top face should use theme fill, not hardcoded #eef2fa');

  const sphSvg = window._renderFig({
    type: 'geometry_3d',
    solid: 'sphere',
    radius: 5
  });
  assert.ok(!sphSvg.includes('stop-color="#eef2fb"'), 'Sphere gradient should use theme stop-color, not #eef2fb');
});

// Test figureBlock schema validation (Plan 10.3c / 10.5)
it('course_schema.json validates figureBlock in chapter blocks[]', () => {
  const Ajv = require('ajv');
  const schemaPath = path.join(__dirname, '..', 'course_schema.json');
  const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
  const ajv = new Ajv({ allErrors: true, strict: false });
  ajv.addSchema(schema, schema.$id);
  const validateChapter = ajv.compile({ $ref: `${schema.$id}#/definitions/chapter` });

  const testChapter = {
    id: 'test-diagrams',
    title: { en: 'Diagram Foundations', ar: null },
    content: {
      blocks: [
        {
          kind: 'figure',
          id: 'fig-unit-circle',
          title: { en: 'The Unit Circle', ar: null },
          caption: { en: 'Angles in standard position with terminal points.', ar: null },
          figure: {
            type: 'unit_circle',
            angles: [0, 30, 45, 60, 90]
          }
        }
      ]
    }
  };

  const valid = validateChapter(testChapter);
  assert.ok(valid, `Test chapter with figure block should validate against course_schema.json: ${JSON.stringify(validateChapter.errors)}`);
});

// Test SSR renderFig filter produces accessible SVG
it('renderFig SSR filter returns valid accessible SVG for figure block', () => {
  const spec = {
    type: 'box_plot',
    fiveNum: [10, 25, 40, 65, 80],
    axis: { min: 0, max: 100, step: 20 }
  };
  const svg = window._renderFig(spec);
  assert.ok(svg.includes('<svg'), 'Should return SVG markup');
  assert.ok(svg.includes('role="img"'), 'Should have role="img"');
  assert.ok(svg.includes('aria-label='), 'Should have aria-label');
  assert.ok(svg.includes('class="mfig-svg"'), 'Should have class="mfig-svg"');
  assert.ok(svg.includes('var(--fig-'), 'Should use theme-aware tokens');
});

// Test CSS constraints on figure size (Plan: Anti-giant diagram styling)
it('CSS restricts diagram SVGs and wrappers to compact dimensions (no giant diagrams)', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'src', 'styles', 'main.css'), 'utf8');
  assert.ok(css.includes('.mfig-svg{display:block;width:100%;max-width:320px;max-height:230px'), 'mfig-svg should be constrained to max-width 320px');
  assert.ok(css.includes('.cq-figure svg,.fep-figure svg{max-width:320px'), 'fep-figure svg should be constrained to max-width 320px');
  assert.ok(css.includes('.mfig{margin:14px auto;width:fit-content'), 'mfig wrapper should be fit-content centered');
});

// Test 05b verifier anti-leak and topic mismatch
it('AI question verifier detects and patches/rejects figure answer leaks and mismatches', () => {
  const verifierCode = fs.readFileSync(path.join(__dirname, '..', 'src', 'scripts', 'modules', '05b-ai-question-verifier.js'), 'utf8');
  const simWindow = {};
  const fnV = new Function('window', verifierCode);
  fnV(simWindow);
  const internal = simWindow.ClipSATVerifyAI._internal;
  assert.strictEqual(typeof internal.figureProblem, 'function');

  // Case 1: Leaked hypotenuse answer (6, 8, 10 right triangle) auto-patched to '?'
  const leakingQ = {
    text: 'A right triangle has legs of lengths 6 and 8. What is the length of its hypotenuse?',
    choices: ['7', '9', '10', '14'],
    answer: 2,
    figure: {
      type: 'geometry_2d',
      shapes: [{
        shape: 'triangle',
        pts: [[0, 0], [8, 0], [0, 6]],
        right_angle: 0,
        sides: ['8', '10', '6']
      }]
    }
  };
  const prob = internal.figureProblem(leakingQ.figure, leakingQ);
  // Auto-patched the '10' side to '?'
  assert.strictEqual(prob, null, 'Should pass after auto-patching leaked hypotenuse');
  assert.strictEqual(leakingQ.figure.shapes[0].sides[1], '?', 'Leaked side 10 must be replaced with ?');

  // Case 2: Leaked triangle angle auto-patched to '?'
  const leakingAngleQ = {
    text: 'In the figure, what is the measure of angle C?',
    choices: ['40°', '50°', '60°', '70°'],
    answer: 2,
    figure: {
      type: 'triangle',
      angles: ['50°', '70°', '60°']
    }
  };
  const probAngle = internal.figureProblem(leakingAngleQ.figure, leakingAngleQ);
  assert.strictEqual(probAngle, null, 'Should pass after auto-patching leaked angle');
  assert.strictEqual(leakingAngleQ.figure.angles[2], '?', 'Leaked angle 60° must be replaced with ?');

  // Case 3: Leaked circle radius auto-patched to '?'
  const leakingCircleQ = {
    text: 'A circle has center (0,0). What is the radius of the circle?',
    choices: ['3', '4', '5', '6'],
    answer: 2,
    figure: {
      type: 'circle',
      center: 'O',
      radius: '5'
    }
  };
  const probCircle = internal.figureProblem(leakingCircleQ.figure, leakingCircleQ);
  assert.strictEqual(probCircle, null, 'Should pass after auto-patching leaked circle radius');
  assert.strictEqual(leakingCircleQ.figure.radius, '?', 'Leaked radius 5 must be replaced with ?');

  // Case 4: Line function label leaking equation auto-patched to 'Line'
  const leakingLineQ = {
    text: 'What is the slope of the line shown in the figure?',
    choices: ['2', '-2', '1/2', '-1/2'],
    answer: 0,
    figure: {
      type: 'fn',
      fns: [{ fn: '2*x + 1', label: 'y = 2x + 1' }]
    }
  };
  const probLine = internal.figureProblem(leakingLineQ.figure, leakingLineQ);
  assert.strictEqual(probLine, null, 'Should pass after auto-patching line label');
  assert.strictEqual(leakingLineQ.figure.fns[0].label, 'Line', 'Line equation label must be replaced with Line');

  // Case 5: Quadratic roots on pure solve question rejected
  const leakingRootsQ = {
    text: 'Solve x^2 - 5x + 6 = 0 for x.',
    choices: ['2, 3', '-2, -3', '1, 6', '-1, -6'],
    answer: 0,
    figure: {
      type: 'fn',
      fns: [{ fn: 'x^2 - 5*x + 6' }],
      points: [{ x: 2, y: 0, label: 'x = 2' }, { x: 3, y: 0, label: 'x = 3' }]
    }
  };
  const probRoots = internal.figureProblem(leakingRootsQ.figure, leakingRootsQ);
  assert.ok(probRoots && probRoots.includes('leaks quadratic roots'), 'Should reject figure that solves quadratic roots on pure solve');

  // Case 6: Pure solve inequality numberline rejected
  const leakingIneqQ = {
    text: 'Solve 2x - 3 < 7.',
    choices: ['x < 5', 'x > 5', 'x < 2', 'x > 2'],
    answer: 0,
    figure: {
      type: 'numberline',
      range: [-2, 8],
      shade: [[-2, 5]]
    }
  };
  const probIneq = internal.figureProblem(leakingIneqQ.figure, leakingIneqQ);
  assert.ok(probIneq && probIneq.includes('numberline figure solves inequality'), 'Should reject numberline on pure solve inequality');

  // Case 7: 3D solid figure on box plot question rejected
  const mismatched3dQ = {
    text: 'In the box plot of test scores, what is the value of Q_1?',
    choices: ['65', '70', '75', '80'],
    answer: 1,
    figure: {
      type: 'geometry_3d',
      solid: 'prism',
      width: 10,
      height: 5,
      depth: 4
    }
  };
  const prob3d = internal.figureProblem(mismatched3dQ.figure, mismatched3dQ);
  assert.ok(prob3d && prob3d.includes('geometry_3d figure attached to non-3D question'), 'Should reject 3D solid on box plot question');

  // Case 8: Matrix table leaking dimensions in caption rejected
  const leakingMatrixQ = {
    text: 'What are the dimensions of matrix A?',
    choices: ['2 x 3', '3 x 2', '2 x 2', '3 x 3'],
    answer: 0,
    figure: {
      type: 'table',
      caption: 'Matrix Structure (2 × 3)',
      headers: ['c1', 'c2', 'c3'],
      rows: [['1', '2', '3'], ['4', '5', '6']]
    }
  };
  const probMatrix = internal.figureProblem(leakingMatrixQ.figure, leakingMatrixQ);
  assert.ok(probMatrix && probMatrix.includes('matrix structure table leaks dimensions'), 'Should reject matrix table leaking dimension in caption');

  // Case 9: Mismatched fn graph on pure trig evaluation
  const mismatchedQ = {
    text: 'Evaluate \\cos(120^\\circ).',
    choices: ['-1/2', '1/2', '-\\sqrt{3}/2', '\\sqrt{3}/2'],
    answer: 0,
    figure: {
      type: 'fn',
      fns: [{ fn: '(x)*(x)', label: 'f(x)' }]
    }
  };
  const prob2 = internal.figureProblem(mismatchedQ.figure, mismatchedQ);
  assert.ok(prob2 && prob2.includes('figure graph does not fit the question topic'), 'Should detect mismatched function graph on trig evaluation');
});

it('Figure renderer handles camelCase and synonym aliases correctly', () => {
  const aliases = [
    { type: 'boxplot', min: 10, q1: 20, med: 30, q3: 40, max: 50 },
    { type: 'cumulativeFrequency', points: [[0, 0], [50, 20], [100, 60]] },
    { type: 'treeDiagram', branches: [{ label: 'A', prob: '0.6' }, { label: 'B', prob: '0.4' }] },
    { type: 'bearing', pointA: { name: 'P', x: 50, y: 100 }, pointB: { name: 'Q', x: 150, y: 50 }, bearing: '045°' },
    { type: 'signChart', points: [1], rows: [{ label: "f'(x)", signs: ['+', '0', '-'] }] },
    { type: 'transformationGrid', object: [[0, 0], [2, 0], [0, 2]], image: [[0, 0], [0, 2], [-2, 0]] }
  ];

  aliases.forEach(spec => {
    const svg = window.renderMathFigure(spec);
    assert.ok(svg && svg.length > 50, `renderMathFigure must produce SVG for alias ${spec.type}`);
    assert.ok(svg.includes('<svg') && svg.includes('</svg>'), `Output for ${spec.type} must contain <svg> tags`);
    
    // Also test window._renderFig
    const rendered = window._renderFig(spec);
    assert.ok(rendered && rendered.includes('<svg'), `_renderFig must route alias ${spec.type} cleanly`);
  });
});

it('Statistical and plot SVGs include coordinate inspection attributes and accessible tooltips (Pillar 2.2)', () => {
  // Scatter Plot
  const scatterSvg = window.renderMathFigure({
    type: 'scatter',
    pts: [[1, 2], [3, 4], [5, 6]]
  });
  assert.ok(scatterSvg.includes('mfig-inspect-pt'), 'Scatter plot must attach mfig-inspect-pt class to points');
  assert.ok(scatterSvg.includes('data-inspect="(1, 2)"'), 'Scatter plot must attach data-inspect coordinate tag');
  assert.ok(scatterSvg.includes('<title>(1, 2)</title>'), 'Scatter plot points must include native <title> tooltip');

  // Box Plot
  const boxSvg = window.renderMathFigure({
    type: 'box_plot',
    min: 10, q1: 25, med: 50, q3: 75, max: 100, outliers: [120]
  });
  assert.ok(boxSvg.includes('mfig-inspect-pt'), 'Box plot must attach mfig-inspect-pt to whiskers/median/outliers');
  assert.ok(boxSvg.includes('mfig-inspect-bar'), 'Box plot must attach mfig-inspect-bar to IQR box');
  assert.ok(boxSvg.includes('data-inspect="Median (Q₂): 50"'), 'Box plot must tag median');

  // Histogram
  const histSvg = window.renderMathFigure({
    type: 'histogram',
    freqs: [10, 20, 15],
    bins: ['0-10', '10-20', '20-30']
  });
  assert.ok(histSvg.includes('mfig-inspect-bar'), 'Histogram must attach mfig-inspect-bar to bars');
  assert.ok(histSvg.includes('Bin: 0-10 | Frequency: 10'), 'Histogram must tag bin and frequency');

  // Cumulative Frequency
  const cfSvg = window.renderMathFigure({
    type: 'cumulative_frequency',
    points: [[10, 5], [20, 15], [30, 45], [40, 60]],
    q1: 22, median: 26, q3: 32
  });
  assert.ok(cfSvg.includes('mfig-inspect-pt'), 'Cumulative frequency must attach mfig-inspect-pt');
  assert.ok(cfSvg.includes('data-inspect="(10, 5)"'), 'Cumulative frequency must tag points');
  assert.ok(cfSvg.includes('Cumulative F ='), 'Cumulative frequency quartiles must tag cumulative projection');
});

it('Every SVG renderer enforces direction="ltr" so math axes never mirror on /ar/ RTL pages', () => {
  fixtures.forEach(({ type, fig }) => {
    if (type === 'two_way_table' || type === 'table') return;
    const out = window._renderFig(fig);
    assert.ok(/<svg\b[^>]*\bdirection="ltr"/.test(out), `SVG for ${type} must carry direction="ltr"`);
  });
});

it('Handles bank/content edge-case figure schemas cleanly (pyramid solid, object polygon labels, slope_field f/curves, coinciding transformation vertices, Argand roots, normalized network_graph)', () => {
  // 1. geometry_3d with solid:"pyramid" and baseLength/baseWidth/height
  const pyr = window._renderFig({
    type: 'geometry_3d',
    solid: 'pyramid',
    baseLength: 6,
    baseWidth: 4,
    height: 9
  });
  assert.ok(pyr.includes('<polygon') && pyr.includes('h = 9'), 'Pyramid solid must render polygon faces and height label');
  assert.ok(!/\bNaN\b|\bundefined\b/.test(pyr), 'Pyramid SVG must be NaN/undefined-free');

  // 2. polygon with object vertex labels [{text, x, y}]
  const polySpec = {
    type: 'polygon',
    vertices: [[0, 0], [4, 0], [2, 3]],
    labels: [{ text: 'A', x: 0, y: 0 }, { text: 'B', x: 4, y: 0 }, { text: 'C', x: 2, y: 3 }]
  };
  const polySvg = window._renderFig(polySpec);
  const polyA11y = window._figA11yLabel(polySpec);
  assert.ok(!polySvg.includes('[object Object]') && !polyA11y.includes('[object Object]'), 'Object vertex labels must never serialize to [object Object]');
  assert.ok(polyA11y.includes('A, B, C'), '_figA11yLabel should extract text from object labels');

  // 3. slope_field using f + curves[] array
  const sfSvg = window._renderFig({
    type: 'slope_field',
    f: 'x - y',
    xrange: [-3, 3],
    yrange: [-3, 3],
    curves: [{ x0: 0, y0: 1 }, { x0: -1, y0: -1 }]
  });
  const polyMatches = sfSvg.match(/<polyline\b/g) || [];
  assert.ok(polyMatches.length >= 2, 'slope_field with curves[] must render solution trajectory polylines');
  assert.ok(!/\bNaN\b|\bundefined\b/.test(sfSvg), 'slope_field SVG must be NaN/undefined-free');

  // 4. transformation_grid with coinciding vertex at origin
  const tgSvg = window._renderFig({
    type: 'transformation_grid',
    object: [[0, 0], [3, 0], [0, 2]],
    image: [[0, 0], [0, 3], [-2, 0]],
    objectLabels: ['A', 'B', 'C'],
    imageLabels: ["A'", "B'", "C'"]
  });
  assert.ok(tgSvg.includes('>A<') && tgSvg.includes("&apos;") || tgSvg.includes("A'"), 'transformation_grid must render both A and A\'');
  assert.ok(!/\bNaN\b|\bundefined\b/.test(tgSvg), 'transformation_grid SVG must be NaN/undefined-free');

  // 5. Argand diagram with unit circle + cube roots of unity
  const argSvg = window._renderFig({
    type: 'argand',
    points: [
      { re: 1, im: 0, label: '1' },
      { re: -0.5, im: 0.866, label: 'ω' },
      { re: -0.5, im: -0.866, label: 'ω²' }
    ],
    circles: [{ re: 0, im: 0, r: 1, label: '|z| = 1' }]
  });
  assert.ok(argSvg.includes('<circle') && argSvg.includes('|z| = 1'), 'Argand diagram must render circle and modulus label');
  assert.ok(!/\bNaN\b|\bundefined\b/.test(argSvg), 'Argand SVG must be NaN/undefined-free');

  // 6. network_graph with normalized 0..100 coordinates
  const netSvg = window._renderFig({
    type: 'network_graph',
    title: 'Shortest Path Network',
    nodes: [
      { id: 'S', x: 10, y: 50 },
      { id: 'A', x: 50, y: 15 },
      { id: 'T', x: 90, y: 85 }
    ],
    edges: [
      { from: 'S', to: 'A', weight: 4 },
      { from: 'A', to: 'T', weight: 7 }
    ]
  });
  const cxVals = [...netSvg.matchAll(/<circle cx="([0-9.]+)"/g)].map((m) => Number(m[1]));
  assert.ok(cxVals.length === 3 && Math.max(...cxVals) - Math.min(...cxVals) > 140, 'Normalized 0..100 network_graph coordinates must scale across the SVG canvas');

  // 7. geometry_3d prism geometric width must never collapse wrapper max-width
  const geom3dExplicitW = window._renderFig({
    type: 'geometry_3d',
    solid: 'rectangular_prism',
    length: 3,
    width: 8,
    height: 7,
    w: 240
  });
  assert.ok(
    geom3dExplicitW.includes('max-width:240px') && !geom3dExplicitW.includes('max-width:8px'),
    'geometry_3d with explicit pixel w must use max-width:240px rather than prism width 8px'
  );
  const geom3dDefaultW = window._renderFig({
    type: 'geometry_3d',
    solid: 'rectangular_prism',
    length: 6,
    width: 5,
    height: 4
  });
  assert.ok(
    geom3dDefaultW.includes('max-width:460px') && !geom3dDefaultW.includes('max-width:5px'),
    'geometry_3d without pixel w must default to max-width:460px rather than prism width 5px'
  );
});

it('Normalizes SVG intrinsic sizing (no inline max-width:100% override) and enforces balanced print/PDF caps + sphere/point-segment schemas', () => {
  // 1. Triangle & coordinate SVGs emit bounded width/height (<= 350x245) and never inline max-width:100%
  const triSvg = window._renderFig({
    type: 'triangle',
    vertices: [[0, 0], [4, 0], [0, 3]],
    labels: ['C', 'B', 'A'],
    sides: ['60', '68', '?'],
    right: 0
  });
  const svgOpen = (triSvg.match(/<svg\b[^>]*>/i) || [''])[0];
  assert.ok(svgOpen, 'Triangle output must have <svg> opening tag');
  const wM = svgOpen.match(/\bwidth="(\d+(?:\.\d+)?)"/i);
  const hM = svgOpen.match(/\bheight="(\d+(?:\.\d+)?)"/i);
  assert.ok(wM && Number(wM[1]) >= 220 && Number(wM[1]) <= 350, `Triangle SVG width must be in [220, 350] (got ${wM && wM[1]})`);
  assert.ok(hM && Number(hM[1]) >= 140 && Number(hM[1]) <= 245, `Triangle SVG height must be in [140, 245] (got ${hM && hM[1]})`);
  assert.ok(!/style="[^"]*(?:max-width|width)\s*:\s*100%/i.test(svgOpen), 'SVG inline style must not override CSS with max-width:100% / width:100%');

  const plotSvg = window.renderMathFigure({
    type: 'slope_field',
    fn: 'x - y',
    xrange: [-3, 3],
    yrange: [-3, 3]
  });
  const plotOpen = (plotSvg.match(/<svg\b[^>]*>/i) || [''])[0];
  assert.ok(/\bwidth="\d+"/.test(plotOpen) && /\bheight="\d+"/.test(plotOpen), 'Plot SVGs must include numeric width/height attributes');
  assert.ok(!/style="[^"]*max-width\s*:\s*100%/i.test(plotOpen), 'Plot SVGs must not inline max-width:100%');

  // 1b. Sphere 3D diagram (sat-0611) must draw a centered full-scale circle (r >= 65px) regardless of radius=9/height=18
  const sphereSvg = window._renderFig({
    type: 'geometry_3d',
    solid: 'sphere',
    radius: 9,
    height: 18,
    labels: { r: 'r = 9' }
  });
  assert.ok(sphereSvg.includes('display:block;width:fit-content;margin:0 auto;'), 'Wrapper span must center diagram cleanly');
  const sphereCircleM = sphereSvg.match(/<circle\b[^>]*cx="([\d.]+)"[^>]*cy="([\d.]+)"[^>]*r="([\d.]+)"[^>]*stroke="/i);
  assert.ok(sphereCircleM && Number(sphereCircleM[3]) >= 65, `Sphere circle radius must be >= 65px (got ${sphereCircleM && sphereCircleM[3]})`);
  assert.ok(sphereSvg.includes('r = 9'), 'Sphere SVG must display radius label r = 9');

  // 1c. Point-segment geometry_2d schema (geo-2687) must render segments and vertex labels
  const ptSegSvg = window._renderFig({
    type: 'geometry_2d',
    xmin: -0.5,
    xmax: 5.5,
    ymin: -0.5,
    ymax: 4.5,
    points: [
      { id: 'A', x: 2.5, y: 4, label: 'A' },
      { id: 'B', x: 0, y: 0, label: 'B' },
      { id: 'C', x: 5, y: 0, label: 'C' },
      { id: 'D', x: 1, y: 1.6, label: 'D' },
      { id: 'E', x: 4, y: 1.6, label: 'E' }
    ],
    segments: [
      { from: 'A', to: 'B' },
      { from: 'B', to: 'C', label: 'BC' },
      { from: 'C', to: 'A' },
      { from: 'D', to: 'E', label: '9' }
    ]
  });
  assert.ok((ptSegSvg.match(/<line\b/g) || []).length >= 4, 'geometry_2d points+segments must render all segments');
  assert.ok(ptSegSvg.includes('>A<') && ptSegSvg.includes('>BC<') && ptSegSvg.includes('>9<'), 'geometry_2d points+segments must render vertex and segment labels');

  // 2. All print/export surfaces enforce balanced !important pt caps (255-260pt) on diagram SVGs
  const modDir = path.join(__dirname, '..', 'src', 'scripts', 'modules');
  const printChecks = [
    ['21-print-cq.js', /\.pq-fig svg\.mfig-svg,.*max-width:260pt!important;max-height:190pt!important/],
    ['04-docx-export.js', /max-width:260pt!important;max-height:190pt!important/],
    ['20b-teacher-mode.js', /max-width:255pt!important;max-height:185pt!important/],
    ['02d-exam-print-and-lang.js', /\.fep-figure svg\.mfig-svg,.*max-width:260pt!important;max-height:190pt!important/],
    ['22b-assign-report.js', /\.fep-figure svg\.mfig-svg,.*max-width:260pt!important;max-height:190pt!important/]
  ];
  for (const [file, re] of printChecks) {
    const src = fs.readFileSync(path.join(modDir, file), 'utf8');
    assert.ok(re.test(src), `${file} must enforce balanced !important pt diagram bounds`);
  }

  const satExamPath = path.join(__dirname, '..', 'public', 'downloads', 'sat', 'full-exam-digital-sat-math-01-exam.html');
  const satExamHtml = fs.readFileSync(satExamPath, 'utf8');
  assert.ok(/max-width:\s*260pt\s*!important;\s*max-height:\s*190pt\s*!important/.test(satExamHtml), 'Pre-built downloadable full exams must enforce 260pt x 190pt figure bounds');

  // 3. Worksheet library & mock exam wire PDFs and exams through in-browser viewer
  const legalSrc = fs.readFileSync(path.join(modDir, '12-legal-modal.js'), 'utf8');
  assert.ok(legalSrc.includes('window._openDownloadInBrowser'), '12-legal-modal.js must define window._openDownloadInBrowser');
  assert.ok(legalSrc.includes("type: 'application/pdf'") && legalSrc.includes('id="cs-pdf-frame"'), '12-legal-modal.js must render PDFs inline in browser via application/pdf Blob viewer');
  assert.ok(legalSrc.includes('wsOpenClick') && legalSrc.includes('akOpenClick'), 'Worksheet and Answer Key links must both invoke _openDownloadInBrowser');
});

it('SVG coordinate & function figures enforce geometrically square lattice cells', () => {
  function extractLatticeSpacing(svgHtml) {
    const majorMatch = svgHtml.match(/<g class="mfig-lattice-major"[^>]*>([\s\S]*?)<\/g>/);
    const minorMatch = svgHtml.match(/<g class="mfig-lattice-minor"[^>]*>([\s\S]*?)<\/g>/);
    const block = (minorMatch && minorMatch[1]) || (majorMatch && majorMatch[1]) || '';
    assert.ok(block.length > 0, 'Expected .mfig-lattice-major or .mfig-lattice-minor group in SVG');
    const xs = [];
    const ys = [];
    const lineRe = /<line\b([^>]*?)\/?>(?:<\/line>)?/g;
    let m;
    while ((m = lineRe.exec(block)) !== null) {
      const attrs = m[1];
      const getNum = (name) => {
        const am = new RegExp(`\\b${name}="([^"]+)"`).exec(attrs);
        return am ? Number(am[1]) : NaN;
      };
      const x1 = getNum('x1');
      const y1 = getNum('y1');
      const x2 = getNum('x2');
      const y2 = getNum('y2');
      if (Math.abs(x1 - x2) < 1e-6 && Math.abs(y2 - y1) > 20) xs.push(x1);
      else if (Math.abs(y1 - y2) < 1e-6 && Math.abs(x2 - x1) > 20) ys.push(y1);
    }
    const uniq = (arr) => arr.sort((a, b) => a - b).filter((v, i, a) => i === 0 || Math.abs(v - a[i - 1]) > 0.25);
    const ux = uniq(xs);
    const uy = uniq(ys);
    assert.ok(ux.length >= 2 && uy.length >= 2, `Need >= 2 vertical and horizontal lattice lines (got ${ux.length}x${uy.length})`);
    const minStep = (arr) => {
      let best = Infinity;
      for (let i = 1; i < arr.length; i++) {
        const d = arr[i] - arr[i - 1];
        if (d > 0.5 && d < best) best = d;
      }
      return best;
    };
    const dx = minStep(ux);
    const dy = minStep(uy);
    assert.ok(Math.abs(dx - dy) < 0.25, `Expected square SVG lattice cells (dx=${dx.toFixed(3)}, dy=${dy.toFixed(3)})`);
  }

  assert.strictEqual(typeof window._computeSvgSquareLattice, 'function', 'window._computeSvgSquareLattice must be exported');

  const specs = [
    { type: 'fn', fns: [{ expr: 'x^2 - 2' }], xrange: [-4, 4], yrange: [-5, 5] },
    { type: 'fn', fns: [{ expr: '15*x + 10' }], xrange: [0, 8], yrange: [0, 130] },
    { type: 'sinusoid', amp: 3, period: 4, midline: 1 },
    { type: 'normal_curve', mean: 0, sd: 1, z1: -1, z2: 1 },
    { type: 'slope_field', fn: 'x - y', xrange: [-3, 3], yrange: [-3, 3] },
    { type: 'conic_section', conic: 'ellipse', a: 5, b: 3 },
    { type: 'transformation_grid', xrange: [-4, 4], yrange: [-4, 4], original: [[1, 1], [3, 1], [2, 3]], transformed: [[-1, 1], [-1, 3], [-3, 2]] },
    { type: 'argand', points: [{ re: 3, im: 4, label: 'z' }] },
    { type: 'cumulative_frequency', points: [[10, 5], [20, 18], [30, 35], [40, 52], [50, 60]], xrange: [0, 50], yrange: [0, 60] },
    { type: 'scatter', points: [[1, 12], [2, 24], [3, 35], [4, 48], [5, 62]], trendline: true }
  ];

  for (const spec of specs) {
    const html = window._renderFig(spec);
    assert.ok(html.includes('<svg'), `Expected <svg> for ${spec.type}`);
    extractLatticeSpacing(html);
  }
});

console.log(`\n── Figure Tests Summary: ${passed} passed, ${failed} failed ──`);
if (failed > 0) {
  process.exit(1);
} else {
  console.log('✅ All figure unit tests passed successfully!\n');
}
