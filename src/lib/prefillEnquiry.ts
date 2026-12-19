export function prefillEnquiry(serviceTitle: string, extraMessage?: string) {
  const form = document.querySelector<HTMLElement>('[data-enquiry-form]');
  if (!form) return;
  const select = form.querySelector<HTMLSelectElement>('[name="service"]');
  const msg = form.querySelector<HTMLTextAreaElement>('[name="message"]');
  if (select) select.value = serviceTitle;
  if (msg && extraMessage) msg.value = extraMessage;
  form.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
