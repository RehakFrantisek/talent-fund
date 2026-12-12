import { detectImageType } from './image-type';
import { isAllowedImageUrl } from './image-url';

describe('detectImageType', () => {
  const pad = (bytes: number[]) => Buffer.concat([Buffer.from(bytes), Buffer.alloc(16)]);

  it('detects PNG, JPEG, GIF and WEBP', () => {
    expect(detectImageType(pad([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))?.extension).toBe('png');
    expect(detectImageType(pad([0xff, 0xd8, 0xff, 0xe0]))?.extension).toBe('jpg');
    expect(detectImageType(Buffer.concat([Buffer.from('GIF89a'), Buffer.alloc(16)]))?.extension).toBe('gif');
    expect(detectImageType(Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBP'), Buffer.alloc(8)]))?.extension).toBe('webp');
  });

  it('rejects SVG, HTML and other content', () => {
    expect(detectImageType(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'))).toBeNull();
    expect(detectImageType(Buffer.from('<html><body>hi</body></html>'))).toBeNull();
    expect(detectImageType(Buffer.from('short'))).toBeNull();
  });
});

describe('isAllowedImageUrl', () => {
  it.each(['/uploads/abc.png', '/uploads/1773432606292-520334529.png', '/uploads/x.JPG', '/placeholders/project-1.svg'])('allows %s', (url) => {
    expect(isAllowedImageUrl(url)).toBe(true);
  });

  it.each(['javascript:alert(1)', 'https://example.com/a.png', '/uploads/a.svg', '/uploads/../a.png', '/uploads/sub/a.png', 'data:image/png;base64,AAAA', '/uploads/a.png?x=1'])(
    'rejects %s',
    (url) => {
      expect(isAllowedImageUrl(url)).toBe(false);
    },
  );
});
