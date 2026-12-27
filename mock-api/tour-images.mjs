import { crc32, deflateSync } from "node:zlib";

import { newId } from "./http.mjs";

/** The address the real service writes next to a tour photo. */
export const tourImagePath = ({ id, companyId }) => `/api/v1/companies/${companyId}/tour-images/${id}`;

/** A 4:3 picture fading from one colour to another, so seeded tours have photos without shipping any. */
function gradientPng(from, to) {
  const [width, height] = [120, 90];
  const rows = Buffer.alloc(height * (1 + width * 3));
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      for (let channel = 0; channel < 3; channel += 1) {
        const value = from[channel] + ((to[channel] - from[channel]) * y) / height;
        rows[y * (1 + width * 3) + 1 + x * 3 + channel] = value;
      }
    }
  }
  const chunk = (name, data) => {
    const body = Buffer.concat([Buffer.from(name, "latin1"), data]);
    const frame = Buffer.alloc(8);
    frame.writeUInt32BE(data.length, 0);
    frame.writeUInt32BE(crc32(body), 4);
    return Buffer.concat([frame.subarray(0, 4), body, frame.subarray(4)]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(rows)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/** Three photos for every tour that is or was on the portal. */
export function seedTourImages(db) {
  const skies = [
    [
      [125, 190, 226],
      [24, 96, 122],
    ],
    [
      [247, 200, 140],
      [140, 78, 60],
    ],
    [
      [180, 214, 170],
      [40, 92, 66],
    ],
  ].map(([from, to]) => gradientPng(from, to));
  db.tourImages = [];
  for (const tour of db.tours.filter((item) => item.status !== "DRAFT")) {
    tour.images = skies.map((content, sortOrder) => {
      const file = { id: newId(), companyId: tour.companyId, fileName: "photo.png", mimeType: "image/png", content };
      db.tourImages.push(file);
      return { url: tourImagePath(file), alt: `${tour.title}, ảnh ${sortOrder + 1}`, sortOrder };
    });
  }
}
