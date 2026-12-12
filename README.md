# Flow Fake Transfer Simulator

A frontend-only fake money-transfer app built with React and Vite. It has a sample balance, saved contacts, transfer form, and local transaction history. Add a contact by name and username to use them in the simulated transfer flow.

**Simulation only:** no real funds move, and there is no connection to a bank, payment processor, contact directory, or backend. Contacts, balance, and activity are stored in the browser's local storage.

## Run locally

```sh
npm install
npm run dev
```

## Build

```sh
npm run build
```

The GitHub Actions workflow deploys the app to GitHub Pages when changes are pushed to `main`.
