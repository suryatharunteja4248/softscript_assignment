console.log("JS Loaded");

document.addEventListener('DOMContentLoaded', function(){
	const container = document.querySelector('.testimonial-grid');
	if(!container) return;

	// Duplicate existing testimonial cards once to allow scrolling through more items
	const items = Array.from(container.children);
	items.forEach(node => {
		const clone = node.cloneNode(true);
		container.appendChild(clone);
	});

	const prevBtn = document.getElementById('testimonial-prev');
	const nextBtn = document.getElementById('testimonial-next');

	function scrollByAmount(amount){
		container.scrollBy({ left: amount, behavior: 'smooth' });
	}

	function getCardScrollStep(){
		const firstCard = container.querySelector('.testimonial-card');
		if(!firstCard) return Math.floor(container.clientWidth * 0.8) || 300;
		const cardRect = firstCard.getBoundingClientRect();
		const style = getComputedStyle(container);
		const gapStr = style.gap || style.columnGap || '0px';
		const gap = parseFloat(gapStr) || 0;
		return Math.round(cardRect.width + gap);
	}

	if(nextBtn) nextBtn.addEventListener('click', () => scrollByAmount(getCardScrollStep()));
	if(prevBtn) prevBtn.addEventListener('click', () => scrollByAmount(-getCardScrollStep()));

	// --- Services: click a service card to scroll it into view and sync dots ---
	const servicesGrid = document.querySelector('.services-grid');
	const servicesDotsContainer = document.querySelector('.services-dots');

	if(servicesGrid){
		// capture original set
		const originalCards = Array.from(servicesGrid.querySelectorAll('.service-card'));
		const originalCount = originalCards.length;

		// duplicate cards once to allow smoother scrolling
		originalCards.forEach(node => servicesGrid.appendChild(node.cloneNode(true)));

		// now get the full list (original + clones)
		let serviceCards = Array.from(servicesGrid.querySelectorAll('.service-card'));

		// ensure dots match number of ORIGINAL cards
		function buildDots(){
			if(!servicesDotsContainer) return;
			servicesDotsContainer.innerHTML = '';
			for(let i=0;i<originalCount;i++){
				const span = document.createElement('span');
				if(i===0) span.classList.add('active');
				servicesDotsContainer.appendChild(span);
				span.addEventListener('click', () => {
					scrollToOriginalCard(i);
				});
			}
		}

		function scrollToOriginalCard(index){
			// prefer scrolling to the nearest instance of this original index
			const candidates = serviceCards.filter((_, i) => i % originalCount === index);
			if(candidates.length === 0) return;
			// pick candidate closest to current viewport center
			const center = servicesGrid.scrollLeft + servicesGrid.clientWidth/2;
			let best = candidates[0];
			let bestDist = Infinity;
			candidates.forEach(card => {
				const cardCenter = card.offsetLeft + card.offsetWidth/2;
				const dist = Math.abs(cardCenter - center);
				if(dist < bestDist){ bestDist = dist; best = card; }
			});
			const left = best.offsetLeft - (servicesGrid.clientWidth - best.offsetWidth)/2;
			servicesGrid.scrollTo({ left, behavior: 'smooth' });
			updateDots(index);
		}

		function updateDots(activeIndex){
			if(!servicesDotsContainer) return;
			const dots = Array.from(servicesDotsContainer.children);
			dots.forEach((d, i) => d.classList.toggle('active', i=== (activeIndex % originalCount)));
		}

		// click any card -> scroll to its original index
		serviceCards.forEach((card, idx) => {
			const originalIndex = idx % originalCount;
			card.addEventListener('click', () => scrollToOriginalCard(originalIndex));
		});

		// on scroll, find nearest card and update dots (map to original index)
		let scrollTimeout;
		servicesGrid.addEventListener('scroll', () => {
			clearTimeout(scrollTimeout);
			scrollTimeout = setTimeout(() => {
				const center = servicesGrid.scrollLeft + servicesGrid.clientWidth/2;
				let nearest = 0;
				let minDist = Infinity;
				serviceCards.forEach((card, i) => {
					const cardCenter = card.offsetLeft + card.offsetWidth/2;
					const dist = Math.abs(cardCenter - center);
					if(dist < minDist){ minDist = dist; nearest = i; }
				});
				updateDots(nearest % originalCount);
			}, 100);
		});

		buildDots();
	}
});