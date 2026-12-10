// Site coordinator (Layer 2) — wiring only, no behaviour of its own.
(function () {
	// A link in the collapsed mobile menu scrolls (ln-scroll); once it does,
	// close the menu through ln-toggle's attribute contract.
	document.addEventListener('ln-scroll:scrolled', function (e) {
		const menu = document.getElementById('site-menu');
		if (menu && menu.contains(e.target)) menu.setAttribute('data-ln-toggle', 'close');
	});

	// "Print / save as PDF": the browser's own dialog, styled by _print.scss.
	document.addEventListener('click', function (e) {
		if (e.target.closest('[data-cv-print]')) window.print();
	});
})();
