export interface Testimonial {
  id: string;
  initials: string;
  name: string;
  locality: string;
  service: string;
  rating: number;
  review: string;
}

export const hyderabadTestimonials: Testimonial[] = [
  {
    id: 'banjara-hills-itr',
    initials: 'RK',
    name: 'Rajeshwari Kulkarni',
    locality: 'Banjara Hills',
    service: 'GST, ITR & TDS Filing',
    rating: 5,
    review:
      'Every deduction and capital-gains schedule was reconciled without jargon. I knew the exact professional charge upfront before a single form was prepared.',
  },
  {
    id: 'jubilee-hills-company',
    initials: 'SF',
    name: 'Syed Farhanuddin',
    locality: 'Jubilee Hills',
    service: 'Company Registration',
    rating: 5,
    review:
      'Incorporating our Pvt Ltd entity felt effortless. They handled name approval, MCA filings, PAN/TAN and Udyam in a clear sequence with timely status notes.',
  },
  {
    id: 'madhapur-gst',
    initials: 'VR',
    name: 'Venkat Reddy',
    locality: 'Madhapur',
    service: 'GST Registration',
    rating: 5,
    review:
      'Our IT consulting firm needed clean GST onboarding and input-credit guidance. Their checklist flagged missing landlord proofs early and saved us weeks.',
  },
  {
    id: 'begumpet-fssai',
    initials: 'MA',
    name: 'Meghna Agarwal',
    locality: 'Begumpet',
    service: 'FSSAI Food Licence',
    rating: 5,
    review:
      'For our cloud kitchen launch, they separated government fees from advisory charges transparently and guided us through every premise compliance requirement.',
  },
  {
    id: 'hitec-city-trademark',
    initials: 'PR',
    name: 'Prashanth Rao',
    locality: 'HITEC City',
    service: 'Trademark Registration',
    rating: 5,
    review:
      'Before scaling our SaaS brand, they ran a thorough class search and filed our wordmark cleanly. Clear, responsive support right on WhatsApp.',
  },
  {
    id: 'gachibowli-food-trade',
    initials: 'AD',
    name: 'Ananya Deshmukh',
    locality: 'Gachibowli',
    service: 'Food Licence (FSSAI) & Trade',
    rating: 5,
    review:
      'Getting our café compliant with FSSAI, GST and municipal trade permits under one desk meant zero back-and-forth with multiple agents.',
  },
  {
    id: 'secunderabad-trade-labour',
    initials: 'KG',
    name: 'Kiran Kumar Goud',
    locality: 'Secunderabad',
    service: 'Trade & Labour Licence',
    rating: 5,
    review:
      'From municipal Trade Licence to Shops & Establishments registration for our retail showroom, every document was reviewed carefully before submission.',
  },
  {
    id: 'somajiguda-iec',
    initials: 'MT',
    name: 'Mohammed Tariq Ali',
    locality: 'Somajiguda',
    service: 'Import Export Code',
    rating: 5,
    review:
      'Straightforward DGFT IEC registration for our specialty trade venture. Honest timelines, zero hidden fees and crisp guidance on next compliance steps.',
  },
];
