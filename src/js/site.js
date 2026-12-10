// Site coordinator (Layer 2) — wiring only, no behaviour of its own.
// A link in the collapsed mobile menu scrolls (ln-scroll); once it does,
// close the menu through ln-toggle's attribute contract.
(function () {
	document.addEventListener('ln-scroll:scrolled', function (e) {
		const menu = document.getElementById('site-menu');
		if (menu && menu.contains(e.target)) menu.setAttribute('data-ln-toggle', 'close');
	});
})();
