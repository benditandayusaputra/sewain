<script lang="ts">
	// D04: filter lensa untuk material kaca (dipakai lewat `backdrop-filter: url(#lensa)` di app.css).
	// Peta pergeseran: kanal merah naik dari kiri ke kanan, hijau dari atas ke bawah, dan tengahnya
	// abu netral (tanpa geser). Hasilnya latar di tepi panel membias seperti tepi kaca tebal.
	const peta =
		"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'>" +
		"<defs><linearGradient id='r'><stop offset='0' stop-color='%23000'/><stop offset='1' stop-color='%23f00'/></linearGradient>" +
		"<linearGradient id='g' x2='0' y2='1'><stop offset='0' stop-color='%23000'/><stop offset='1' stop-color='%230f0'/></linearGradient>" +
		"<filter id='b' x='-20%' y='-20%' width='140%' height='140%'><feGaussianBlur stdDeviation='4'/></filter></defs>" +
		"<rect width='100' height='100' fill='url(%23r)'/>" +
		"<rect width='100' height='100' fill='url(%23g)' style='mix-blend-mode:screen'/>" +
		"<rect x='7' y='7' width='86' height='86' rx='16' fill='rgb(128,128,128)' filter='url(%23b)'/></svg>";
</script>

<svg aria-hidden="true" focusable="false" width="0" height="0" style="position:absolute;pointer-events:none">
	<filter
		id="lensa"
		x="0"
		y="0"
		width="1"
		height="1"
		primitiveUnits="objectBoundingBox"
		color-interpolation-filters="sRGB"
	>
		<feImage href={peta} x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="peta" />
		<feDisplacementMap in="SourceGraphic" in2="peta" scale="0.06" xChannelSelector="R" yChannelSelector="G" />
	</filter>
</svg>
