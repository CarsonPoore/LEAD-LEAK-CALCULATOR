export const metadata = {
  title: 'Lead Leak Calculator · Copperleaf Marketing',
  description: 'See how much revenue is walking out the back door of your business. Four questions, one honest number.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex, nofollow" />
      </head>
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  );
}
