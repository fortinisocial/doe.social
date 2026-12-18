// Builds the Christmas campaign's núcleo pages from the main page: public/natal/index.html ->
// public/natal/<núcleo>/index.html. Each copy keeps the whole page but points its three amount buttons
// at that núcleo's own Stripe links (metadata nucleo=<slug>, so Stripe attributes every subscription),
// and shows the núcleo's photo when there is one. It also writes a QR code per núcleo page, as SVG and
// PNG, to public/natal/qr/. Edit the main page, then rerun:
//
//   node scripts/natal-pages.mjs
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { encode, renderSVG } from "uqr";

const slug = "natal";
const dir = `public/${slug}`;

/**
 * Stripe links per núcleo, in the main page's order (R$ 9,90, 19,90, 29,90). Created on 2026-12-18 (D32).
 * `photo` names img/<photo>-hero.webp, img/<photo>-og.webp and img/full/<photo>.webp; without its files the
 * page keeps the main page's photo.
 * @type {{ nucleo: string, caption: string, alt: string, photo: string, links: string[] }[]}
 */
const nucleos = [
	{
		nucleo: "sarzedo-tenis",
		caption: "Oficina de Tênis em Sarzedo",
		alt: "Turma de tênis em Sarzedo posa sorrindo na quadra, com raquetes e camisetas do Fortini Social",
		photo: "sarzedo-tenis",
		links: ["bJefZhdwnaQr6bY2dBe7m0U", "eVqaEXeAr4s39oa19xe7m0V", "4gM8wPcsj1fRgQC3hFe7m0W"],
	},
	{
		nucleo: "sarzedo-karate",
		caption: "Oficina de Karatê em Sarzedo",
		alt: "Alunos de karatê de quimono branco posam com o professor na sala de treino, uns de pé e outros sentados",
		photo: "sarzedo-karate",
		links: ["00w4gz3VN4s343Q05te7m0X", "6oU4gzcsj1fR0RE19xe7m0Y", "9B600jgIz9Mn7g2dWje7m0Z"],
	},
	{
		nucleo: "mario-campos-karate",
		caption: "Oficina de Karatê em Mário Campos",
		alt: "Turma de karatê posa de quimono com o professor na quadra coberta, parte de pé e parte ajoelhada",
		photo: "mario-campos-karate",
		links: ["5kQ8wP0JB5w79oa8BZe7m10", "14A8wP1NF0bN57U8BZe7m11", "00w00j1NFgaL8k6f0ne7m12"],
	},
	{
		nucleo: "contagem-sandra-rocha",
		caption: "Oficina de Percussão em Contagem",
		alt: "Crianças de camiseta do Fortini Social posam sorrindo com tambores coloridos e baquetas no ginásio da escola",
		photo: "contagem-sandra-rocha",
		links: ["4gM28rdwnf6HfMy9G3e7m13", "9B6eVd77Z8IjfMydWje7m14", "5kQ7sL77Z9Mn2ZMaK7e7m15"],
	},
	{
		nucleo: "contagem-padre-camargos",
		caption: "Oficina de Judô em Contagem",
		alt: "Turma de judô de quimonos azuis posa sentada e em pé sobre o tatame laranja ao fim da aula",
		photo: "contagem-padre-camargos",
		links: ["cNi00jeAr7Ef2ZM4lJe7m16", "6oUeVdeAr4s3cAm5pNe7m17", "28E4gz0JB8IjfMy5pNe7m18"],
	},
	{
		nucleo: "contagem-judo",
		caption: "Oficina de Judô em Contagem",
		alt: "Quatro alunos de judô de quimono azul fazem joinha abraçados à instrutora de faixa preta na sala de treino",
		photo: "contagem-judo",
		links: ["28E14ndwnbUvcAmf0ne7m19", "bJe5kD0JB0bN0REg4re7m1a", "28EdR9bofe2D9oa8BZe7m1b"],
	},
	{
		nucleo: "betim-taekwondo",
		caption: "Oficina de Taekwondo em Betim",
		alt: "Dezenas de alunos de taekwondo, de dobok branco e faixas coloridas, posam na arquibancada à noite após a troca de faixa",
		photo: "betim-taekwondo",
		links: ["5kQdR9eArbUvbwi5pNe7m1c", "dRm6oHdwn7Ef6bYaK7e7m1d", "fZubJ11NFe2DeIuf0ne7m1e"],
	},
];

const source = readFileSync(`${dir}/index.html`, "utf8");

/**
 * Replaces exactly one occurrence, so a page that drifts from the expected markup fails loudly.
 * `replace` gets a function, so a "$&" in the text (as in "R$&nbsp;") is never read as a pattern.
 * @param {string} html
 * @param {RegExp} pattern
 * @param {(match: string, ...groups: string[]) => string} replace
 * @returns {string}
 */
function replaceOnce(html, pattern, replace) {
	const matches = html.match(new RegExp(pattern, "g"));
	if (matches?.length !== 1) throw new Error(`expected one match for ${pattern}, found ${matches?.length ?? 0}`);
	return html.replace(pattern, replace);
}

/** PNG chunk checksum (CRC-32), written out because this repo's Node types predate `zlib.crc32`. */
const crcTable = Array.from({ length: 256 }, (_, n) => {
	let c = n;
	for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
	return c >>> 0;
});
/** @param {Buffer} bytes */
function crc32(bytes) {
	let c = 0xffffffff;
	for (const byte of bytes) c = (crcTable[(c ^ byte) & 0xff] ?? 0) ^ (c >>> 8);
	return (c ^ 0xffffffff) >>> 0;
}

/**
 * A black-on-white PNG of a QR code, with the standard 4-module quiet zone, so it prints without a frame.
 * @param {string} text
 * @param {number} scale pixels per module
 * @returns {Buffer}
 */
function qrPng(text, scale = 24) {
	const { data, size } = encode(text, { ecc: "Q", border: 4 });
	const px = size * scale;
	const raw = Buffer.alloc((px + 1) * px, 0xff);
	for (let y = 0; y < px; y++) {
		raw[y * (px + 1)] = 0; // filter: none
		const row = data[Math.floor(y / scale)];
		for (let x = 0; x < px; x++) if (row?.[Math.floor(x / scale)]) raw[y * (px + 1) + 1 + x] = 0;
	}
	/** @param {string} type @param {Buffer} body */
	const chunk = (type, body) => {
		const head = Buffer.alloc(8);
		head.writeUInt32BE(body.length);
		head.write(type, 4, "ascii");
		const crc = Buffer.alloc(4);
		crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), body])));
		return Buffer.concat([head, body, crc]);
	};
	const ihdr = Buffer.alloc(13);
	ihdr.writeUInt32BE(px, 0);
	ihdr.writeUInt32BE(px, 4);
	ihdr.writeUInt8(8, 8); // bit depth
	ihdr.writeUInt8(0, 9); // grayscale
	return Buffer.concat([
		Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
		chunk("IHDR", ihdr),
		chunk("IDAT", deflateSync(raw, { level: 9 })),
		chunk("IEND", Buffer.alloc(0)),
	]);
}

mkdirSync(`${dir}/qr`, { recursive: true });
for (const { nucleo, caption, alt, photo, links } of nucleos) {
	let html = source;

	const amounts = /<div class="amounts">\n[\s\S]*?\n\t*<\/div>\n/;
	html = replaceOnce(html, amounts, (block) => {
		let index = 0;
		const swapped = block.replace(/https:\/\/donate\.stripe\.com\/[A-Za-z0-9]+/g, () => {
			const code = links[index++];
			if (!code) throw new Error(`${nucleo}: more amount buttons than links`);
			return `https://donate.stripe.com/${code}`;
		});
		if (index !== links.length) throw new Error(`${nucleo}: ${index} amount buttons for ${links.length} links`);
		return swapped;
	});

	// The núcleo's own photo, when its files exist; otherwise the main page's.
	if (existsSync(`${dir}/img/${photo}-hero.webp`) && caption && alt) {
		html = replaceOnce(html, /href="img\/full\/[^"]+\.webp"/, () => `href="img/full/${photo}.webp"`);
		html = replaceOnce(
			html,
			/<img src="img\/[^"]+-hero\.webp" alt="[^"]*"/,
			() => `<img src="img/${photo}-hero.webp" alt="${alt}"`,
		);
		html = replaceOnce(
			html,
			/(<figure class="hero">[\s\S]*?<figcaption>)[^<]*(<\/figcaption>)/,
			(_, open, close) => `${open}${caption}${close}`,
		);
		html = replaceOnce(
			html,
			/(<meta property="og:image" content="https:\/\/doe\.social\/natal\/img\/)[^"]+(")/,
			(_, open, close) => `${open}${photo}-og.webp${close}`,
		);
	} else {
		console.warn(`${nucleo}: no photo yet, keeping the main page's`);
	}

	html = replaceOnce(
		html,
		/<meta property="og:url" content="https:\/\/doe\.social\/natal" \/>/,
		() =>
			`<meta property="og:url" content="https://doe.social/natal/${nucleo}" />\n<link rel="canonical" href="https://doe.social/natal" />`,
	);
	// The copy lives one folder down: page-relative image paths become absolute.
	html = html.replaceAll(/(src|href)="img\//g, (_, attribute) => `${attribute}="/${slug}/img/`);
	html = html.replace(
		"<!doctype html>",
		() =>
			`<!doctype html>\n<!-- Generated by scripts/natal-pages.mjs from /${slug}/index.html: edit that page and rerun. -->`,
	);

	mkdirSync(`${dir}/${nucleo}`, { recursive: true });
	writeFileSync(`${dir}/${nucleo}/index.html`, html);

	// The trailing slash saves the scanner a redirect.
	const url = `https://doe.social/${slug}/${nucleo}/`;
	writeFileSync(`${dir}/qr/${nucleo}.png`, qrPng(url));
	writeFileSync(
		`${dir}/qr/${nucleo}.svg`,
		renderSVG(url, { ecc: "Q", border: 4, blackColor: "#000000", whiteColor: "#ffffff" }),
	);
	console.log(`${dir}/${nucleo}/index.html  ${url}`);
}
