/**
 * The ThisUX eye, drawn in ASCII characters. Copied from the thisux.com footer
 * (thisuxhq/thisux26, apps/site/src/lib/components/misc/ascii-eye.ts).
 *
 * One WebGL quad does all the work: the fragment shader splits the canvas into character
 * cells, works out how dense the logo is in each cell and picks a glyph from a small
 * atlas. JavaScript only eases a few numbers per frame (gaze, blink, hover), so it stays
 * smooth at any refresh rate. Nothing is created until the canvas scrolls into view, and
 * the loop stops when it leaves.
 */

// Outer outline of /vision/logo-eye-mask.svg (280 x 150). The iris is drawn in the shader so it can move.
const OUTLINE =
	'M140 150C197.607 150 247.593 113.379 272.48 91.3165C282.507 82.4272 282.507 67.5728 272.48 58.6835C247.593 36.621 197.607 0 140 0C82.3929 0 32.4073 36.621 7.52034 58.6836C-2.50679 67.5728 -2.50677 82.4272 7.52035 91.3165C32.4073 113.379 82.3929 150 140 150Z';
// The mask texture covers a little more than the logo, so its edge can be soft.
const MASK = { width: 320, height: 190, scale: 2 };

// Lightest to densest.
const GLYPHS = ' .:-~=+*xuo%#@';
const CELL = { width: 6, height: 10 }; // CSS px
const GAZE = { x: 34, y: 8 }; // How far the iris travels, in logo units

const VERTEX = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAGMENT = `
precision highp float;
uniform vec2 uRes, uCell, uGaze, uPointer;
uniform float uScale, uTime, uOpen, uHover, uGlyphs;
uniform sampler2D uMask, uAtlas;

float hash(vec2 p) {
	p = fract(p * vec2(123.34, 456.21));
	p += dot(p, p + 45.32);
	return fract(p.x * p.y);
}
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3. - 2. * f);
	return mix(
		mix(hash(i), hash(i + vec2(1, 0)), f.x),
		mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
// The footer's own hues, deep enough to read as text on its pale gradient.
vec3 palette(float t) {
	t = abs(fract(t) * 2. - 1.) * 3.; // There and back, so blue never meets orange and turns grey
	vec3 orange = vec3(.96, .33, .09), pink = vec3(.89, .16, .55);
	vec3 violet = vec3(.50, .20, .93), blue = vec3(.02, .47, .92);
	vec3 c = mix(orange, pink, smoothstep(0., 1., t));
	c = mix(c, violet, smoothstep(1., 2., t));
	return mix(c, blue, smoothstep(2., 3., t));
}
float glyph(float index, vec2 local) {
	return texture2D(uAtlas, vec2((index + local.x) / uGlyphs, local.y)).a;
}

void main() {
	vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
	vec2 cell = floor(px / uCell);
	vec2 local = fract(px / uCell);
	// Cell centre in logo units, origin at the middle of the eye.
	vec2 p = ((cell + .5) * uCell - uRes * .5) / uScale;

	vec2 q = vec2(p.x, p.y / uOpen);
	float lid = texture2D(uMask, q / vec2(${MASK.width}., ${MASK.height}.) + .5).a;
	// Distance from the iris edge. It shrinks away as the lid shuts, leaving one closed line.
	float iris = distance(p, uGaze) - 52.3 * smoothstep(0., .4, uOpen);
	float shape = smoothstep(.3, .7, lid) * smoothstep(-1.5, 1.5, iris);
	if (shape < .02) { gl_FragColor = vec4(0.); return; }

	// Rings travel out from the iris through slow, drifting noise.
	float drift = noise(p * .028 + vec2(uTime * .16, -uTime * .1));
	float rings = sin(iris * .11 - uTime * 1.1 + drift * 6.);
	float rim = exp(-max(iris, 0.) / 9.);
	float density = .5 + .2 * rings + .3 * (drift - .5) + .35 * rim;

	// Hover: characters swell around the pointer and ripple away from it.
	float reach = distance(p, uPointer);
	float near = uHover * exp(-reach * reach / 2600.);
	float ripple = uHover * exp(-reach / 70.) * sin(reach * .17 - uTime * 4.5);
	density += .32 * near + .2 * ripple;

	density = clamp(density, .16, 1.) * shape;
	float level = density * (uGlyphs - 1.);
	float index = floor(level);
	// Fade from one character to the next instead of snapping.
	float ink = mix(
		glyph(index, local),
		glyph(min(index + 1., uGlyphs - 1.), local),
		smoothstep(.38, .62, level - index));

	// At rest one soft band of colour crosses the ink. On hover it spreads from the pointer.
	vec3 hue = palette(p.x * .0026 + p.y * .0016 - uTime * .035 + drift * .16);
	float band = smoothstep(.45, 1., sin(p.x * .013 + p.y * .008 - uTime * .55 + drift * 1.6));
	float spread = uHover * smoothstep(1., 0., (reach - uHover * 210.) / 90.);
	float colour = clamp(band * .9 + spread, 0., 1.);
	float alpha = ink * mix(.55, 1., density);
	gl_FragColor = vec4(mix(vec3(.03, .04, .08), hue, colour) * alpha, alpha);
}`;

interface Scene {
	draw(state: State): void;
	resize(): void;
	dispose(): void;
}

interface State {
	time: number;
	open: number;
	hover: number;
	gaze: { x: number; y: number };
	pointer: { x: number; y: number };
}

function canvas2d(width: number, height: number) {
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	return { canvas, ctx: canvas.getContext('2d')! };
}

function drawMask() {
	const { width, height, scale } = MASK;
	const { canvas, ctx } = canvas2d(width * scale, height * scale);
	ctx.scale(scale, scale);
	ctx.translate((width - 280) / 2, (height - 150) / 2);
	ctx.fill(new Path2D(OUTLINE));
	return canvas;
}

function drawAtlas(cellWidth: number, cellHeight: number) {
	const { canvas, ctx } = canvas2d(cellWidth * GLYPHS.length, cellHeight);
	ctx.font = `600 ${cellHeight * 0.98}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	[...GLYPHS].forEach((char, i) => ctx.fillText(char, (i + 0.5) * cellWidth, cellHeight * 0.52));
	return canvas;
}

/** Canvas width over the logo's: leaves room for the soft edge. */
const logoScale = (width: number) => width / 288;

function createScene(canvas: HTMLCanvasElement): Scene | null {
	const gl = canvas.getContext('webgl', { alpha: true, antialias: false });
	if (!gl) return null;

	const program = gl.createProgram()!;
	for (const [type, source] of [
		[gl.VERTEX_SHADER, VERTEX],
		[gl.FRAGMENT_SHADER, FRAGMENT]
	] as const) {
		const shader = gl.createShader(type)!;
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		gl.attachShader(program, shader);
		gl.deleteShader(shader);
	}
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		if (!gl.isContextLost()) console.warn('AsciiEye: shader unavailable, skipping.');
		return null;
	}
	gl.useProgram(program);

	const quad = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, quad);
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
	const position = gl.getAttribLocation(program, 'a');
	gl.enableVertexAttribArray(position);
	gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

	const uniform = (name: string) => gl.getUniformLocation(program, name);
	const u = {
		res: uniform('uRes'),
		cell: uniform('uCell'),
		gaze: uniform('uGaze'),
		pointer: uniform('uPointer'),
		scale: uniform('uScale'),
		time: uniform('uTime'),
		open: uniform('uOpen'),
		hover: uniform('uHover')
	};
	gl.uniform1i(uniform('uMask'), 0);
	gl.uniform1i(uniform('uAtlas'), 1);
	gl.uniform1f(uniform('uGlyphs'), GLYPHS.length);

	const textures = [gl.createTexture(), gl.createTexture()];
	function upload(unit: number, source: HTMLCanvasElement, filter: number) {
		gl!.activeTexture(gl!.TEXTURE0 + unit);
		gl!.bindTexture(gl!.TEXTURE_2D, textures[unit]);
		gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, source);
		gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, filter);
		gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, filter);
		gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
		gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
	}
	upload(0, drawMask(), gl.LINEAR);

	let atlasCell = '';
	function resize() {
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const width = Math.round(canvas.clientWidth * dpr);
		const height = Math.round(canvas.clientHeight * dpr);
		if (!width || !height) return;
		canvas.width = width;
		canvas.height = height;
		gl!.viewport(0, 0, width, height);

		// Whole device pixels, so every glyph lands on the pixel grid and stays crisp.
		const cellWidth = Math.round(CELL.width * dpr);
		const cellHeight = Math.round(CELL.height * dpr);
		if (atlasCell !== `${cellWidth}x${cellHeight}`) {
			atlasCell = `${cellWidth}x${cellHeight}`;
			upload(1, drawAtlas(cellWidth, cellHeight), gl!.NEAREST);
		}
		gl!.uniform2f(u.res, width, height);
		gl!.uniform2f(u.cell, cellWidth, cellHeight);
		gl!.uniform1f(u.scale, logoScale(width));
	}
	resize();

	return {
		resize,
		draw({ time, open, hover, gaze, pointer }) {
			gl.uniform1f(u.time, time);
			gl.uniform1f(u.open, Math.max(open, 0.03));
			gl.uniform1f(u.hover, hover);
			gl.uniform2f(u.gaze, gaze.x, gaze.y);
			gl.uniform2f(u.pointer, pointer.x, pointer.y);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		},
		dispose() {
			textures.forEach((texture) => gl.deleteTexture(texture));
			gl.deleteBuffer(quad);
			gl.deleteProgram(program);
		}
	};
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
/** Share of the remaining distance to cover in `dt` seconds; the same feel at 60 and 120 Hz. */
export const ease = (speed: number, dt: number) => 1 - Math.exp(-speed * dt);

const BLINK_CLOSE = 0.11; // s
const BLINK_OPEN = 0.3; // s

/** Lid position during a blink: 1 is open, 0 is shut. */
export function blinkAt(elapsed: number) {
	if (elapsed < BLINK_CLOSE) return 1 - (elapsed / BLINK_CLOSE) ** 2;
	const t = clamp((elapsed - BLINK_CLOSE) / BLINK_OPEN, 0, 1);
	return 1 - (1 - t) ** 3;
}

/** Run the eye on `canvas`. Returns a function that stops it and frees everything. */
export function asciiEye(canvas: HTMLCanvasElement): () => void {
	const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
	const state: State = {
		time: 0,
		open: 0,
		hover: 0,
		gaze: { x: 0, y: 0 },
		pointer: { x: 0, y: 0 }
	};
	const mouse = { x: 0, y: 0, seen: false };
	let scene: Scene | null = null;
	let frame = 0;
	let last = 0;
	let lid = 0; // Opens once, the first time the eye is seen
	let blinkStart = Infinity;
	let nextBlink = 4;

	function tick(now: number) {
		frame = requestAnimationFrame(tick);
		// After a pause, carry on from where it stopped instead of jumping.
		const dt = Math.min((now - last) / 1000, 0.05);
		last = now;

		const rect = canvas.getBoundingClientRect();
		const scale = logoScale(rect.width);
		const x = (mouse.x - rect.left - rect.width / 2) / scale;
		const y = (mouse.y - rect.top - rect.height / 2) / scale;
		const over = mouse.seen && (x / 150) ** 2 + (y / 85) ** 2 < 1;

		state.hover += ((over ? 1 : 0) - state.hover) * ease(over ? 5 : 2.6, dt);
		if (over) {
			// A fresh hover starts under the pointer; after that the glow trails behind it.
			const follow = state.hover < 0.08 ? 1 : ease(9, dt);
			state.pointer.x += (x - state.pointer.x) * follow;
			state.pointer.y += (y - state.pointer.y) * follow;
		}

		if (reducedMotion.matches) {
			// Colour still answers the pointer, but nothing moves.
			state.open = 1;
			state.gaze.x = state.gaze.y = 0;
		} else {
			state.time += dt;
			lid += (1 - lid) * ease(3.2, dt);
			if (state.time > nextBlink) {
				blinkStart = state.time;
				nextBlink = state.time + 3.5 + Math.random() * 4;
			}
			const blink = state.time >= blinkStart ? blinkAt(state.time - blinkStart) : 1;
			state.open = lid * blink;

			// Look at the pointer; without one, glance around slowly.
			const reach = Math.hypot(x / 260, y / 160);
			const pull = mouse.seen ? 1 / Math.max(1, reach) : 0;
			const targetX = mouse.seen ? (x / 260) * pull : Math.sin(state.time * 0.5) * 0.5;
			const targetY = mouse.seen ? (y / 160) * pull : Math.sin(state.time * 0.37) * 0.4;
			state.gaze.x += (targetX * GAZE.x - state.gaze.x) * ease(6, dt);
			state.gaze.y += (targetY * GAZE.y - state.gaze.y) * ease(6, dt);
		}
		scene?.draw(state);
	}

	function start() {
		if (frame) return;
		scene ??= createScene(canvas);
		if (!scene) return;
		last = performance.now();
		frame = requestAnimationFrame(tick);
	}
	function stop() {
		cancelAnimationFrame(frame);
		frame = 0;
	}

	const move = (event: PointerEvent) => {
		if (event.pointerType === 'touch') return;
		mouse.x = event.clientX;
		mouse.y = event.clientY;
		mouse.seen = true;
	};
	const leave = () => (mouse.seen = false);
	const press = () => {
		blinkStart = state.time;
	};
	let visible = false;
	const lost = (event: Event) => {
		event.preventDefault();
		stop();
		scene = null;
	};
	const restored = () => visible && start();

	window.addEventListener('pointermove', move, { passive: true });
	document.documentElement.addEventListener('pointerleave', leave);
	canvas.addEventListener('pointerdown', press);
	canvas.addEventListener('webglcontextlost', lost);
	canvas.addEventListener('webglcontextrestored', restored);

	const inView = new IntersectionObserver(([entry]) => {
		visible = entry.isIntersecting;
		if (visible) start();
		else stop();
	});
	inView.observe(canvas);
	const resized = new ResizeObserver(() => {
		scene?.resize();
		// Resizing clears the canvas: redraw now so it never flashes empty.
		if (frame) scene?.draw(state);
	});
	resized.observe(canvas);

	return () => {
		stop();
		inView.disconnect();
		resized.disconnect();
		window.removeEventListener('pointermove', move);
		document.documentElement.removeEventListener('pointerleave', leave);
		canvas.removeEventListener('pointerdown', press);
		canvas.removeEventListener('webglcontextlost', lost);
		canvas.removeEventListener('webglcontextrestored', restored);
		scene?.dispose();
	};
}
