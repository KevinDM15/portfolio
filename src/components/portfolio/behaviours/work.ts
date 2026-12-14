/*
 * The work ledger: rows with a body open into what I did, one at a time, and the preview plate beside the ledger
 * shows the row under the pointer or, failing that, the open row (or the first one). Demo videos play only while
 * their preview is visible, and never for people who asked for less motion.
 */
import type { Behaviour } from './context';

export const work: Behaviour = ({ $, $$, reduceMotion }) => {
	const heads = $$<HTMLElement>('[data-work]');
	const slides = $$<HTMLElement>('[data-slide]');
	let open = -1;

	const play = (scope: HTMLElement, on: boolean) => scope.querySelectorAll<HTMLVideoElement>('[data-k="demo"]').forEach((v) => {
		if (on && !reduceMotion && v.offsetParent) v.play().catch(() => {}); else v.pause();
	});
	const show = (index: number) => slides.forEach((s) => {
		const on = Number(s.dataset.slide) === index;
		if (on) s.dataset.on = ''; else delete s.dataset.on;
		play(s, on);
	});
	const resting = () => (open < 0 ? 0 : open);
	const set = (head: HTMLElement, expanded: boolean) => {
		head.setAttribute('aria-expanded', String(expanded));
		const panel = $<HTMLElement>('#' + head.getAttribute('aria-controls'));
		if (!panel) return;
		panel.hidden = !expanded;
		play(panel, expanded);
	};

	heads.forEach((head) => {
		const index = Number(head.dataset.work);
		head.addEventListener('pointerenter', () => show(index));
		head.addEventListener('pointerleave', () => show(resting()));
		if (!head.hasAttribute('aria-controls')) return;
		head.addEventListener('click', () => {
			open = open === index ? -1 : index;
			heads.forEach((other) => { if (other.hasAttribute('aria-controls')) set(other, Number(other.dataset.work) === open); });
			show(open < 0 ? index : open);
		});
	});
	show(0);
};
