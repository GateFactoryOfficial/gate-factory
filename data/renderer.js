/* ==================================================
   GATE FACTORY — RENDERER V3.0
   Universal Pattern & Recursive Design Engine
================================================== */


/* ==================================================
   1. UTILITIES
================================================== */

function escapeText(s) {
    return String(s).replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
}

function gfNumber(value, fallback, min, max) {
    return Number.isFinite(value)
        ? Math.max(min, Math.min(max, value))
        : fallback;
}

function gfRect(x, y, w, h) {
    if (w <= 0 || h <= 0) return '';

    return `<rect x="${x}" y="${y}"
        width="${w}" height="${h}"/>`;
}

let gfRenderId = 0;


/* ==================================================
   2. UNIVERSAL PATTERN ENGINE
================================================== */

function gfPattern(pattern, params, w, h, k, context) {

    const p = params || {};

    const slat =
        gfNumber(p.slat, 50, 10, 200) * k;

    const gap =
        gfNumber(p.spacing, 40, 0, 300) * k;

    let output = '';


    /* ---------- Straight Slats ---------- */

    function slats(vertical, size, spacing) {

        const span = vertical ? w : h;

        const count = Math.max(
            0,
            Math.floor(
                (span + spacing) / (size + spacing)
            )
        );

        if (!count) return '';

        const used =
            count * size + (count - 1) * spacing;

        const offset = (span - used) / 2;

        let result = '';

        for (let i = 0; i < count; i++) {

            const pos =
                offset + i * (size + spacing);

            result += vertical
                ? gfRect(pos, 0, size, h)
                : gfRect(0, pos, w, size);
        }

        return result;
    }


    /* ---------- Pattern Selection ---------- */

    switch (pattern) {


        /* Vertical */

        case 'vertical':

            output = slats(true, slat, gap);

            break;


        /* Horizontal */

        case 'horizontal':

            output = slats(false, slat, gap);

            break;


        /* Solid */

        case 'solid':

            output = gfRect(0, 0, w, h);

            break;


        /* Grid */

        case 'grid': {

            const sx =
                gfNumber(p.slatX, 40, 10, 200) * k;

            const sy =
                gfNumber(p.slatY, 40, 10, 200) * k;

            const gx =
                gfNumber(p.spacingX, 80, 0, 300) * k;

            const gy =
                gfNumber(p.spacingY, 80, 0, 300) * k;

            output =
                slats(true, sx, gx) +
                slats(false, sy, gy);

            break;
        }


        /* Diagonal */

        case 'diagonal': {

            const angle =
                gfNumber(p.angle, 45, -90, 90);

            const pitch = slat + gap;

            const id =
                `${context.id}-pattern-${context.pattern++}`;

            output = `
                <defs>
                    <pattern
                        id="${id}"
                        width="${pitch}"
                        height="${pitch}"
                        patternUnits="userSpaceOnUse"
                        patternTransform="rotate(${angle})"
                    >
                        <rect
                            width="${slat}"
                            height="${pitch}"
                            fill="${context.color}"
                        />
                    </pattern>
                </defs>

                <rect
                    width="${w}"
                    height="${h}"
                    fill="url(#${id})"
                />
            `;

            break;
        }


        /* Circle */

        case 'circle': {

            const diameter =
                gfNumber(
                    p.diameter, 100, 20, 500
                ) * k;

            const thickness = Math.min(
                gfNumber(
                    p.thickness, 10, 2, 50
                ) * k,
                diameter / 2
            );

            const gx =
                gfNumber(p.spacingX, 30, 0, 300) * k;

            const gy =
                gfNumber(p.spacingY, 30, 0, 300) * k;

            const px = diameter + gx;
            const py = diameter + gy;

            const nx =
                Math.floor((w + gx) / px);

            const ny =
                Math.floor((h + gy) / py);

            if (!nx || !ny) break;

            const usedW =
                nx * diameter + (nx - 1) * gx;

            const usedH =
                ny * diameter + (ny - 1) * gy;

            const ox = (w - usedW) / 2;
            const oy = (h - usedH) / 2;

            const id =
                `${context.id}-pattern-${context.pattern++}`;

            output = `
                <defs>
                    <pattern
                        id="${id}"
                        width="${px}"
                        height="${py}"
                        x="${ox}"
                        y="${oy}"
                        patternUnits="userSpaceOnUse"
                    >
                        <circle
                            cx="${diameter / 2}"
                            cy="${diameter / 2}"
                            r="${(diameter - thickness) / 2}"
                            fill="none"
                            stroke="${context.color}"
                            stroke-width="${thickness}"
                        />
                    </pattern>
                </defs>

                <rect
                    x="${ox}"
                    y="${oy}"
                    width="${usedW}"
                    height="${usedH}"
                    fill="url(#${id})"
                />
            `;

            break;
        }


        default:

            throw Error(
                'Pattern ไม่รองรับ: ' + pattern
            );
    }

    return output;
}


/* ==================================================
   3. RECURSIVE LAYOUT ENGINE
================================================== */

function gfRenderNode(
    node,
    x,
    y,
    w,
    h,
    k,
    context,
    depth = 0
) {

    if (!node || typeof node !== 'object') {
        throw Error('Layout Node ไม่ถูกต้อง');
    }

    if (depth > 8) {
        throw Error(
            'Recursive Layout ลึกเกิน 8 ระดับ'
        );
    }

    context.nodes++;

    if (context.nodes > 127) {
        throw Error('จำนวน Layout Node มากเกินไป');
    }

    if (w <= 0 || h <= 0) return '';


    /* ---------- Zone Node ---------- */

    if (node.type === 'zone') {

        context.zones++;

        if (context.zones > 64) {
            throw Error('จำนวน Zone เกิน 64');
        }

        return `
            <svg
                x="${x}"
                y="${y}"
                width="${w}"
                height="${h}"
                viewBox="0 0 ${w} ${h}"
                overflow="hidden"
            >
                ${gfPattern(
                    node.pattern,
                    node.params,
                    w,
                    h,
                    k,
                    context
                )}
            </svg>
        `;
    }


    /* ---------- Split Node ---------- */

    if (node.type !== 'split') {
        throw Error('Layout Type ไม่ถูกต้อง');
    }

    if (
        !Array.isArray(node.children) ||
        node.children.length !== 2
    ) {
        throw Error(
            'Split ต้องมี Child Node สองตัว'
        );
    }

    const ratio =
        gfNumber(node.ratio, 0.5, 0.05, 0.95);

    const divider =
        gfNumber(node.divider, 40, 0, 150) * k;

    const [a, b] = node.children;


    /* ---------- Horizontal Split ---------- */
    /* Top / Bottom */

    if (node.direction === 'horizontal') {

        const d = Math.min(divider, h * 0.5);

        const available = h - d;

        const h1 = available * ratio;
        const h2 = available - h1;

        return (

            gfRenderNode(
                a,
                x,
                y,
                w,
                h1,
                k,
                context,
                depth + 1
            )

            +

            gfRect(
                x,
                y + h1,
                w,
                d
            )

            +

            gfRenderNode(
                b,
                x,
                y + h1 + d,
                w,
                h2,
                k,
                context,
                depth + 1
            )
        );
    }


    /* ---------- Vertical Split ---------- */
    /* Left / Right */

    if (node.direction === 'vertical') {

        const d = Math.min(divider, w * 0.5);

        const available = w - d;

        const w1 = available * ratio;
        const w2 = available - w1;

        return (

            gfRenderNode(
                a,
                x,
                y,
                w1,
                h,
                k,
                context,
                depth + 1
            )

            +

            gfRect(
                x + w1,
                y,
                d,
                h
            )

            +

            gfRenderNode(
                b,
                x + w1 + d,
                y,
                w2,
                h,
                k,
                context,
                depth + 1
            )
        );
    }

    throw Error('Split Direction ไม่ถูกต้อง');
}


/* ==================================================
   4. RECURSIVE GATE FRAME
================================================== */

function gfRenderRecursive(
    geometry,
    W,
    H,
    k,
    color,
    id
) {

    const f = Math.min(

        gfNumber(
            geometry.frame, 60, 30, 150
        ) * k,

        W / 3,
        H / 3
    );

    const iw = W - 2 * f;
    const ih = H - 2 * f;

    const context = {
        id,
        color,
        nodes: 0,
        zones: 0,
        pattern: 0
    };

    let output = '';

    output += gfRenderNode(
        geometry.layout,
        f,
        f,
        iw,
        ih,
        k,
        context
    );


    /* Outer Frame */

    output += gfRect(0, 0, W, f);

    output += gfRect(0, H - f, W, f);

    output += gfRect(0, f, f, H - 2 * f);

    output += gfRect(W - f, f, f, H - 2 * f);

    return output;
}


/* ==================================================
   5. MAIN GATE RENDERER
   Compatible with V2.0
================================================== */

function gate(
    model,
    c,
    w = 4,
    h = 1.8,
    setting = true,
    opening = 'Sliding'
) {

    if (
        !Number.isFinite(w) ||
        !Number.isFinite(h) ||
        w <= 0 ||
        h <= 0
    ) {
        throw Error('Gate dimensions ไม่ถูกต้อง');
    }

    c = /^#[0-9a-f]{6}$/i.test(c)
        ? c
        : '#292d2d';

    const id = `gf-${++gfRenderId}`;

    const W = Math.min(470, 210 * w / h);
    const H = W * h / w;

    const x = 300 - W / 2;
    const y = 232 - H;

    const g = model.geometry;

    let bars = '';


    /* ==================================================
       LEGACY VERTICAL
    ================================================== */

    if (g.type === 'legacyVertical') {

        for (let j = 0; j < 23; j++) {

            bars += gfRect(
                j * W / 23,
                0,
                W / 23 * 0.72,
                H
            );
        }
    }


    /* ==================================================
       LEGACY HORIZONTAL
    ================================================== */

    if (g.type === 'legacyHorizontal') {

        for (let j = 0; j < 11; j++) {

            bars += gfRect(
                0,
                j * H / 11,
                W,
                H / 11 * 0.8
            );
        }
    }


    /* ==================================================
       LEGACY SOLID
    ================================================== */

    if (g.type === 'solid') {

        bars = gfRect(0, 0, W, H);
    }


    /* ==================================================
       LEGACY GRID
    ================================================== */

    if (g.type === 'legacyGrid') {

        for (let j = 0; j < 12; j++) {

            bars += gfRect(
                j * W / 12,
                0,
                5,
                H
            );
        }

        for (let j = 0; j < 6; j++) {

            bars += gfRect(
                0,
                j * H / 6,
                W,
                5
            );
        }
    }


    /* ==================================================
       LEGACY PARAMETRIC
    ================================================== */

    if (g.type === 'parametric') {

        const k = W / (w * 1000);

        const f = Math.min(
            g.frame * k,
            W / 3,
            H / 3
        );

        const iw = W - 2 * f;
        const ih = H - 2 * f;

        const panel = ih * g.panel / 100;

        const open = ih - panel;

        const sl = g.slat * k;
        const gap = g.spacing * k;

        const span =
            g.orientation === 'vertical'
                ? iw
                : open;

        const n = Math.min(
            1000,
            Math.max(
                0,
                Math.floor(
                    (span + gap) / (sl + gap)
                )
            )
        );

        const offset = (
            span -
            (n ? n * sl + (n - 1) * gap : 0)
        ) / 2;

        for (let j = 0; j < n; j++) {

            const pos =
                offset + j * (sl + gap);

            bars +=
                g.orientation === 'vertical'

                    ? gfRect(
                        f + pos,
                        f,
                        sl,
                        open
                    )

                    : gfRect(
                        f,
                        f + pos,
                        iw,
                        sl
                    );
        }

        bars += gfRect(
            f,
            f + open,
            iw,
            panel
        );

        for (let j = 1; j <= g.crossbars; j++) {

            if (open > 0) {

                bars += gfRect(
                    f,

                    f + Math.max(
                        0,
                        open * j /
                        (g.crossbars + 1) - f / 2
                    ),

                    iw,
                    Math.min(f, open)
                );
            }
        }

        bars += gfRect(0, 0, W, f);

        bars += gfRect(0, H - f, W, f);

        bars += gfRect(0, f, f, H - 2 * f);

        bars += gfRect(W - f, f, f, H - 2 * f);
    }


    /* ==================================================
       RECURSIVE DESIGN V3.0
    ================================================== */

    if (g.type === 'recursive') {

        const k = W / (w * 1000);

        bars = gfRenderRecursive(
            g,
            W,
            H,
            k,
            c,
            id
        );
    }


    /* ==================================================
       HOUSE BACKGROUND
    ================================================== */

    const background = setting ? `

        <defs>
            <linearGradient
                id="${id}-wall"
                x2="0"
                y2="1"
            >
                <stop stop-color="#e1e3dc"/>

                <stop
                    offset="1"
                    stop-color="#a8aea3"
                />
            </linearGradient>
        </defs>

        <rect
            width="600"
            height="340"
            fill="#c4d0c6"
        />

        <path
            d="M0 87 L172 15 L465 15 L600 77 V231 H0Z"
            fill="#b9beb4"
        />

        <path
            d="M172 15 H465 V125 H172Z"
            fill="#e9e8df"
        />

        <path
            d="M200 38 H437 V112 H200Z"
            fill="#5b6865"
        />

        <path
            d="M285 38 V112 M365 38 V112"
            stroke="#d8d9cf"
            stroke-width="7"
        />

        <rect
            y="232"
            width="600"
            height="108"
            fill="#b7bcb0"
        />

        <path
            d="M0 280H600 M0 316H600
               M130 232L78 340
               M470 232L522 340"
            stroke="#929b91"
            fill="none"
        />

        <path
            d="M0 123H${x - 13}V232H0
               M${x + W + 13} 123H600V232H${x + W + 13}Z"
            fill="url(#${id}-wall)"
        />

        <rect
            x="${x - 16}"
            y="${y - 12}"
            width="16"
            height="${H + 12}"
            fill="#979e93"
        />

        <rect
            x="${x + W}"
            y="${y - 12}"
            width="16"
            height="${H + 12}"
            fill="#979e93"
        />

    ` : '';


    /* ==================================================
       GATE OPENING & HANDLE
    ================================================== */

    const handle = opening === 'Swing' ? `

        <path
            d="M${W / 2} 0V${H}"
            stroke="${c}"
            stroke-width="8"
        />

        <circle
            cx="${W / 2 - 10}"
            cy="${H / 2}"
            r="4"
            fill="#b0b5b2"
        />

        <circle
            cx="${W / 2 + 10}"
            cy="${H / 2}"
            r="4"
            fill="#b0b5b2"
        />

    ` : `

        <rect
            x="${W - 16}"
            y="${H / 2}"
            width="6"
            height="18"
            fill="#b0b5b2"
        />

    `;


    /* ==================================================
       FINAL SVG OUTPUT
    ================================================== */

    const strokeWidth =
        ['parametric', 'recursive'].includes(g.type)
            ? 0
            : 8;

    return `

        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 600 340"
            role="img"
            aria-label="Illustration of ${escapeText(model.name)} gate"
        >

            ${background}

            <g
                transform="translate(${x} ${y})"
                fill="${c}"
            >

                ${bars}

                <rect
                    width="${W}"
                    height="${H}"
                    fill="none"
                    stroke="${c}"
                    stroke-width="${strokeWidth}"
                />

                ${handle}

            </g>

        </svg>

    `;
}