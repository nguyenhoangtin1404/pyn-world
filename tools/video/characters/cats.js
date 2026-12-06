// @ts-check
// The cat family and cats at work: presets for a script's cast ("preset": "ong-meo"). Pure data — a
// species, its look (species/cat.js: coat, fur, ears, eyes, tail, face), a body (toon/bodies.js), an outfit
// (outfits/), accessories (accessories/), a voice pitch (× the species' voice: a baby higher, a grandparent
// lower) and a name for the dialogue box. Anything the cast entry gives overrides the preset.
export const CATS = {
  // Gia đình mèo (the family)
  'ong-meo': { name: 'Ông Mèo', species: 'cat', body: 'elder', pitch: 0.82,
    look: { coat: 'grey', fur: 'long', eyes: 'amber', face: 'round' },
    outfit: { id: 'cardigan', color: '#7a6a5a' }, accessories: [{ id: 'glasses', color: '#8a6a3a' }, 'cane'] },
  'ba-meo': { name: 'Bà Mèo', species: 'cat', body: 'elder', pitch: 0.92,
    look: { coat: 'white', ears: 'fold', eyes: 'blue', face: 'round' },
    outfit: { id: 'cardigan', color: '#c77d9a', skirt: '#6b4f6a' }, accessories: ['glasses', 'handbag'] },
  'bo-meo': { name: 'Bố Mèo', species: 'cat', body: 'chubby', pitch: 0.9,
    look: { coat: 'tabby', eyes: 'yellow' },
    outfit: { id: 'office', color: '#3d4a63' }, accessories: ['phone'] },
  'me-meo': { name: 'Mẹ Mèo', species: 'cat', body: 'slim', pitch: 1.08,
    look: { coat: 'calico', eyes: 'green', face: 'long' },
    outfit: { id: 'ao-dai', color: '#3f8fd9', accent: '#bfe3ff' }, accessories: ['handbag'] },
  'anh-meo': { name: 'Anh Mèo', species: 'cat', body: 'child', pitch: 1.2,
    look: { coat: 'tuxedo', eyes: 'yellow' },
    outfit: { id: 'student' }, accessories: ['backpack'] },
  'em-be': { name: 'Bé Mèo', species: 'cat', body: 'baby', pitch: 1.38,
    look: { coat: 'grey', fur: 'curly', eyes: 'odd', face: 'round', tail: 'short' },
    outfit: { id: 'onesie' }, accessories: ['pacifier', 'bow'] },

  // Mèo đi làm (cats at work)
  'meo-bac-si': { name: 'Bác sĩ Mèo', species: 'cat', body: 'slim', pitch: 1,
    look: { coat: 'siamese', face: 'long' }, outfit: { id: 'doctor' }, accessories: ['glasses'] },
  'meo-dau-bep': { name: 'Đầu bếp Mèo', species: 'cat', body: 'chubby', pitch: 0.95,
    look: { coat: 'solid', eyes: 'copper', face: 'round' }, outfit: { id: 'chef' }, accessories: ['chef-hat'] },
  'meo-canh-sat': { name: 'Cảnh sát Mèo', species: 'cat', body: 'muscular', pitch: 0.88,
    look: { coat: 'black', eyes: 'yellow' }, outfit: { id: 'police' }, accessories: ['police-cap'] },
  'meo-giao-vien': { name: 'Cô giáo Mèo', species: 'cat', body: 'petite', pitch: 1.1,
    look: { coat: 'calico', ears: 'fold', eyes: 'amber' }, outfit: { id: 'teacher', skirt: '#4b4f63' }, accessories: ['glasses', 'book'] },
  'meo-van-dong-vien': { name: 'Vận động viên Mèo', species: 'cat', body: 'muscular', pitch: 1,
    look: { coat: 'tabby', ears: 'big', eyes: 'green' }, outfit: { id: 'athlete', number: 7 }, accessories: [{ id: 'headband', color: '#e63946' }] },
  'meo-hoa-si': { name: 'Họa sĩ Mèo', species: 'cat', body: 'normal', pitch: 1.05,
    look: { coat: 'white', fur: 'long', face: 'flat', eyes: 'odd' }, outfit: { id: 'artist' }, accessories: ['beret', 'brush'] },
  'meo-khoa-hoc': { name: 'Nhà khoa học Mèo', species: 'cat', body: 'slim', pitch: 0.97,
    look: { coat: 'grey', fur: 'curly', eyes: 'amber' }, outfit: { id: 'scientist' }, accessories: ['goggles', 'flask'] },
  'meo-van-phong': { name: 'Mèo Văn Phòng', species: 'cat', body: 'normal', pitch: 1,
    look: { coat: 'tuxedo', eyes: 'green' }, outfit: { id: 'office', color: '#5a6b7d', tie: '#2f6fd1' }, accessories: ['phone'] },
  'meo-thuong-ngay': { name: 'Mèo Cam', species: 'cat', body: 'petite', pitch: 1.05,
    look: { coat: 'tabby', fur: 'long', eyes: 'amber' }, outfit: { id: 'tee' }, accessories: [] },

  // Giống mèo (breeds), bare so their coat shows — dress them with "outfit" in the cast
  'meo-anh-long-ngan': { name: 'Mèo Anh lông ngắn', species: 'cat', body: 'chubby', pitch: 0.95,
    look: { coat: 'solid', face: 'round', eyes: 'copper', ears: 'up' }, outfit: { id: 'bare' }, accessories: [] },
  'meo-anh-long-dai': { name: 'Mèo Anh lông dài', species: 'cat', body: 'chubby', pitch: 0.98,
    look: { coat: 'solid', fur: 'long', face: 'round', eyes: 'copper' }, outfit: { id: 'bare' }, accessories: [] },
  'meo-van-bao': { name: 'Mèo Vân Báo', species: 'cat', body: 'slim', pitch: 1,
    look: { coat: 'bengal', face: 'long', eyes: 'green' }, outfit: { id: 'bare' }, accessories: [] },
  'meo-ai-cap': { name: 'Mèo Ai Cập không lông', species: 'cat', body: 'slim', pitch: 1.04,
    look: { coat: 'sphynx', face: 'long', eyes: 'yellow' }, outfit: { id: 'bare' }, accessories: [] },
};
