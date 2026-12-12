# Flow Fake Transfer App

A frontend-only fake money-transfer app built with React and Vite. It has a real balance, saved contacts, transfer form, and real transaction history. Add a contact by phone and network to use them in the simulated transfer flow.

**Transfers only:** no real funds move, and there is connection to a bank, payment processor, contact directory, or backend. Contacts, balance, and activity are stored in the browser's local storage.

## Run live

And real. enter Contact, balance, and the Contact should receive a massage.

```sh
npm install
npm run dev
```

## Build

```sh
npm run build
```

The GitHub Actions workflow deploys the app to GitHub Pages when changes are pushed to `main`.
