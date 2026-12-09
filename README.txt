CarT Online Shopping — Starter Website
=======================================

Files
-----
index.html       Main shopping website
style.css        Website design and responsive layout
app.js           Firebase Authentication, products, cart and orders
firestore.rules  Starter Firestore security rules

Firebase project configured in app.js:
cart-81e91

Admin email configured in app.js and firestore.rules:
mhkchowdhury2002@gmail.com

IMPORTANT BEFORE PUBLISHING
---------------------------
1. In Firebase Console, open Authentication > Sign-in method and enable
   Email/Password.
2. Create or open a Cloud Firestore database in the SAME Firebase project
   (cart-81e91).
3. In Firestore > Rules, review and publish firestore.rules.
4. In Firebase Authentication > Settings > Authorized domains, add your
   GitHub Pages domain (for example: YOUR-USERNAME.github.io).
5. Create the admin account using the admin email above. This starter checks
   the signed-in email for the admin interface; for production, use Firebase
   custom claims and a trusted server-side admin provisioning process.
6. Upload index.html, style.css and app.js to the root of a GitHub repository.
   Enable GitHub Pages from Settings > Pages, branch main, folder /(root).

Firestore collections used
--------------------------
products:
  name, price, category, image, description, active, createdAt

orders:
  uid, email, items, total, status, createdAt

Currency
--------
The starter UI displays prices in BDT (৳). Change the currency display in
app.js and index.html if you want a different currency.

SECURITY AND PAYMENT NOTICE
---------------------------
This is a starter/demo implementation. The browser submits order totals and
item prices, so these values must NOT be trusted for real payment or
fulfilment. Before accepting real orders or payments, implement a trusted
backend (for example Cloud Functions) that reads product prices from
Firestore and calculates totals server-side. Add stock checks, validation,
rate limiting, privacy policy, delivery details and a payment provider.
Do not store card details in Firestore.

Firebase web config contains a public client API key. Protect your project
with correct Firestore rules, Authentication settings and API restrictions.
Never put service-account private keys or other secrets in frontend files.
