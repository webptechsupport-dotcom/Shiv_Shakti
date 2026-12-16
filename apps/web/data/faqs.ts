import type { FAQItem } from "@/types";

export const FAQS: FAQItem[] = [
  {
    id: "faq-booking",
    category: "Booking",
    question: "How do I book a bus ticket on this Shiv Shakti Travels POC?",
    answer:
      "Select your departure city, destination, and journey date on the homepage search widget. Choose a coach from the search results, pick your preferred seats and boarding/dropping points, enter passenger details, and complete the simulated payment to receive a demonstration ticket.",
  },
  {
    id: "faq-seats",
    category: "Seats & Boarding",
    question: "Can I choose specific upper/lower berths or window seats?",
    answer:
      "Yes. Our interactive seat map lets you switch between Lower and Upper decks (on Sleeper coaches) and click any available white seat to select or deselect it. Temporarily reserved seats appear in amber and booked seats appear in grey.",
  },
  {
    id: "faq-payment",
    category: "Payments & Refunds",
    question: "Are real payments processed during checkout?",
    answer:
      "No. This is a client-presentation Proof of Concept (POC). The payment screen simulates UPI, Credit Card, Debit Card, and Net Banking flows without collecting real card numbers, banking credentials, or processing real money.",
  },
  {
    id: "faq-ticket",
    category: "Booking",
    question: "Can I download and print my digital bus ticket?",
    answer:
      "Yes. Once the simulated payment succeeds, you can immediately download a formatted PDF ticket (generated client-side via jsPDF) or print the boarding pass. Every ticket is clearly labeled as a demonstration ticket not valid for actual travel.",
  },
  {
    id: "faq-cancellation",
    category: "Payments & Refunds",
    question: "What is the cancellation and refund policy?",
    answer:
      "Draft Policy (Subject to Client Approval): In a live deployment, cancellations made 24+ hours before departure would typically qualify for a higher refund slab, while last-minute cancellations incur standard deductions. Inside My Bookings, you can test demonstration cancellations and view simulated refund statuses.",
    isDraftPolicy: true,
  },
  {
    id: "faq-boarding",
    category: "Seats & Boarding",
    question: "How early should passengers arrive at boarding points?",
    answer:
      "Draft Guideline (Subject to Client Approval): Passengers are generally advised to arrive at their selected boarding point at least 20 minutes prior to the scheduled departure time with valid photo identification.",
    isDraftPolicy: true,
  },
  {
    id: "faq-luggage",
    category: "Travel Support",
    question: "What amenities and luggage allowances apply to each coach?",
    answer:
      "Amenities vary by coach category (Volvo Multi-Axle AC Sleeper, Luxury AC Semi-Sleeper, Premium AC Seater, and Deluxe Non-AC Seater) and are configurable per schedule. Final baggage limits and onboard inclusions are subject to client confirmation.",
    isDraftPolicy: true,
  },
  {
    id: "faq-support",
    category: "Travel Support",
    question: "How can I reach Shiv Shakti Travels customer assistance?",
    answer:
      "Use the Contact Us page for demonstration support inquiries. Verified phone, email, office address, and live WhatsApp dispatch details will be connected once client contact details are finalized.",
  },
];
