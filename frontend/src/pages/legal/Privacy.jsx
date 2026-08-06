import { Link } from 'react-router-dom';

export default function Privacy() {
  return (
    <div className="container-app px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-secondary">Legal</p>
        <h1 className="mt-2 font-display text-4xl font-bold text-text dark:text-white">
          Privacy Policy
        </h1>
        <p className="mt-4 text-muted">
          WorkHive collects account information such as your name, email, profile details, and
          activity needed to operate the marketplace — including orders, messages, and payment
          records. We use this data to provide services, improve the product, and keep the platform
          secure.
        </p>
        <ul className="mt-6 list-disc space-y-2 pl-5 text-sm text-muted">
          <li>Passwords are hashed and never stored in plain text.</li>
          <li>Payment processing is handled through Stripe when configured.</li>
          <li>You can update profile information from your dashboard settings.</li>
          <li>We do not sell personal data to third-party advertisers.</li>
        </ul>
        <Link to="/" className="btn-primary mt-8 inline-flex">
          Back to home
        </Link>
      </div>
    </div>
  );
}
