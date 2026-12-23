---
sidebar_position: 2
---

# Translate Your Site

Dev-Mountain currently runs in English only, but Docusaurus has built-in **i18n (internationalisation)** support if a multi-language version is ever needed. Below is the full reference for enabling it.

## Configure i18n

Modify `docusaurus.config.js` to add support for the `fr` locale:

```js title="docusaurus.config.js"
export default {
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'fr'],
  },
};
```

## Translate a doc

Copy a file, such as `docs/tutorial-basics/alerts.md`, to the `i18n/fr` folder:

```bash
mkdir -p i18n/fr/docusaurus-plugin-content-docs/current/tutorial-basics

cp docs/tutorial-basics/alerts.md i18n/fr/docusaurus-plugin-content-docs/current/tutorial-basics/alerts.md
```

Translate `i18n/fr/docusaurus-plugin-content-docs/current/tutorial-basics/alerts.md` into French.

## Start your localized site

Start your site on the French locale:

```bash
npm run start -- --locale fr
```

Your localized site is accessible at [http://localhost:3000/fr/](http://localhost:3000/fr/) and the page you copied is translated.

:::caution

In development, you can only use one locale at a time.

:::

## Add a Locale Dropdown

To navigate seamlessly across languages, add a locale dropdown.

Modify the `docusaurus.config.js` file:

```js title="docusaurus.config.js"
export default {
  themeConfig: {
    navbar: {
      items: [
        // highlight-start
        {
          type: 'localeDropdown',
        },
        // highlight-end
      ],
    },
  },
};
```

The locale dropdown now appears in your navbar:

![Locale Dropdown](./img/localeDropdown.png)

## Build your localized site

Build your site for a specific locale:

```bash
npm run build -- --locale fr
```

Or build your site to include all the locales at once:

```bash
npm run build
```
