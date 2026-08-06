import { Link } from 'react-router-dom';

export default function Terms() {
  return (
    <div className="container-app px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-secondary">Legal</p>
        <h1 className="mt-2 font-display text-4xl font-bold text-text dark:text-white">
          Terms of Service
        </h1>
        <p className="mt-4 text-muted">
          By using WorkHive you agree to use the platform fairly, respect other users, and only
          post accurate information about services, orders, and payments. WorkHive provides tools
          to connect clients and freelancers; each party remains responsible for the quality and
          legality of their own work and communications.
        </p>
        <ul className="mt-6 list-disc space-y-2 pl-5 text-sm text-muted">
          <li>Accounts must use truthful details and secure credentials.</li>
          <li>Orders should follow the agreed package, delivery time, and revision terms.</li>
          <li>Payments are processed through the platform checkout flow.</li>
          <li>Abusive content, spam, or fraudulent activity may lead to account suspension.</li>
        </ul>
        <Link to="/" className="btn-primary mt-8 inline-flex">
          Back to home
        </Link>
      </div>
    </div>
  );
}
