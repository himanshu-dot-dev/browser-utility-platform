import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { zipSync, unzipSync } from 'fflate';
import encodeJpeg, { init as initJpegEncode } from '@jsquash/jpeg/encode.js';
import decodeJpeg, { init as initJpegDecode } from '@jsquash/jpeg/decode.js';
import encodeWebp, { init as initWebpEncode } from '@jsquash/webp/encode.js';
import exifr from 'exifr';
import { degrees, PDFDocument, rgb, StandardFonts } from '@cantoo/pdf-lib';
import {
  asciiCodesToText,
  base64ToUtf8,
  csvToJson,
  decodeHtmlEntities,
  decodeJwtToken,
  encodeHtmlEntities,
  formatXmlString,
  generateSecurePassword,
  jsonToCsv,
  textToAsciiCodes,
  textToUnicodeEscapes,
  unicodeEscapesToText,
  utf8ToBase64,
} from '../src/engine/devUtils.ts';

async function initNodeWasmCodecs() {
  const loadWasm = (relPath) =>
    WebAssembly.compile(fs.readFileSync(path.resolve(process.cwd(), 'node_modules', relPath)));

  await Promise.all([
    initJpegEncode(await loadWasm('@jsquash/jpeg/codec/enc/mozjpeg_enc.wasm')),
    initJpegDecode(await loadWasm('@jsquash/jpeg/codec/dec/mozjpeg_dec.wasm')),
    initWebpEncode(await loadWasm('@jsquash/webp/codec/enc/webp_enc.wasm')),
  ]);
}

function createSampleRgbaImage(width, height) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      data[idx] = (x * 13) % 255;
      data[idx + 1] = (y * 17) % 255;
      data[idx + 2] = ((x + y) * 7) % 255;
      data[idx + 3] = 255;
    }
  }
  return { data, width, height, colorSpace: 'srgb' };
}

function injectFakeApp1ExifSegment(jpegBytes) {
  // Inject a minimal APP1 (0xFFE1) EXIF header right after SOI (0xFFD8)
  const payload = Buffer.from('Exif\0\0MM\0*\0\0\0\x08\0\0\0\0\0\0', 'binary');
  const len = payload.length + 2;
  const app1 = Buffer.concat([Buffer.from([0xff, 0xe1, (len >> 8) & 0xff, len & 0xff]), payload]);
  return Buffer.concat([jpegBytes.subarray(0, 2), app1, jpegBytes.subarray(2)]);
}

function stripJpegApp1AndCom(bytes) {
  assert.equal(bytes[0], 0xff);
  assert.equal(bytes[1], 0xd8);
  const chunks = [bytes.subarray(0, 2)];
  let offset = 2;
  while (offset + 1 < bytes.length) {
    while (offset < bytes.length && bytes[offset] === 0xff) offset += 1;
    const marker = bytes[offset - 1];
    const code = bytes[offset];
    offset += 1;
    if (code === 0xda || code === 0xd9) {
      chunks.push(new Uint8Array([marker, code]), bytes.subarray(offset));
      break;
    }
    const segLen = (bytes[offset] << 8) | bytes[offset + 1];
    const end = offset + segLen;
    if (code !== 0xe1 && code !== 0xed && code !== 0xfe) {
      chunks.push(new Uint8Array([marker, code]), bytes.subarray(offset, end));
    }
    offset = end;
  }
  return Buffer.concat(chunks);
}

async function runTests() {
  await initNodeWasmCodecs();

  // 1. fflate ZIP roundtrip
  const packed = zipSync({ 'hello.txt': new TextEncoder().encode('utility-lab') });
  const unpacked = unzipSync(packed);
  assert.equal(new TextDecoder().decode(unpacked['hello.txt']), 'utility-lab');
  console.log('✓ fflate ZIP pack/unpack verified');

  // 2. @jsquash/jpeg + @jsquash/webp WASM encode/decode
  const sample = createSampleRgbaImage(32, 32);
  const jpegBuf = await encodeJpeg(sample, { quality: 80 });
  assert.ok(jpegBuf.byteLength > 100);
  const decoded = await decodeJpeg(jpegBuf);
  assert.equal(decoded.width, 32);
  assert.equal(decoded.height, 32);
  const webpBuf = await encodeWebp(sample, { quality: 80 });
  assert.ok(webpBuf.byteLength > 50);
  console.log('✓ @jsquash/jpeg & @jsquash/webp WASM encode/decode verified');

  // 3. JPEG lossless metadata segment strip + exifr check
  const withApp1 = injectFakeApp1ExifSegment(Buffer.from(jpegBuf));
  const stripped = stripJpegApp1AndCom(withApp1);
  assert.ok(stripped.length < withApp1.length);
  const parsedAfter = await exifr.parse(stripped);
  assert.equal(parsedAfter, undefined);
  const decodedStripped = await decodeJpeg(stripped.buffer.slice(stripped.byteOffset, stripped.byteOffset + stripped.byteLength));
  assert.equal(decodedStripped.width, 32);
  console.log('✓ JPEG lossless EXIF segment strip & decode verified');

  // 4. @cantoo/pdf-lib merge, metadata wipe, AES-256 encrypt + known-password decrypt
  const docA = await PDFDocument.create();
  docA.addPage([200, 200]);
  docA.setAuthor('Sensitive Author');
  docA.setCreator('Secret App');
  const bytesA = await docA.save();

  const docB = await PDFDocument.create();
  docB.addPage([200, 200]);
  const bytesB = await docB.save();

  const merged = await PDFDocument.create();
  for (const srcBytes of [bytesA, bytesB]) {
    const src = await PDFDocument.load(srcBytes);
    const pages = await merged.copyPages(src, src.getPageIndices());
    pages.forEach((p) => merged.addPage(p));
  }
  assert.equal(merged.getPageCount(), 2);

  // Encrypt AES-256 and unlock with known password
  merged.encrypt({ userPassword: 'test-pass-123', ownerPassword: 'test-owner-123', algorithm: 'AES-256' });
  const encryptedBytes = await merged.save({ useObjectStreams: false });

  await assert.rejects(() => PDFDocument.load(encryptedBytes, { ignoreEncryption: false }));
  const unlocked = await PDFDocument.load(encryptedBytes, { password: 'test-pass-123' });
  assert.equal(unlocked.getPageCount(), 2);
  unlocked.setAuthor('');
  unlocked.setCreator('');
  unlocked.setTitle('');
  const cleanSaved = await unlocked.save();
  const reloadedClean = await PDFDocument.load(cleanSaved);
  assert.equal(reloadedClean.getAuthor(), '');
  assert.equal(reloadedClean.getTitle(), '');
  console.log('✓ @cantoo/pdf-lib merge, AES-256 encrypt/decrypt & metadata wipe verified');

  // 5. PDF page extract, reverse reorder, and 90-degree rotation
  const reordered = await PDFDocument.create();
  const copied = await reordered.copyPages(reloadedClean, [1, 0]);
  copied[0].setRotation(degrees(90));
  copied.forEach((p) => reordered.addPage(p));
  const reorderedBytes = await reordered.save();
  const reloadedReordered = await PDFDocument.load(reorderedBytes);
  assert.equal(reloadedReordered.getPageCount(), 2);
  assert.equal(reloadedReordered.getPage(0).getRotation().angle, 90);
  console.log('✓ @cantoo/pdf-lib page extract, reorder & 90° rotation verified');

  // 6. PDF Watermark & Page Numbering smoke test
  const stampedDoc = await PDFDocument.load(reorderedBytes);
  const boldFont = await stampedDoc.embedFont(StandardFonts.HelveticaBold);
  stampedDoc.getPage(0).drawText('CONFIDENTIAL', {
    x: 40,
    y: 100,
    size: 24,
    font: boldFont,
    color: rgb(0.4, 0.4, 0.4),
    opacity: 0.25,
    rotate: degrees(45),
  });
  stampedDoc.getPage(1).drawText('2 / 2', { x: 80, y: 24, size: 11, font: boldFont });
  const stampedBytes = await stampedDoc.save();
  const reloadedStamped = await PDFDocument.load(stampedBytes);
  assert.equal(reloadedStamped.getPageCount(), 2);
  console.log('✓ @cantoo/pdf-lib watermark & page numbering verified');

  // 7. Pure developer utility helpers (JSON/CSV, XML, UTF-8 Base64, HTML entities, JWT, password, Unicode)
  const csvOut = jsonToCsv('[{"a":"hello, world","b":1}]');
  assert.ok(csvOut.includes('"hello, world"'));
  assert.equal(JSON.parse(csvToJson(csvOut))[0].a, 'hello, world');
  assert.ok(formatXmlString('<a><b>hi</b></a>', 2).includes('\n  <b>hi</b>'));
  const b64 = utf8ToBase64('Utility Lab 🚀', true);
  assert.equal(base64ToUtf8(b64), 'Utility Lab 🚀');
  assert.equal(decodeHtmlEntities(encodeHtmlEntities('<script>"&\'')), '<script>"&\'');
  const jwt = decodeJwtToken(
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMiLCJpYXQiOjE3OTg2MjAwMDB9.sig',
  );
  assert.equal(jwt.payload.sub, '123');
  assert.equal(generateSecurePassword({ length: 24, upper: true, lower: true, digits: true, symbols: false }).length, 24);
  assert.equal(asciiCodesToText(textToAsciiCodes('Dev!')), 'Dev!');
  assert.equal(unicodeEscapesToText(textToUnicodeEscapes('Hi!')), 'Hi!');
  console.log('✓ Developer utilities (CSV/JSON, XML, Base64, HTML, JWT, Password, ASCII/Unicode) verified');
}

runTests().catch((err) => {
  console.error('Engine smoke test FAILED:', err);
  process.exit(1);
});
