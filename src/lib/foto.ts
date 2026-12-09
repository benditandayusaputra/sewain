// Kompres foto unggahan ke WebP (fallback JPEG kalau browser tidak bisa encode WebP) sebelum disimpan
// di localStorage. Sisi terpanjang 960 px supaya muat di kuota penyimpanan.
export async function kompresFoto(file: File, sisi = 960, kualitas = 0.72): Promise<string> {
	if (!file.type.startsWith('image/'))
		throw new Error('Berkas ini bukan foto. Pilih berkas JPG, PNG, atau WebP.');
	const bmp = await createImageBitmap(file).catch(() => {
		throw new Error('Foto tidak bisa dibaca. Coba ambil ulang atau pilih foto lain.');
	});
	const skala = Math.min(1, sisi / Math.max(bmp.width, bmp.height));
	const w = Math.round(bmp.width * skala);
	const h = Math.round(bmp.height * skala);
	const kanvas = document.createElement('canvas');
	kanvas.width = w;
	kanvas.height = h;
	kanvas.getContext('2d')!.drawImage(bmp, 0, 0, w, h);
	bmp.close();
	const webp = kanvas.toDataURL('image/webp', kualitas);
	return webp.startsWith('data:image/webp') ? webp : kanvas.toDataURL('image/jpeg', kualitas);
}
