import { validateFile } from './files';
it('rejects active content and wrong signatures', async () => {
  await expect(validateFile(new Blob(['<svg/>'], { type: 'image/svg+xml' }))).rejects.toThrow();
  await expect(validateFile(new Blob(['<html>'], { type: 'image/png' }))).rejects.toThrow();
  await expect(validateFile(new Blob(['%PDF-1.5'], { type: 'application/pdf' }))).resolves.toBe(
    'pdf',
  );
});
