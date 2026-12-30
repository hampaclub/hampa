import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import de from "@/i18n/messages/de.json";
import en from "@/i18n/messages/en.json";
import fa from "@/i18n/messages/fa.json";
import { directionOf, type Locale } from "@/i18n/routing";

const messages = { fa, en, de };

/** Renders with the real translations, and `lang` and `dir` on <html> as the layout sets them. */
export function renderIntl(ui: ReactElement, { locale }: { locale: Locale }) {
  document.documentElement.lang = locale;
  document.documentElement.dir = directionOf(locale);
  return render(
    <NextIntlClientProvider
      locale={locale}
      messages={messages[locale]}
      timeZone="Europe/Berlin"
    >
      {ui}
    </NextIntlClientProvider>,
  );
}
