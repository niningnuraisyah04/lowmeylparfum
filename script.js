/**
 * Lowmeyl Parfum — Catalog & Ordering Script
 * Vanilla JavaScript, no external dependencies.
 *
 * Security notes:
 *  - No use of innerHTML for any data or user input. All text is set via
 *    textContent or created with createElement / createElementNS.
 *  - Search input is validated (length limited, dangerous characters stripped).
 *  - localStorage stores only non-sensitive data:
 *      Filters: last used filter values (validated against allowed lists).
 *      Cart: array of {id, qty} only. Names/prices are never stored; they are
 *      always recomputed from the PRODUCTS array.
 *  - Order form data (name, phone, address, city, note) is kept in memory only
 *    and cleared after the order is sent. It is never written to localStorage.
 *  - SVG illustrations are built with createElementNS and SVG attributes
 *    (fill, stroke) — never innerHTML, never inline style attributes.
 *  - The WhatsApp number is a public constant; anyone reading the source can
 *    see it. This is by design (it is a customer-service number).
 */
'use strict';

(function () {
    /* ======================================================================
       Constants — public contact information
       Change WHATSAPP_NUMBER to update the order destination.
       ====================================================================== */
    var WHATSAPP_NUMBER = '6281242760809';
    var INSTAGRAM_URL = 'https://instagram.com/lowmeyl';
    var WHATSAPP_URL_BASE = 'https://wa.me/' + WHATSAPP_NUMBER;

    /* Allowed values for the occasion filter (used for validation) */
    var ALLOWED_OCCASIONS = ['semua', 'santai', 'formal', 'serbaguna'];

    /* Maximum length for the WhatsApp/Instagram order message */
    var MAX_MESSAGE_LENGTH = 1500;

    /* ======================================================================
       Product data — SAMPLE DATA
       Replace names, prices, descriptions, notes, occasions, and colors with
       real data before publishing. Colors are pastel illustration colors only.
       ====================================================================== */
    var PRODUCTS = [
        {
            id: 1,
            name: 'Rosée Blanche',
            category: 'Floral',
            topNotes: ['pear', 'bergamot'],
            middleNotes: ['white rose', 'peony'],
            baseNotes: ['white musk', 'cedar'],
            size: '50 ml',
            price: 289000,
            color: '#F8D7E0',
            summary: 'Segar dan lembut seperti embun pagi di taman bunga.',
            description: 'Rosée Blanche menghadirkan kelembutan mawar putih yang berpadu dengan kesegaran bergamot. Aroma yang elegan untuk digunakan setiap hari.',
            occasion: 'serbaguna',
            occasionNote: 'Cocok untuk santai maupun formal'
        },
        {
            id: 2,
            name: 'Velvet Peony',
            category: 'Floral',
            topNotes: ['lychee', 'raspberry'],
            middleNotes: ['peony', 'jasmine'],
            baseNotes: ['musk', 'soft amber'],
            size: '50 ml',
            price: 275000,
            color: '#E8B4C8',
            summary: 'Manis dan beludru dengan sentuhan peony yang memikat.',
            description: 'Velvet Peony memadukan manisnya lychee dengan kelembutan peony. Aroma yang hangat dan feminin untuk acara spesial.',
            occasion: 'santai',
            occasionNote: 'Nyaman untuk harian, kuliah, dan jalan-jalan'
        },
        {
            id: 3,
            name: 'Soft Cashmere',
            category: 'Musk / Powdery',
            topNotes: ['aldehyde', 'mandarin'],
            middleNotes: ['iris', 'heliotrope'],
            baseNotes: ['cashmere wood', 'vanilla'],
            size: '50 ml',
            price: 299000,
            color: '#E8DCC4',
            summary: 'Lembut seperti kasmir, hangat dan menenangkan.',
            description: 'Soft Cashmere membawa aroma powdery yang lembut dengan iris dan heliotrope. Cocok untuk Anda yang menyukai wewangian menenangkan.',
            occasion: 'formal',
            occasionNote: 'Pas untuk kantor, acara resmi, dan makan malam'
        },
        {
            id: 4,
            name: 'Lune de Miel',
            category: 'Gourmand',
            topNotes: ['honey', 'mandarin orange'],
            middleNotes: ['almond', 'orange blossom'],
            baseNotes: ['vanilla', 'tonka bean'],
            size: '50 ml',
            price: 310000,
            color: '#F4E4A6',
            summary: 'Manis hangat seperti madu di malam purnama.',
            description: 'Lune de Miel memadukan manisnya madu dengan kelembutan vanilla. Aroma gourmand yang menggoda dan menghangatkan.',
            occasion: 'santai',
            occasionNote: 'Nyaman untuk harian, kuliah, dan jalan-jalan'
        },
        {
            id: 5,
            name: 'Pétale Rose',
            category: 'Fruity Floral',
            topNotes: ['red apple', 'strawberry'],
            middleNotes: ['damask rose', 'freesia'],
            baseNotes: ['sandalwood', 'musk'],
            size: '30 ml',
            price: 199000,
            color: '#FAD4D4',
            summary: 'Ceria dan bunga-bunga dengan sentuhan buah merah.',
            description: 'Pétale Rose adalah paduan kesegaran apel merah dan keanggunan mawar damask. Wewangian ceria untuk suasana bahagia.',
            occasion: 'santai',
            occasionNote: 'Nyaman untuk harian, kuliah, dan jalan-jalan'
        },
        {
            id: 6,
            name: 'Jasmine Éclat',
            category: 'Floral',
            topNotes: ['neroli', 'lemon'],
            middleNotes: ['jasmine sambac', 'tuberose'],
            baseNotes: ['sandalwood', 'vanilla'],
            size: '50 ml',
            price: 295000,
            color: '#F5E6C8',
            summary: 'Anggun dan bersinar dengan melati yang menawan.',
            description: 'Jasmine Éclat menampilkan keindahan melati sambac yang berpadu dengan kesegaran neroli. Aroma floral yang elegan dan tahan lama.',
            occasion: 'formal',
            occasionNote: 'Pas untuk kantor, acara resmi, dan makan malam'
        },
        {
            id: 7,
            name: 'Wisteria Dream',
            category: 'Fresh Floral',
            topNotes: ['green tea', 'pear'],
            middleNotes: ['wisteria', 'lily of the valley'],
            baseNotes: ['white cedar', 'musk'],
            size: '30 ml',
            price: 189000,
            color: '#D8BFD8',
            summary: 'Ringan dan menyegarkan seperti mimpi di taman wisteria.',
            description: 'Wisteria Dream menghadirkan kesegaran teh hijau dengan kelembutan wisteria. Aroma yang ringan dan menenangkan untuk cuaca hangat.',
            occasion: 'santai',
            occasionNote: 'Nyaman untuk harian, kuliah, dan jalan-jalan'
        },
        {
            id: 8,
            name: 'Amber Silk',
            category: 'Warm / Woody',
            topNotes: ['pink pepper', 'plum'],
            middleNotes: ['magnolia', 'osmanthus'],
            baseNotes: ['amber', 'sandalwood', 'soft patchouli'],
            size: '50 ml',
            price: 325000,
            color: '#E8C4A0',
            summary: 'Hangat dan mewah dengan sentuhan amber yang elegan.',
            description: 'Amber Silk adalah wewangian hangat dengan amber dan sandalwood. Aroma yang mewah dan berkarakter untuk wanita percaya diri.',
            occasion: 'formal',
            occasionNote: 'Pas untuk kantor, acara resmi, dan makan malam'
        }
    ];

    /* ======================================================================
       Utility: format price as Rupiah
       ====================================================================== */
    var rupiahFormatter = new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    });

    function formatPrice(amount) {
        return rupiahFormatter.format(amount);
    }

    /* ======================================================================
       Utility: lookup product by id
       ====================================================================== */
    function getProductById(id) {
        for (var i = 0; i < PRODUCTS.length; i++) {
            if (PRODUCTS[i].id === id) return PRODUCTS[i];
        }
        return null;
    }

    /* ======================================================================
       Utility: sanitize search input
       Strips characters that could be used for HTML/script injection and
       limits the length.
       ====================================================================== */
    var MAX_SEARCH_LENGTH = 50;
    var DANGEROUS_CHARS = /[<>"'`{}\\]/g;

    function sanitizeInput(value, maxLength) {
        if (typeof value !== 'string') {
            return '';
        }
        var cleaned = value.replace(DANGEROUS_CHARS, '');
        return cleaned.slice(0, maxLength);
    }

    /* ======================================================================
       Utility: sanitize form field values
       Strips control characters and angle brackets. Used for name, address,
       city, and note fields before building the order message.
       ====================================================================== */
    function sanitizeFormField(value, maxLength) {
        if (typeof value !== 'string') {
            return '';
        }
        // Remove control chars (0x00-0x1F, 0x7F) and angle brackets
        var cleaned = value.replace(/[\x00-\x1F\x7F<>]/g, '');
        return cleaned.slice(0, maxLength);
    }

    /* ======================================================================
       SVG bottle illustration generator
       Built entirely with createElementNS and SVG presentation attributes.
       No innerHTML, no inline style attributes. Each product uses its own
       pastel color for the bottle body.
       ====================================================================== */
    var SVG_NS = 'http://www.w3.org/2000/svg';

    function createBottleSvg(product) {
        var svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('viewBox', '0 0 120 160');
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', product.name);
        svg.setAttribute('class', 'bottle-svg');

        var title = document.createElementNS(SVG_NS, 'title');
        title.textContent = product.name;
        svg.appendChild(title);

        appendRect(svg, { x: 45, y: 8, width: 30, height: 20, rx: 4,
            fill: '#C9B8A8', stroke: '#9C8A7A', 'stroke-width': 1 });
        appendRect(svg, { x: 48, y: 11, width: 24, height: 4, rx: 2,
            fill: '#FFFFFF', opacity: 0.4 });
        appendRect(svg, { x: 50, y: 28, width: 20, height: 12,
            fill: '#E8DDD0', stroke: '#9C8A7A', 'stroke-width': 1 });
        appendRect(svg, { x: 22, y: 40, width: 76, height: 105, rx: 20,
            fill: product.color, stroke: '#9C8A7A', 'stroke-width': 1.5 });
        appendRect(svg, { x: 30, y: 48, width: 8, height: 90, rx: 4,
            fill: '#FFFFFF', opacity: 0.35 });
        appendRect(svg, { x: 35, y: 78, width: 50, height: 35, rx: 3,
            fill: '#FFFFFF', opacity: 0.88 });

        var labelText = document.createElementNS(SVG_NS, 'text');
        labelText.setAttribute('x', 60);
        labelText.setAttribute('y', 92);
        labelText.setAttribute('text-anchor', 'middle');
        labelText.setAttribute('fill', '#6B5B4E');
        labelText.setAttribute('font-family', 'Georgia, "Times New Roman", serif');
        labelText.setAttribute('font-size', 7);
        labelText.setAttribute('letter-spacing', 1);
        labelText.textContent = 'LOWMEYL';
        svg.appendChild(labelText);

        var labelSize = document.createElementNS(SVG_NS, 'text');
        labelSize.setAttribute('x', 60);
        labelSize.setAttribute('y', 105);
        labelSize.setAttribute('text-anchor', 'middle');
        labelSize.setAttribute('fill', '#8A7A6D');
        labelSize.setAttribute('font-family', 'Georgia, serif');
        labelSize.setAttribute('font-size', 5);
        labelSize.textContent = product.size;
        svg.appendChild(labelSize);

        return svg;
    }

    function appendRect(parent, attrs) {
        var rect = document.createElementNS(SVG_NS, 'rect');
        for (var key in attrs) {
            if (Object.prototype.hasOwnProperty.call(attrs, key)) {
                rect.setAttribute(key, attrs[key]);
            }
        }
        parent.appendChild(rect);
    }

    function appendCircle(parent, attrs) {
        var circle = document.createElementNS(SVG_NS, 'circle');
        for (var key in attrs) {
            if (Object.prototype.hasOwnProperty.call(attrs, key)) {
                circle.setAttribute(key, attrs[key]);
            }
        }
        parent.appendChild(circle);
    }

    function appendEllipse(parent, attrs) {
        var ellipse = document.createElementNS(SVG_NS, 'ellipse');
        for (var key in attrs) {
            if (Object.prototype.hasOwnProperty.call(attrs, key)) {
                ellipse.setAttribute(key, attrs[key]);
            }
        }
        parent.appendChild(ellipse);
    }

    function appendPath(parent, attrs) {
        var path = document.createElementNS(SVG_NS, 'path');
        for (var key in attrs) {
            if (Object.prototype.hasOwnProperty.call(attrs, key)) {
                path.setAttribute(key, attrs[key]);
            }
        }
        parent.appendChild(path);
    }

    /* ======================================================================
       Hero illustration — three overlapping perfume bottles
       Built with createElementNS only. Reuses pastel colors from existing
       products (Rosée Blanche, Wisteria Dream, Velvet Peony).
       Decorative extras are aria-hidden. Motion is CSS-only (transform/opacity)
       and respects prefers-reduced-motion.
       ====================================================================== */
    function createHeroIllustration() {
        var wrap = document.createElement('div');
        wrap.className = 'hero-art-wrap';

        var svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('viewBox', '0 0 400 360');
        svg.setAttribute('class', 'hero-art');
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-labelledby', 'hero-art-title');

        var title = document.createElementNS(SVG_NS, 'title');
        title.id = 'hero-art-title';
        title.textContent = 'Ilustrasi botol parfum Lowmeyl';
        svg.appendChild(title);

        // Soft background glow (decorative)
        var glow = document.createElementNS(SVG_NS, 'g');
        glow.setAttribute('aria-hidden', 'true');
        appendEllipse(glow, { cx: 200, cy: 210, rx: 150, ry: 110, fill: '#F8E8E8', opacity: '0.7' });
        appendEllipse(glow, { cx: 200, cy: 220, rx: 110, ry: 75, fill: '#FDF3F3', opacity: '0.9' });
        svg.appendChild(glow);

        // Ground shadow (decorative)
        var shadow = document.createElementNS(SVG_NS, 'g');
        shadow.setAttribute('aria-hidden', 'true');
        appendEllipse(shadow, { cx: 200, cy: 305, rx: 120, ry: 16, fill: '#D9CFC2', opacity: '0.45' });
        svg.appendChild(shadow);

        // Falling petals (decorative, CSS-animated)
        var petals = document.createElementNS(SVG_NS, 'g');
        petals.setAttribute('aria-hidden', 'true');
        var petalData = [
            { x: 60, y: 40, rx: 7, ry: 3.5, fill: '#F8D7E0', cls: 'hero-petal hero-petal-t1' },
            { x: 320, y: 30, rx: 6, ry: 3, fill: '#D8BFD8', cls: 'hero-petal hero-petal-t2' },
            { x: 95, y: 70, rx: 5.5, ry: 3, fill: '#E8B4C8', cls: 'hero-petal hero-petal-t3' },
            { x: 340, y: 60, rx: 6.5, ry: 3.2, fill: '#F3D6D6', cls: 'hero-petal hero-petal-t4' }
        ];
        petalData.forEach(function (p) {
            var petal = document.createElementNS(SVG_NS, 'ellipse');
            petal.setAttribute('cx', String(p.x));
            petal.setAttribute('cy', String(p.y));
            petal.setAttribute('rx', String(p.rx));
            petal.setAttribute('ry', String(p.ry));
            petal.setAttribute('fill', p.fill);
            petal.setAttribute('class', p.cls);
            petals.appendChild(petal);
        });
        svg.appendChild(petals);

        // Sparkles (decorative, CSS-animated)
        var sparkles = document.createElementNS(SVG_NS, 'g');
        sparkles.setAttribute('aria-hidden', 'true');
        var sparkleData = [
            { d: 'M70 70l2 5 5 2-5 2-2 5-2-5-5-2 5-2z', fill: '#E8C4C4', cls: 'hero-sparkle hero-sparkle-t1' },
            { d: 'M330 95l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z', fill: '#D8BFD8', cls: 'hero-sparkle hero-sparkle-t2' },
            { d: 'M320 270l2 5 5 2-5 2-2 5-2-5-5-2 5-2z', fill: '#E8B4C8', cls: 'hero-sparkle hero-sparkle-t3' }
        ];
        sparkleData.forEach(function (s) {
            var sp = document.createElementNS(SVG_NS, 'path');
            sp.setAttribute('d', s.d);
            sp.setAttribute('fill', s.fill);
            sp.setAttribute('class', s.cls);
            sparkles.appendChild(sp);
        });
        svg.appendChild(sparkles);

        wrap.appendChild(svg);

        // Bottles as real <button> elements (keyboard accessible).
        // Each wraps a small SVG (bottle + mist). Positioned via CSS classes.
        var bottles = [
            {
                posClass: 'hero-bottle-pos hero-bottle-pos-left hero-bottle-float hero-bottle-float-2',
                label: 'Semprot parfum Wisteria Dream',
                viewBox: '60 100 110 180',
                mistX: 115, mistY: 118,
                bottle: {
                    x: 70, y: 110, width: 90, height: 150, rx: 22,
                    capWidth: 34, capHeight: 22, neckWidth: 22, neckHeight: 14,
                    bodyColor: '#D8BFD8', labelWidth: 58, labelHeight: 38,
                    labelY: 175, name: 'WISTERIA', size: '30 ml',
                    nameSize: 5.5, sizeSize: 4.5, opacity: 0.96
                }
            },
            {
                posClass: 'hero-bottle-pos hero-bottle-pos-right hero-bottle-float hero-bottle-float-3',
                label: 'Semprot parfum Velvet Peony',
                viewBox: '230 105 110 175',
                mistX: 285, mistY: 123,
                bottle: {
                    x: 240, y: 115, width: 90, height: 145, rx: 22,
                    capWidth: 34, capHeight: 22, neckWidth: 22, neckHeight: 14,
                    bodyColor: '#E8B4C8', labelWidth: 58, labelHeight: 38,
                    labelY: 178, name: 'VELVET', size: '50 ml',
                    nameSize: 5.5, sizeSize: 4.5, opacity: 0.96
                }
            },
            {
                posClass: 'hero-bottle-pos hero-bottle-pos-center hero-bottle-float hero-bottle-float-1',
                label: 'Semprot parfum Rosée Blanche',
                viewBox: '130 60 140 230',
                mistX: 200, mistY: 78,
                bottle: {
                    x: 140, y: 70, width: 120, height: 200, rx: 28,
                    capWidth: 44, capHeight: 28, neckWidth: 30, neckHeight: 18,
                    bodyColor: '#F8D7E0', labelWidth: 78, labelHeight: 50,
                    labelY: 155, name: 'LOWMEYL', size: '50 ml',
                    nameSize: 7.5, sizeSize: 5.5, opacity: 1
                }
            }
        ];

        bottles.forEach(function (cfg) {
            wrap.appendChild(createHeroBottleButton(cfg));
        });

        return wrap;
    }

    /**
     * Draw a single stylized perfume bottle into a parent SVG group.
     * All positions are absolute within the 400x360 hero viewBox.
     */
    function drawHeroBottleShape(parent, opts) {
        var g = document.createElementNS(SVG_NS, 'g');
        g.setAttribute('opacity', String(opts.opacity));

        var cx = opts.x + opts.width / 2;
        var capX = cx - opts.capWidth / 2;
        var capY = opts.y;
        var neckX = cx - opts.neckWidth / 2;
        var neckY = capY + opts.capHeight;
        var bodyY = neckY + opts.neckHeight;

        appendRect(g, { x: capX, y: capY, width: opts.capWidth, height: opts.capHeight, rx: 5, fill: '#C9B8A8', stroke: '#9C8A7A', 'stroke-width': '1' });
        appendRect(g, { x: capX + 4, y: capY + 3, width: opts.capWidth - 8, height: 4, rx: 2, fill: '#FFFFFF', opacity: '0.45' });
        appendRect(g, { x: neckX, y: neckY, width: opts.neckWidth, height: opts.neckHeight, fill: '#E8DDD0', stroke: '#9C8A7A', 'stroke-width': '1' });
        appendRect(g, { x: opts.x, y: bodyY, width: opts.width, height: opts.height, rx: opts.rx, fill: opts.bodyColor, stroke: '#9C8A7A', 'stroke-width': '1.5' });
        appendRect(g, { x: opts.x + 10, y: bodyY + 10, width: Math.max(10, opts.width * 0.12), height: opts.height - 20, rx: 6, fill: '#FFFFFF', opacity: '0.35' });

        var labelX = cx - opts.labelWidth / 2;
        appendRect(g, { x: labelX, y: opts.labelY, width: opts.labelWidth, height: opts.labelHeight, rx: 4, fill: '#FFFFFF', opacity: '0.9' });

        var nameText = document.createElementNS(SVG_NS, 'text');
        nameText.setAttribute('x', cx);
        nameText.setAttribute('y', opts.labelY + (opts.labelHeight / 2) - 1);
        nameText.setAttribute('text-anchor', 'middle');
        nameText.setAttribute('fill', '#6B5B4E');
        nameText.setAttribute('font-family', 'Georgia, "Times New Roman", serif');
        nameText.setAttribute('font-size', String(opts.nameSize));
        nameText.setAttribute('letter-spacing', '1.2');
        nameText.textContent = opts.name;
        g.appendChild(nameText);

        var sizeText = document.createElementNS(SVG_NS, 'text');
        sizeText.setAttribute('x', cx);
        sizeText.setAttribute('y', opts.labelY + (opts.labelHeight / 2) + 10);
        sizeText.setAttribute('text-anchor', 'middle');
        sizeText.setAttribute('fill', '#8A7A6D');
        sizeText.setAttribute('font-family', 'Georgia, serif');
        sizeText.setAttribute('font-size', String(opts.sizeSize));
        sizeText.textContent = opts.size;
        g.appendChild(sizeText);

        parent.appendChild(g);
    }

    function createHeroMist(mistX, mistY) {
        var mist = document.createElementNS(SVG_NS, 'g');
        mist.setAttribute('class', 'hero-mist');
        mist.setAttribute('aria-hidden', 'true');
        var offsets = [
            { dx: -8, dy: 0, r: 3.5 },
            { dx: 0, dy: -4, r: 4.5 },
            { dx: 9, dy: 0, r: 3.2 },
            { dx: -3, dy: -10, r: 2.8 },
            { dx: 5, dy: -12, r: 2.5 }
        ];
        offsets.forEach(function (o, i) {
            var puff = document.createElementNS(SVG_NS, 'circle');
            puff.setAttribute('cx', String(mistX + o.dx));
            puff.setAttribute('cy', String(mistY + o.dy));
            puff.setAttribute('r', String(o.r));
            puff.setAttribute('fill', '#F3D6D6');
            puff.setAttribute('opacity', '0');
            puff.setAttribute('class', 'hero-mist-puff hero-mist-puff-' + (i + 1));
            mist.appendChild(puff);
        });
        return mist;
    }

    function triggerHeroSpray(buttonEl) {
        var puffs = buttonEl.querySelectorAll('.hero-mist-puff');
        if (!puffs.length) return;
        // Reduced motion: keep button functional, skip animation.
        if (prefersReducedMotion()) {
            return;
        }
        Array.prototype.forEach.call(puffs, function (puff) {
            puff.classList.remove('is-spraying');
            // force reflow to restart animation
            void puff.getBBox();
            puff.classList.add('is-spraying');
        });
    }

    function createHeroBottleButton(config) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'hero-bottle-btn ' + config.posClass;
        btn.setAttribute('aria-label', config.label);

        var svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('viewBox', config.viewBox);
        svg.setAttribute('class', 'hero-bottle-svg');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');

        svg.appendChild(createHeroMist(config.mistX, config.mistY));
        drawHeroBottleShape(svg, config.bottle);
        btn.appendChild(svg);

        btn.addEventListener('click', function () {
            triggerHeroSpray(btn);
        });

        btn.addEventListener('animationend', function (e) {
            if (e.target && e.target.classList && e.target.classList.contains('hero-mist-puff')) {
                e.target.classList.remove('is-spraying');
            }
        });

        return btn;
    }

    /* ======================================================================
       Occasion badge helper
       The badge always shows the label text, so it is distinguishable by more
       than color alone.
       ====================================================================== */
    var OCCASION_LABELS = {
        santai: 'Santai',
        formal: 'Formal',
        serbaguna: 'Serbaguna'
    };

    function createOccasionBadge(occasion) {
        var badge = document.createElement('span');
        badge.className = 'occasion-badge ' + occasion;
        badge.textContent = OCCASION_LABELS[occasion] || occasion;
        return badge;
    }

    /* ======================================================================
       Filter state and preferences (localStorage)
       ====================================================================== */
    var state = {
        search: '',
        category: '',
        scent: '',
        price: '',
        occasion: 'semua',
        sort: 'default'
    };

    var STORAGE_KEY = 'lowmeyl-filters';

    function savePreferences() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (err) {
            // localStorage unavailable — ignore
        }
    }

    function loadPreferences() {
        try {
            var raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return;
            var parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object') return;

            if (typeof parsed.search === 'string') {
                state.search = sanitizeInput(parsed.search, MAX_SEARCH_LENGTH);
            }
            if (typeof parsed.category === 'string') {
                state.category = parsed.category;
            }
            if (typeof parsed.scent === 'string') {
                state.scent = parsed.scent;
            }
            if (typeof parsed.price === 'string') {
                state.price = parsed.price;
            }
            // Validate occasion against the allowed list
            if (typeof parsed.occasion === 'string' &&
                ALLOWED_OCCASIONS.indexOf(parsed.occasion) !== -1) {
                state.occasion = parsed.occasion;
            }
            if (typeof parsed.sort === 'string') {
                state.sort = parsed.sort;
            }
        } catch (err) {
            // Corrupted or tampered data — ignore
        }
    }

    /* ======================================================================
       Build filter dropdown options from product data
       ====================================================================== */
    function buildCategoryOptions() {
        var categories = [];
        PRODUCTS.forEach(function (p) {
            if (categories.indexOf(p.category) === -1) {
                categories.push(p.category);
            }
        });
        categories.sort();
        return categories;
    }

    function buildScentOptions() {
        var scents = {};
        PRODUCTS.forEach(function (p) {
            p.topNotes.forEach(function (n) { scents[n] = true; });
            p.middleNotes.forEach(function (n) { scents[n] = true; });
            p.baseNotes.forEach(function (n) { scents[n] = true; });
        });
        return Object.keys(scents).sort();
    }

    function populateSelect(select, options) {
        options.forEach(function (value) {
            var option = document.createElement('option');
            option.value = value;
            option.textContent = value;
            select.appendChild(option);
        });
    }

    /* ======================================================================
       Filtering, sorting, and rendering
       ====================================================================== */
    function getAllNotes(product) {
        return product.topNotes
            .concat(product.middleNotes)
            .concat(product.baseNotes);
    }

    function getFilteredProducts() {
        var results = PRODUCTS.filter(function (p) {
            if (state.search) {
                var haystack = (p.name + ' ' + p.summary + ' ' + p.category).toLowerCase();
                if (haystack.indexOf(state.search) === -1) {
                    return false;
                }
            }
            if (state.category && p.category !== state.category) {
                return false;
            }
            if (state.scent) {
                var notes = getAllNotes(p);
                var match = notes.some(function (n) {
                    return n.toLowerCase() === state.scent.toLowerCase();
                });
                if (!match) {
                    return false;
                }
            }
            if (state.price) {
                var parts = state.price.split('-');
                var min = parseInt(parts[0], 10);
                var max = parseInt(parts[1], 10);
                if (isNaN(min) || isNaN(max)) {
                    return false;
                }
                if (p.price < min || p.price > max) {
                    return false;
                }
            }
            // Occasion filter — "semua" means all
            if (state.occasion && state.occasion !== 'semua' &&
                p.occasion !== state.occasion) {
                return false;
            }
            return true;
        });

        if (state.sort === 'price-asc') {
            results.sort(function (a, b) { return a.price - b.price; });
        } else if (state.sort === 'price-desc') {
            results.sort(function (a, b) { return b.price - a.price; });
        } else if (state.sort === 'name-asc') {
            results.sort(function (a, b) {
                return a.name.localeCompare(b.name, 'id');
            });
        }

        return results;
    }

    function createProductCard(product) {
        var card = document.createElement('article');
        card.className = 'product-card';
        card.setAttribute('role', 'listitem');

        var imageWrap = document.createElement('div');
        imageWrap.className = 'card-image';
        imageWrap.appendChild(createBottleSvg(product));
        card.appendChild(imageWrap);

        var info = document.createElement('div');
        info.className = 'card-info';

        // Badge row: category + occasion
        var badges = document.createElement('div');
        badges.className = 'card-badges';

        var category = document.createElement('span');
        category.className = 'card-category';
        category.textContent = product.category;
        badges.appendChild(category);

        badges.appendChild(createOccasionBadge(product.occasion));
        info.appendChild(badges);

        var name = document.createElement('h3');
        name.className = 'card-name';
        name.textContent = product.name;
        info.appendChild(name);

        var summary = document.createElement('p');
        summary.className = 'card-summary';
        summary.textContent = product.summary;
        info.appendChild(summary);

        var price = document.createElement('p');
        price.className = 'card-price';
        price.textContent = formatPrice(product.price);
        info.appendChild(price);

        card.appendChild(info);

        // Action buttons: detail + add to cart
        var actions = document.createElement('div');
        actions.className = 'card-actions';

        var detailBtn = document.createElement('button');
        detailBtn.type = 'button';
        detailBtn.className = 'detail-btn';
        detailBtn.textContent = 'Lihat Detail';
        detailBtn.setAttribute('aria-label', 'Lihat detail untuk ' + product.name);
        detailBtn.addEventListener('click', function () {
            openModal(product, detailBtn);
        });
        actions.appendChild(detailBtn);

        var addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'card-add-btn';
        addBtn.textContent = '+ Keranjang';
        addBtn.setAttribute('aria-label', 'Tambah ' + product.name + ' ke keranjang');
        addBtn.addEventListener('click', function () {
            addToCart(product.id);
        });
        actions.appendChild(addBtn);

        card.appendChild(actions);

        return card;
    }

    function render() {
        var grid = document.getElementById('product-grid');
        var noResults = document.getElementById('no-results');

        while (grid.firstChild) {
            grid.removeChild(grid.firstChild);
        }

        var products = getFilteredProducts();

        if (products.length === 0) {
            grid.setAttribute('hidden', '');
            noResults.hidden = false;
        } else {
            grid.removeAttribute('hidden');
            noResults.hidden = true;
            products.forEach(function (p) {
                grid.appendChild(createProductCard(p));
            });

            var cards = grid.querySelectorAll('.product-card');

            // First render: scroll-reveal once (staggered). Later renders (filter/sort):
            // quick fade only so cards never stay invisible.
            if (!initialProductRenderDone) {
                initialProductRenderDone = true;
                if (!prefersReducedMotion() && 'IntersectionObserver' in window) {
                    Array.prototype.forEach.call(cards, function (card) {
                        card.classList.add('reveal-pending');
                    });
                    // Observe after layout so row positions are measurable.
                    raf(function () {
                        observeProductCards(cards);
                    });
                }
            } else {
                if (!prefersReducedMotion()) {
                    Array.prototype.forEach.call(cards, function (card) {
                        card.classList.add('is-entering');
                    });
                    raf(function () {
                        Array.prototype.forEach.call(cards, function (card) {
                            card.classList.add('is-visible');
                            card.classList.remove('is-entering');
                        });
                    });
                }
            }
        }
    }

    /* ======================================================================
       Cart state and localStorage
       Only product IDs and quantities are stored. Names and prices are always
       recomputed from the PRODUCTS array.
       ====================================================================== */
    var cart = []; /* array of { id: number, qty: number } */
    var CART_KEY = 'lowmeyl-cart';
    var MAX_QTY = 10;

    function saveCart() {
        try {
            localStorage.setItem(CART_KEY, JSON.stringify(cart));
        } catch (err) {
            // localStorage unavailable — cart stays in memory only
        }
    }

    /**
     * Load cart from localStorage with strict validation.
     * - Must be an array
     * - Each item must be an object with numeric id and integer qty
     * - id must exist in the PRODUCTS array
     * - qty must be an integer from 1 to MAX_QTY
     * Anything invalid is discarded.
     */
    function loadCart() {
        try {
            var raw = localStorage.getItem(CART_KEY);
            if (!raw) return;
            var parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) {
                // Not an array — clear the corrupted value
                saveCart();
                return;
            }

            cart = [];
            parsed.forEach(function (item) {
                if (!item || typeof item !== 'object') return;
                var id = Number(item.id);
                if (isNaN(id) || !getProductById(id)) return;
                var qty = parseInt(item.qty, 10);
                if (isNaN(qty) || qty < 1 || qty > MAX_QTY) return;
                // Avoid duplicates — keep first occurrence
                var exists = cart.some(function (c) { return c.id === id; });
                if (!exists) {
                    cart.push({ id: id, qty: qty });
                }
            });

            // Persist the cleaned cart so tampered data does not linger
            saveCart();
        } catch (err) {
            cart = [];
            saveCart();
        }
    }

    function findCartItem(productId) {
        for (var i = 0; i < cart.length; i++) {
            if (cart[i].id === productId) return cart[i];
        }
        return null;
    }

    function addToCart(productId) {
        var existing = findCartItem(productId);
        if (existing) {
            if (existing.qty < MAX_QTY) {
                existing.qty++;
            }
        } else {
            cart.push({ id: productId, qty: 1 });
        }
        saveCart();
        renderCart();
        updateCartBadge();
        popCartBadge();
        wiggleCartIcon();
    }

    function removeFromCart(productId) {
        cart = cart.filter(function (item) {
            return item.id !== productId;
        });
        saveCart();
        renderCart();
        updateCartBadge();
    }

    function changeQty(productId, delta) {
        var item = findCartItem(productId);
        if (!item) return;
        item.qty += delta;
        if (item.qty < 1) {
            removeFromCart(productId);
            return;
        }
        if (item.qty > MAX_QTY) {
            item.qty = MAX_QTY;
        }
        saveCart();
        renderCart();
        updateCartBadge();
    }

    function clearCart() {
        cart = [];
        saveCart();
        renderCart();
        updateCartBadge();
    }

    function getCartTotal() {
        var total = 0;
        cart.forEach(function (item) {
            var p = getProductById(item.id);
            if (p) {
                total += p.price * item.qty;
            }
        });
        return total;
    }

    function getCartCount() {
        var count = 0;
        cart.forEach(function (item) {
            count += item.qty;
        });
        return count;
    }

    /* ======================================================================
       Motion helpers
       ====================================================================== */
    function prefersReducedMotion() {
        return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function raf(fn) {
        if (typeof window.requestAnimationFrame === 'function') {
            window.requestAnimationFrame(fn);
        } else {
            fn();
        }
    }

    /* ======================================================================
       Cart rendering
       ====================================================================== */
    function renderCart() {
        var cartItemsEl = document.getElementById('cart-items');
        var cartEmpty = document.getElementById('cart-empty');
        var cartContent = document.getElementById('cart-content');
        var cartTotalEl = document.getElementById('cart-total');

        // Clear items
        while (cartItemsEl.firstChild) {
            cartItemsEl.removeChild(cartItemsEl.firstChild);
        }

        if (cart.length === 0) {
            cartEmpty.hidden = false;
            cartContent.hidden = true;
            return;
        }

        cartEmpty.hidden = true;
        cartContent.hidden = false;

        cart.forEach(function (item) {
            var product = getProductById(item.id);
            if (!product) return;
            cartItemsEl.appendChild(createCartItem(item, product));
        });

        cartTotalEl.textContent = formatPrice(getCartTotal());
        updateOrderSummary();
    }

    function createCartItem(cartItem, product) {
        var item = document.createElement('div');
        item.className = 'cart-item';

        var header = document.createElement('div');
        header.className = 'cart-item-header';

        var nameWrap = document.createElement('div');
        var name = document.createElement('p');
        name.className = 'cart-item-name';
        name.textContent = product.name;
        nameWrap.appendChild(name);

        var price = document.createElement('p');
        price.className = 'cart-item-price';
        price.textContent = formatPrice(product.price) + ' / botol';
        nameWrap.appendChild(price);
        header.appendChild(nameWrap);

        var removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'cart-item-remove';
        removeBtn.textContent = 'Hapus';
        removeBtn.setAttribute('aria-label', 'Hapus ' + product.name + ' dari keranjang');
        removeBtn.addEventListener('click', function () {
            removeFromCart(product.id);
        });
        header.appendChild(removeBtn);
        item.appendChild(header);

        var controls = document.createElement('div');
        controls.className = 'cart-item-controls';

        var minusBtn = document.createElement('button');
        minusBtn.type = 'button';
        minusBtn.className = 'qty-btn';
        minusBtn.textContent = '\u2212'; /* minus sign */
        minusBtn.setAttribute('aria-label', 'Kurangi jumlah ' + product.name);
        minusBtn.addEventListener('click', function () {
            changeQty(product.id, -1);
        });
        controls.appendChild(minusBtn);

        var qtyDisplay = document.createElement('span');
        qtyDisplay.className = 'qty-display';
        qtyDisplay.textContent = String(cartItem.qty);
        controls.appendChild(qtyDisplay);

        var plusBtn = document.createElement('button');
        plusBtn.type = 'button';
        plusBtn.className = 'qty-btn';
        plusBtn.textContent = '+';
        plusBtn.setAttribute('aria-label', 'Tambah jumlah ' + product.name);
        plusBtn.addEventListener('click', function () {
            changeQty(product.id, 1);
        });
        controls.appendChild(plusBtn);

        var subtotal = document.createElement('span');
        subtotal.className = 'cart-item-subtotal';
        subtotal.textContent = formatPrice(product.price * cartItem.qty);
        controls.appendChild(subtotal);
        item.appendChild(controls);

        return item;
    }

    /**
     * Update the cart badge in the header and announce via aria-live.
     */
    function updateCartBadge() {
        var count = getCartCount();
        var countEl = document.getElementById('cart-count');
        var btnEl = document.getElementById('cart-btn');
        var announceEl = document.getElementById('cart-announce');

        countEl.textContent = String(count);
        countEl.setAttribute('data-count', String(count));

        var label;
        if (count === 0) {
            label = 'Buka keranjang (kosong)';
        } else {
            label = 'Buka keranjang (' + count + ' item)';
        }
        btnEl.setAttribute('aria-label', label);

        announceEl.textContent = count === 0
            ? 'Keranjang kosong'
            : 'Keranjang berisi ' + count + ' item';
    }

    function popCartBadge() {
        var countEl = document.getElementById('cart-count');
        if (!countEl || prefersReducedMotion()) return;
        countEl.classList.remove('is-pop');
        // Force reflow so the animation can replay on rapid adds
        void countEl.offsetWidth;
        countEl.classList.add('is-pop');
    }

    /* ======================================================================
       Order summary (read-only, inside the form)
       ====================================================================== */
    function updateOrderSummary() {
        var summaryItems = document.getElementById('summary-items');
        var summaryTotal = document.getElementById('summary-total');

        while (summaryItems.firstChild) {
            summaryItems.removeChild(summaryItems.firstChild);
        }

        cart.forEach(function (item) {
            var product = getProductById(item.id);
            if (!product) return;

            var row = document.createElement('div');
            row.className = 'summary-item';

            var left = document.createElement('span');
            left.textContent = product.name + ' x' + item.qty;
            row.appendChild(left);

            var right = document.createElement('span');
            right.textContent = formatPrice(product.price * item.qty);
            row.appendChild(right);

            summaryItems.appendChild(row);
        });

        summaryTotal.textContent = formatPrice(getCartTotal());
    }

    /* ======================================================================
       Cart drawer: open, close, focus trap, keyboard handling
       ====================================================================== */
    var cartDrawer = document.getElementById('cart-drawer');
    var cartPanel = cartDrawer.querySelector('.cart-panel');
    var cartOverlay = document.getElementById('cart-overlay');
    var cartCloseBtn = document.getElementById('cart-close');
    var cartTriggerEl = null;
    var cartIsClosing = false;

    function finishCloseCart() {
        cartDrawer.hidden = true;
        cartDrawer.classList.remove('is-open');
        cartIsClosing = false;
        if (modal.hidden) {
            document.body.classList.remove('body-lock');
        }
    }

    function openCart(triggerEl) {
        if (!cartDrawer.hidden && !cartIsClosing) {
            return;
        }
        cartIsClosing = false;
        cartTriggerEl = triggerEl;
        cartDrawer.hidden = false;
        document.body.classList.add('body-lock');
        renderCart();
        cartCloseBtn.focus();
        document.addEventListener('keydown', onCartKeyDown);
        cartDrawer.addEventListener('click', onCartClick);

        if (prefersReducedMotion()) {
            cartDrawer.classList.add('is-open');
        } else {
            cartDrawer.classList.remove('is-open');
            // Force reflow so the transition runs
            void cartDrawer.offsetHeight;
            cartDrawer.classList.add('is-open');
        }
    }

    function closeCart() {
        if (cartDrawer.hidden || cartIsClosing) {
            return;
        }
        document.removeEventListener('keydown', onCartKeyDown);
        cartDrawer.removeEventListener('click', onCartClick);

        var trigger = cartTriggerEl;
        cartTriggerEl = null;
        if (trigger && typeof trigger.focus === 'function') {
            trigger.focus();
        }

        if (prefersReducedMotion()) {
            finishCloseCart();
            return;
        }

        cartIsClosing = true;
        cartDrawer.classList.remove('is-open');

        var handled = false;
        var onEnd = function (e) {
            if (e.target !== cartPanel || e.propertyName !== 'transform' || handled) {
                return;
            }
            handled = true;
            cartPanel.removeEventListener('transitionend', onEnd);
            if (cartIsClosing) {
                finishCloseCart();
            }
        };
        cartPanel.addEventListener('transitionend', onEnd);

        // Fallback in case transitionend does not fire
        window.setTimeout(function () {
            if (cartIsClosing && !handled) {
                handled = true;
                cartPanel.removeEventListener('transitionend', onEnd);
                finishCloseCart();
            }
        }, 350);
    }

    function onCartClick(e) {
        if (e.target === cartDrawer || e.target === cartOverlay) {
            closeCart();
        }
    }

    function onCartKeyDown(e) {
        if (e.key === 'Escape') {
            e.preventDefault();
            closeCart();
            return;
        }
        if (e.key === 'Tab') {
            trapFocusIn(cartPanel, e);
        }
    }

    /* ======================================================================
       Generic focus trap — used by both modal and cart drawer
       ====================================================================== */
    function trapFocusIn(container, e) {
        var focusable = container.querySelectorAll(
            'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) {
            e.preventDefault();
            return;
        }
        var first = focusable[0];
        var last = focusable[focusable.length - 1];

        if (e.shiftKey) {
            if (document.activeElement === first) {
                e.preventDefault();
                last.focus();
            }
        } else {
            if (document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    }

    /* ======================================================================
       Product detail modal
       ====================================================================== */
    var modal = document.getElementById('modal');
    var modalDialog = modal.querySelector('.modal-dialog');
    var modalBody = document.getElementById('modal-body');
    var modalCloseBtn = document.getElementById('modal-close');
    var modalBackdrop = document.getElementById('modal-backdrop');
    var lastFocusedElement = null;
    var modalIsClosing = false;

    function buildModalContent(product) {
        while (modalBody.firstChild) {
            modalBody.removeChild(modalBody.firstChild);
        }

        var imageWrap = document.createElement('div');
        imageWrap.className = 'modal-image';
        imageWrap.appendChild(createBottleSvg(product));
        modalBody.appendChild(imageWrap);

        var info = document.createElement('div');
        info.className = 'modal-info';

        var name = document.createElement('h2');
        name.id = 'modal-title';
        name.textContent = product.name;
        info.appendChild(name);

        // Badges: category + occasion
        var badges = document.createElement('div');
        badges.className = 'card-badges';

        var category = document.createElement('span');
        category.className = 'card-category';
        category.textContent = product.category;
        badges.appendChild(category);
        badges.appendChild(createOccasionBadge(product.occasion));
        info.appendChild(badges);

        var price = document.createElement('p');
        price.className = 'modal-price';
        price.textContent = formatPrice(product.price);
        info.appendChild(price);

        // Occasion note
        var occasionNote = document.createElement('p');
        occasionNote.className = 'modal-occasion-note';
        occasionNote.textContent = product.occasionNote;
        info.appendChild(occasionNote);

        var descTitle = document.createElement('h3');
        descTitle.textContent = 'Deskripsi';
        info.appendChild(descTitle);

        var desc = document.createElement('p');
        desc.className = 'modal-description';
        desc.textContent = product.description;
        info.appendChild(desc);

        var notesTitle = document.createElement('h3');
        notesTitle.textContent = 'Note Aroma';
        info.appendChild(notesTitle);

        var notesGrid = document.createElement('div');
        notesGrid.className = 'notes-grid';
        notesGrid.appendChild(createNoteBlock('Note Atas', product.topNotes, 0));
        notesGrid.appendChild(createNoteBlock('Note Tengah', product.middleNotes, 1));
        notesGrid.appendChild(createNoteBlock('Note Dasar', product.baseNotes, 2));
        info.appendChild(notesGrid);

        var size = document.createElement('p');
        size.className = 'modal-size';
        size.textContent = 'Ukuran: ' + product.size;
        info.appendChild(size);

        // Action buttons: add to cart + WhatsApp inquiry
        var actions = document.createElement('div');
        actions.className = 'modal-actions';

        var addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'btn btn-primary';
        addBtn.textContent = 'Tambah ke Keranjang';
        addBtn.setAttribute('aria-label', 'Tambah ' + product.name + ' ke keranjang');
        addBtn.addEventListener('click', function () {
            addToCart(product.id);
        });
        actions.appendChild(addBtn);

        var questionText = 'Halo Lowmeyl, saya mau tanya tentang ' + product.name;
        var waLink = document.createElement('a');
        waLink.href = WHATSAPP_URL_BASE + '?text=' + encodeURIComponent(questionText);
        waLink.target = '_blank';
        waLink.rel = 'noopener noreferrer';
        waLink.className = 'btn btn-secondary';
        waLink.textContent = 'Tanya via WhatsApp';
        actions.appendChild(waLink);

        info.appendChild(actions);
        modalBody.appendChild(info);
    }

    function createNoteBlock(titleText, notes, revealIndex) {
        var block = document.createElement('div');
        block.className = 'note-block';

        // Staggered reveal in modal (motion gated in CSS)
        if (typeof revealIndex === 'number' && !prefersReducedMotion()) {
            block.classList.add('modal-note-reveal');
            var delay = clampNumber(revealIndex * 100, 0, 400);
            block.style.setProperty('--note-delay', delay + 'ms');
        }

        var title = document.createElement('p');
        title.className = 'note-block-title';
        title.textContent = titleText;
        block.appendChild(title);

        var list = document.createElement('ul');
        list.className = 'note-block-list';
        notes.forEach(function (note) {
            var li = document.createElement('li');
            li.textContent = note;
            list.appendChild(li);
        });
        block.appendChild(list);

        return block;
    }

    function finishCloseModal() {
        modal.hidden = true;
        modal.classList.remove('is-open');
        modalIsClosing = false;
        if (cartDrawer.hidden) {
            document.body.classList.remove('body-lock');
        }
        while (modalBody.firstChild) {
            modalBody.removeChild(modalBody.firstChild);
        }
    }

    function openModal(product, triggerEl) {
        if (!modal.hidden && !modalIsClosing) {
            return;
        }
        modalIsClosing = false;
        lastFocusedElement = triggerEl;
        buildModalContent(product);
        modal.hidden = false;
        document.body.classList.add('body-lock');
        modalCloseBtn.focus();
        document.addEventListener('keydown', onModalKeyDown);
        modal.addEventListener('click', onModalClick);

        if (prefersReducedMotion()) {
            modal.classList.add('is-open');
        } else {
            modal.classList.remove('is-open');
            // Force reflow so the transition runs
            void modal.offsetHeight;
            modal.classList.add('is-open');
        }
    }

    function closeModal() {
        if (modal.hidden || modalIsClosing) {
            return;
        }
        document.removeEventListener('keydown', onModalKeyDown);
        modal.removeEventListener('click', onModalClick);

        var trigger = lastFocusedElement;
        lastFocusedElement = null;
        if (trigger && typeof trigger.focus === 'function') {
            trigger.focus();
        }

        if (prefersReducedMotion()) {
            finishCloseModal();
            return;
        }

        modalIsClosing = true;
        modal.classList.remove('is-open');

        var handled = false;
        var onEnd = function (e) {
            if (e.target !== modalDialog || e.propertyName !== 'opacity' || handled) {
                return;
            }
            handled = true;
            modalDialog.removeEventListener('transitionend', onEnd);
            if (modalIsClosing) {
                finishCloseModal();
            }
        };
        modalDialog.addEventListener('transitionend', onEnd);

        // Fallback in case transitionend does not fire
        window.setTimeout(function () {
            if (modalIsClosing && !handled) {
                handled = true;
                modalDialog.removeEventListener('transitionend', onEnd);
                finishCloseModal();
            }
        }, 300);
    }

    function onModalClick(e) {
        if (e.target === modal || e.target === modalBackdrop) {
            closeModal();
        }
    }

    function onModalKeyDown(e) {
        if (e.key === 'Escape') {
            e.preventDefault();
            closeModal();
            return;
        }
        if (e.key === 'Tab') {
            trapFocusIn(modalDialog, e);
        }
    }

    /* ======================================================================
       Order form validation and submission
       Form data is kept in memory only and cleared after sending.
       ====================================================================== */
    var FORM_FIELDS = ['name', 'phone', 'address', 'city', 'note'];

    /** Read and sanitize all form fields. Returns a plain object. */
    function getFormData() {
        return {
            name: sanitizeFormField(document.getElementById('cust-name').value, 60),
            phone: sanitizeFormField(document.getElementById('cust-phone').value, 16),
            address: sanitizeFormField(document.getElementById('cust-address').value, 200),
            city: sanitizeFormField(document.getElementById('cust-city').value, 60),
            note: sanitizeFormField(document.getElementById('cust-note').value, 150)
        };
    }

    /**
     * Validate form data. Returns an object of { field: message } if there are
     * errors, or null if the data is valid.
     */
    function validateForm(data) {
        var errors = {};

        if (!data.name) {
            errors.name = 'Nama wajib diisi';
        } else if (data.name.length > 60) {
            errors.name = 'Nama maksimal 60 karakter';
        }

        if (!data.phone) {
            errors.phone = 'Nomor telepon wajib diisi';
        } else if (!/^\+?\d+$/.test(data.phone)) {
            errors.phone = 'Nomor telepon hanya boleh angka (dan + di awal)';
        } else {
            var digits = data.phone.replace(/\D/g, '');
            if (digits.length < 8 || digits.length > 15) {
                errors.phone = 'Nomor telepon harus 8-15 digit';
            }
        }

        if (!data.address) {
            errors.address = 'Alamat wajib diisi';
        } else if (data.address.length > 200) {
            errors.address = 'Alamat maksimal 200 karakter';
        }

        if (!data.city) {
            errors.city = 'Kota wajib diisi';
        } else if (data.city.length > 60) {
            errors.city = 'Kota maksimal 60 karakter';
        }

        if (data.note && data.note.length > 150) {
            errors.note = 'Catatan maksimal 150 karakter';
        }

        var keys = Object.keys(errors);
        return keys.length > 0 ? errors : null;
    }

    function showFieldError(fieldName, message) {
        var input = document.getElementById('cust-' + fieldName);
        var error = document.getElementById('err-' + fieldName);
        var field = input.closest('.form-field');
        if (field) field.classList.add('has-error');
        error.textContent = message;
        error.hidden = false;
    }

    function clearFieldError(fieldName) {
        var input = document.getElementById('cust-' + fieldName);
        var error = document.getElementById('err-' + fieldName);
        var field = input.closest('.form-field');
        if (field) field.classList.remove('has-error');
        error.hidden = true;
        error.textContent = '';
    }

    function clearAllErrors() {
        FORM_FIELDS.forEach(function (f) {
            clearFieldError(f);
        });
    }

    /** Clear all form inputs (after order is sent). */
    function clearForm() {
        document.getElementById('order-form').reset();
        clearAllErrors();
        hideConfirm();
    }

    function showConfirm(message) {
        var el = document.getElementById('form-confirm');
        while (el.firstChild) {
            el.removeChild(el.firstChild);
        }
        el.textContent = message;
        el.hidden = false;
    }

    function hideConfirm() {
        var el = document.getElementById('form-confirm');
        el.hidden = true;
        while (el.firstChild) {
            el.removeChild(el.firstChild);
        }
    }

    /* ======================================================================
       Order message builder and sending
       The message is built from sanitized form data + cart items (names and
       prices come from the PRODUCTS array, never from user input). The message
       is not stored anywhere after sending.
       ====================================================================== */

    /**
     * Build the Indonesian order message from form data and cart contents.
     * Product names come from the PRODUCTS array.
     */
    function buildOrderMessage(data) {
        var lines = [];
        lines.push('Halo Lowmeyl, saya ingin memesan parfum berikut:');
        lines.push('');
        lines.push('Nama: ' + data.name);
        lines.push('Telepon: ' + data.phone);
        lines.push('Alamat: ' + data.address);
        lines.push('Kota: ' + data.city);
        lines.push('Catatan: ' + (data.note || '-'));
        lines.push('');
        lines.push('Pesanan:');

        cart.forEach(function (item, idx) {
            var product = getProductById(item.id);
            if (!product) return;
            var subtotal = product.price * item.qty;
            lines.push(
                (idx + 1) + '. ' + product.name +
                ' x' + item.qty +
                ' @ ' + formatPrice(product.price) +
                ' = ' + formatPrice(subtotal)
            );
        });

        lines.push('');
        lines.push('Total: ' + formatPrice(getCartTotal()));
        lines.push('');
        lines.push('Pembayaran akan dibahas lewat chat. Terima kasih!');

        return lines.join('\n');
    }

    /**
     * Open WhatsApp with a pre-filled order message.
     * The URL is built only from the constant number and the encoded message.
     */
    function openWhatsAppOrder(message) {
        var encoded = encodeURIComponent(message);
        var url = WHATSAPP_URL_BASE + '?text=' + encoded;
        window.open(url, '_blank', 'noopener,noreferrer');
    }

    /**
     * Copy the order message to clipboard, then open Instagram.
     * If clipboard is unavailable, show the message in a read-only textarea.
     */
    function sendViaInstagram(message) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(message).then(function () {
                showConfirm('Pesan disalin. Tempel pesan tersebut di DM Instagram @lowmeyl.');
                window.open(INSTAGRAM_URL, '_blank', 'noopener,noreferrer');
            }).catch(function () {
                showClipboardFallback(message);
            });
        } else {
            showClipboardFallback(message);
        }
    }

    /**
     * Fallback: show the message in a read-only textarea so the user can
     * copy it manually, and open Instagram in a new tab.
     */
    function showClipboardFallback(message) {
        var confirmEl = document.getElementById('form-confirm');
        while (confirmEl.firstChild) {
            confirmEl.removeChild(confirmEl.firstChild);
        }
        confirmEl.textContent = 'Tidak bisa menyalin otomatis. Salin teks di bawah secara manual, lalu tempel di DM Instagram.';

        var textarea = document.createElement('textarea');
        textarea.className = 'clipboard-fallback';
        textarea.readOnly = true;
        textarea.value = message;
        textarea.setAttribute('aria-label', 'Salin pesan pesanan ini secara manual');
        confirmEl.appendChild(textarea);

        confirmEl.hidden = false;
        window.open(INSTAGRAM_URL, '_blank', 'noopener,noreferrer');
        textarea.focus();
        textarea.select();
    }

    /* ======================================================================
       Hero quick links — reuse existing filter + render, then scroll to catalog
       ====================================================================== */
    function applyOccasionQuickFilter(occasion) {
        if (ALLOWED_OCCASIONS.indexOf(occasion) === -1 || occasion === 'semua') {
            return;
        }
        state.occasion = occasion;

        var occasionSelect = document.getElementById('filter-occasion');
        if (occasionSelect) {
            occasionSelect.value = occasion;
        }

        savePreferences();
        render();

        var productsSection = document.getElementById('produk');
        if (productsSection && typeof productsSection.scrollIntoView === 'function') {
            productsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
            window.location.hash = '#produk';
        }
    }

    /* ======================================================================
       Motion: header shrink, reveal/count-up/divider/ticker observer,
       cart icon wiggle, modal note reveal.
       ====================================================================== */
    var revealObserver = null;
    var initialProductRenderDone = false;

    function clampNumber(value, min, max) {
        var n = Number(value);
        if (isNaN(n)) return min;
        if (n < min) return min;
        if (n > max) return max;
        return n;
    }

    function initHeaderShrink() {
        var header = document.querySelector('.site-header');
        if (!header) return;

        var ticking = false;
        function update() {
            ticking = false;
            if (window.scrollY > 40) {
                header.classList.add('is-scrolled');
            } else {
                header.classList.remove('is-scrolled');
            }
        }

        function onScroll() {
            if (ticking) return;
            ticking = true;
            raf(update);
        }

        window.addEventListener('scroll', onScroll, { passive: true });
        update();
    }

    function ensureRevealObserver() {
        if (revealObserver || !('IntersectionObserver' in window)) {
            return revealObserver;
        }

        revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                var el = entry.target;

                // Ticker: pause when off-screen (not one-time)
                if (el.classList.contains('scent-ticker')) {
                    if (entry.isIntersecting) {
                        el.classList.remove('is-paused');
                    } else {
                        el.classList.add('is-paused');
                    }
                    return;
                }

                if (!entry.isIntersecting) {
                    return;
                }

                // Product card reveal (one-time)
                if (el.classList.contains('product-card') && el.classList.contains('reveal-pending')) {
                    el.classList.add('is-revealed');
                    el.classList.remove('reveal-pending');
                    revealObserver.unobserve(el);
                    return;
                }

                // Count-up facts (one-time)
                if (el.id === 'about-facts') {
                    runFactsCountUp(el);
                    revealObserver.unobserve(el);
                    return;
                }

                // Divider draw (one-time)
                if (el.id === 'floral-divider') {
                    el.classList.add('is-drawn');
                    revealObserver.unobserve(el);
                    return;
                }
            });
        }, { threshold: 0.15 });

        return revealObserver;
    }

    function observeProductCards(cards) {
        var obs = ensureRevealObserver();
        if (!obs || prefersReducedMotion()) {
            // No observer or reduced motion: ensure visible
            Array.prototype.forEach.call(cards, function (card) {
                card.classList.remove('reveal-pending');
                card.classList.add('is-revealed');
            });
            return;
        }

        // Stagger by row: group by offsetTop
        var rows = [];
        Array.prototype.forEach.call(cards, function (card) {
            var top = card.offsetTop;
            var row = null;
            for (var i = 0; i < rows.length; i++) {
                if (Math.abs(rows[i].top - top) < 8) {
                    row = rows[i];
                    break;
                }
            }
            if (!row) {
                row = { top: top, items: [] };
                rows.push(row);
            }
            row.items.push(card);
        });

        rows.forEach(function (row) {
            row.items.forEach(function (card, index) {
                var delay = clampNumber(index * 70, 0, 500);
                card.style.setProperty('--reveal-delay', delay + 'ms');
                obs.observe(card);
            });
        });
    }

    function runFactsCountUp(container) {
        var numEl = container.querySelector('.fact-number[data-count]');
        if (!numEl) return;
        var target = parseInt(numEl.getAttribute('data-count'), 10);
        if (isNaN(target) || target <= 0) return;

        // Reduced motion or no rAF: show final value immediately
        if (prefersReducedMotion()) {
            numEl.textContent = String(target);
            return;
        }

        var duration = 900;
        var start = null;
        numEl.textContent = '0';

        function step(timestamp) {
            if (!start) start = timestamp;
            var progress = Math.min((timestamp - start) / duration, 1);
            // ease-out
            var eased = 1 - Math.pow(1 - progress, 3);
            var value = Math.round(eased * target);
            numEl.textContent = String(value);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                numEl.textContent = String(target);
            }
        }

        window.requestAnimationFrame(step);
    }

    function initDividerDraw() {
        var divider = document.getElementById('floral-divider');
        if (!divider) return;
        var strokes = divider.querySelectorAll('.draw-stroke');
        if (!strokes.length) return;

        Array.prototype.forEach.call(strokes, function (stroke, index) {
            var len = 1;
            try {
                if (typeof stroke.getTotalLength === 'function') {
                    len = Math.ceil(stroke.getTotalLength());
                }
            } catch (err) {
                len = 1;
            }
            len = clampNumber(len, 1, 1000);
            stroke.style.setProperty('--draw-len', len);
            stroke.style.setProperty('--draw-delay', clampNumber(index * 40, 0, 400) + 'ms');
        });

        divider.classList.add('draw-ready');

        if (prefersReducedMotion()) {
            divider.classList.add('is-drawn');
            return;
        }

        var obs = ensureRevealObserver();
        if (obs) {
            obs.observe(divider);
        } else {
            divider.classList.add('is-drawn');
        }
    }

    function initFactsObserver() {
        var facts = document.getElementById('about-facts');
        if (!facts) return;

        if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
            // Keep final value (already in HTML). No animation.
            var numEl = facts.querySelector('.fact-number[data-count]');
            if (numEl) {
                var target = parseInt(numEl.getAttribute('data-count'), 10);
                if (!isNaN(target)) numEl.textContent = String(target);
            }
            return;
        }

        var obs = ensureRevealObserver();
        if (obs) {
            obs.observe(facts);
        }
    }

    function initTicker() {
        var ticker = document.querySelector('.scent-ticker');
        if (!ticker) return;

        // Pause on hover is handled by CSS. Also pause when off-screen / tab hidden.
        if (prefersReducedMotion()) {
            ticker.classList.add('is-paused');
            return;
        }

        var obs = ensureRevealObserver();
        if (obs) {
            obs.observe(ticker);
        }

        document.addEventListener('visibilitychange', function () {
            if (document.hidden) {
                ticker.classList.add('is-paused');
            } else {
                // Only unpause if in viewport; observer will also correct it.
                // Check a simple viewport intersection.
                var rect = ticker.getBoundingClientRect();
                var inView = rect.bottom > 0 && rect.top < (window.innerHeight || document.documentElement.clientHeight);
                if (inView) {
                    ticker.classList.remove('is-paused');
                }
            }
        });
    }

    function wiggleCartIcon() {
        var btn = document.getElementById('cart-btn');
        if (!btn || prefersReducedMotion()) return;
        btn.classList.remove('is-wiggling');
        // Force reflow to restart animation
        void btn.offsetWidth;
        btn.classList.add('is-wiggling');
    }

    /* ======================================================================
       Event wiring
       ====================================================================== */
    function init() {
        // Progressive enhancement marker (used by CSS to avoid hiding content when JS fails)
        document.documentElement.classList.add('js');

        var searchInput = document.getElementById('search-input');
        var categorySelect = document.getElementById('filter-category');
        var scentSelect = document.getElementById('filter-scent');
        var priceSelect = document.getElementById('filter-price');
        var occasionSelect = document.getElementById('filter-occasion');
        var sortSelect = document.getElementById('sort-select');
        var clearBtn = document.getElementById('clear-filters');
        var filterForm = document.getElementById('filter-form');
        var modalClose = document.getElementById('modal-close');

        // Cart elements
        var cartBtn = document.getElementById('cart-btn');
        var cartClose = document.getElementById('cart-close');
        var cartBrowse = document.getElementById('cart-browse');
        var cartClear = document.getElementById('cart-clear');

        // Form elements
        var orderForm = document.getElementById('order-form');
        var orderIgBtn = document.getElementById('order-ig');

        // Hero illustration and quick links
        var heroVisual = document.getElementById('hero-visual');
        if (heroVisual) {
            heroVisual.appendChild(createHeroIllustration());
        }

        // Hero first-load reveal (classes trigger CSS transitions; gated by reduced-motion in CSS)
        var heroAnims = document.querySelectorAll('.hero-anim');
        if (heroAnims.length) {
            raf(function () {
                Array.prototype.forEach.call(heroAnims, function (el) {
                    el.classList.add('is-visible');
                });
            });
        }

        var heroQuickLinks = document.querySelectorAll('.hero-quick-link[data-occasion]');
        Array.prototype.forEach.call(heroQuickLinks, function (btn) {
            btn.addEventListener('click', function () {
                var occasion = btn.getAttribute('data-occasion') || '';
                // Validate against allowed list (exclude "semua")
                if (occasion === 'santai' || occasion === 'formal') {
                    applyOccasionQuickFilter(occasion);
                }
            });
        });

        // Populate dropdowns
        populateSelect(categorySelect, buildCategoryOptions());
        populateSelect(scentSelect, buildScentOptions());

        // Load saved preferences and cart
        loadPreferences();
        loadCart();

        // Apply loaded state to controls
        searchInput.value = state.search;
        categorySelect.value = state.category;
        scentSelect.value = state.scent;
        priceSelect.value = state.price;
        occasionSelect.value = state.occasion;
        sortSelect.value = state.sort;

        // Search input — sanitize on every keystroke
        searchInput.addEventListener('input', function (e) {
            var sanitized = sanitizeInput(e.target.value, MAX_SEARCH_LENGTH);
            if (sanitized !== e.target.value) {
                e.target.value = sanitized;
            }
            state.search = sanitized.toLowerCase().trim();
            savePreferences();
            render();
        });

        categorySelect.addEventListener('change', function (e) {
            state.category = e.target.value;
            savePreferences();
            render();
        });

        scentSelect.addEventListener('change', function (e) {
            state.scent = e.target.value;
            savePreferences();
            render();
        });

        priceSelect.addEventListener('change', function (e) {
            state.price = e.target.value;
            savePreferences();
            render();
        });

        occasionSelect.addEventListener('change', function (e) {
            state.occasion = e.target.value;
            savePreferences();
            render();
        });

        sortSelect.addEventListener('change', function (e) {
            state.sort = e.target.value;
            savePreferences();
            render();
        });

        // Clear all filters (including occasion)
        clearBtn.addEventListener('click', function () {
            state.search = '';
            state.category = '';
            state.scent = '';
            state.price = '';
            state.occasion = 'semua';
            state.sort = 'default';
            searchInput.value = '';
            categorySelect.value = '';
            scentSelect.value = '';
            priceSelect.value = '';
            occasionSelect.value = 'semua';
            sortSelect.value = 'default';
            savePreferences();
            render();
        });

        filterForm.addEventListener('submit', function (e) {
            e.preventDefault();
        });

        // Modal close
        modalClose.addEventListener('click', closeModal);

        // Cart drawer
        cartBtn.addEventListener('click', function () {
            openCart(cartBtn);
        });
        cartBtn.addEventListener('animationend', function (e) {
            if (e.target && e.target.classList && e.target.classList.contains('cart-count')) {
                cartBtn.classList.remove('is-wiggling');
            }
            // Wiggle animation runs on the SVG
            if (e.target && e.target.nodeName && e.target.nodeName.toLowerCase() === 'svg') {
                cartBtn.classList.remove('is-wiggling');
            }
        });
        cartClose.addEventListener('click', closeCart);
        cartBrowse.addEventListener('click', function () {
            closeCart();
        });
        cartClear.addEventListener('click', function () {
            clearCart();
        });

        // Form field input — strip angle brackets on type and clear errors
        FORM_FIELDS.forEach(function (fieldName) {
            var input = document.getElementById('cust-' + fieldName);
            if (input) {
                input.addEventListener('input', function (e) {
                    // Strip < and > immediately (prevents typing HTML tags)
                    var cleaned = e.target.value.replace(/[<>]/g, '');
                    if (cleaned !== e.target.value) {
                        e.target.value = cleaned;
                    }
                    clearFieldError(fieldName);
                });
            }
        });

        // Order form submit → WhatsApp
        orderForm.addEventListener('submit', function (e) {
            e.preventDefault();
            clearAllErrors();
            hideConfirm();

            if (cart.length === 0) {
                showConfirm('Keranjang masih kosong. Tambahkan parfum dulu.');
                return;
            }

            var data = getFormData();
            var errors = validateForm(data);
            if (errors) {
                var firstErrorField = null;
                FORM_FIELDS.forEach(function (f) {
                    if (errors[f]) {
                        showFieldError(f, errors[f]);
                        if (!firstErrorField) firstErrorField = f;
                    }
                });
                if (firstErrorField) {
                    document.getElementById('cust-' + firstErrorField).focus();
                }
                return;
            }

            var message = buildOrderMessage(data);
            if (message.length > MAX_MESSAGE_LENGTH) {
                showConfirm('Pesanan terlalu panjang untuk satu pesan. Silakan kurangi item atau kirim dalam dua bagian.');
                return;
            }

            openWhatsAppOrder(message);
            clearForm();
        });

        // Instagram order button
        orderIgBtn.addEventListener('click', function () {
            clearAllErrors();
            hideConfirm();

            if (cart.length === 0) {
                showConfirm('Keranjang masih kosong. Tambahkan parfum dulu.');
                return;
            }

            var data = getFormData();
            var errors = validateForm(data);
            if (errors) {
                var firstErrorField = null;
                FORM_FIELDS.forEach(function (f) {
                    if (errors[f]) {
                        showFieldError(f, errors[f]);
                        if (!firstErrorField) firstErrorField = f;
                    }
                });
                if (firstErrorField) {
                    document.getElementById('cust-' + firstErrorField).focus();
                }
                return;
            }

            var message = buildOrderMessage(data);
            if (message.length > MAX_MESSAGE_LENGTH) {
                showConfirm('Pesanan terlalu panjang untuk satu pesan. Silakan kurangi item atau kirim dalam dua bagian.');
                return;
            }

            sendViaInstagram(message);
            clearForm();
        });

        // Initial render
        render();
        renderCart();
        updateCartBadge();

        // Motion enhancements (all guarded for reduced motion / unsupported observers)
        initHeaderShrink();
        initDividerDraw();
        initFactsObserver();
        initTicker();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
