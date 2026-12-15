# Сторонние материалы и лицензии / Third-party notices

Версия 1.4.18. Этот документ относится к текущему исходному коду и опубликованной сборке, а не является лицензией на саму «Стяголаб».

## Флаги
- Flagpedia / FlagCDN: https://flagpedia.net/download/vector ; условия https://flagpedia.net/terms . По заявлению источника, изображения находятся в общественном достоянии (Public Domain), основаны на Wikimedia Commons, свободны для коммерческого и некоммерческого использования. Обратная ссылка приветствуется, но не обязательна. Все 250 SVG загружаются при сборке; `build.py` печатает SHA-256 архива для идентификации использованного набора. Сами SVG не редактируются, только кодируются в base64.
- Индивидуальный правовой статус каждого SVG не подтверждён независимой проверкой. Использование государственных символов может регулироваться отдельно от авторского права.

## Справочные данные
- **Unicode CLDR через Babel 2.18.0**: названия стран на русском, английском и местных языках, названия языков, выборка языков по territoryInfo, с ручными заменами и дополнениями; Unicode License V3, полный текст в `Unicode-LICENSE.txt` (Copyright © 2004-2025 Unicode, Inc.). Источники https://cldr.unicode.org/ и https://babel.pocoo.org/en/latest/license.html . `Babel-LICENSE.txt` содержит уведомление BSD для инструмента Babel; его программный код не поставляется.
- **CountryInfo 0.1.2**, Copyright (c) 2018 Porimol Chandro: исходные телефонные коды с ручными исправлениями. MIT, полный текст в `CountryInfo-LICENSE.txt`. https://github.com/porimol/countryinfo .
- **ISO 3166 / pycountry 24.6.1**: перечень двухбуквенных кодов, дополненный XK, получен через pycountry (данные Debian iso-codes); фактические коды включены в справочник, библиотека, её код и базы целиком не поставляются. Для прозрачности приложены `Pycountry-LICENSE.txt`, `Pycountry-COPYRIGHT.txt` и `ISO-CODES-NOTICE.txt` (уведомление локального пакета Debian iso-codes, не подтверждение точной версии его копии в pycountry). https://github.com/pycountry/pycountry ; https://salsa.debian.org/iso-codes-team/iso-codes .
- Столицы, классификация материков и частей света и исключения для доменов и телефонных кодов составлены/дополнены вручную. Справочные источники: IANA https://www.iana.org/domains/root/db и ITU https://www.itu.int/ITU-T/inr/nnp/ . Не предполагается лицензирование всего справочника одной сторонней лицензией; точность отдельных записей требует проверки.

- **Валюты**: Unicode CLDR через Babel 2.18.0 (`get_territory_currencies`, `get_currency_name`, дата 15.12.2026), с ручными дополнениями и поправками; приложенные лицензии Unicode и Babel применяются к этим данным. Справочные источники: SIX (ISO 4217) https://www.six-group.com/en/products-services/financial-information/market-reference-data/data-standards.html ; ЕЦБ (переход Болгарии на евро) https://www.ecb.europa.eu/euro/changeover/bulgaria/html/index.en.html ; CBCS (карибский гульден) https://www.centralbank.cw/functions/banknotes-coins/caribbean-guilder/frequently-asked-questions ; сведения о ZiG: https://zimembassydc.org/domestic-economy/ . Список учебный, не полный перечень средств платежа, не проверен индивидуально для каждой территории.

Символы валют: Unicode CLDR через Babel 2.18.0 (`get_currency_symbol`, локальные языковые настройки), с ручными уточнениями и кодами ISO 4217 в качестве резервных обозначений. Символы выводятся текстом системным шрифтом; сторонние иконки и шрифты не поставляются. Отдельная проверка каждого обозначения не проводилась.

## Иконка и собственный код
Иконка использует тот же нарисованный в проекте геометрический знак флага, что и кнопка каталога. Сторонние иконки не добавлены. Отдельная лицензия на собственный код не назначена.

## Исторические версии
Ранние версии использовали Worldflags (Wilhelm Haager; LPPL 1.3 или новее, https://ctan.org/pkg/worldflags), Google Noto Emoji (Apache 2.0; https://github.com/googlefonts/noto-emoji) и картографические данные Natural Earth (Public Domain; https://www.naturalearthdata.com/about/terms-of-use/). В текущей сборке эти изображения и карты не используются. `Apache-2.0.txt` сохранён для истории. Обновление не удаляет старые коммиты и релизы GitHub; их отдельная проверка не проводилась. Уведомления не являются юридической гарантией.

Местные названия и основные языки: данные CLDR/Babel 2.18.0 с ручными дополнениями, лицензии Unicode и Babel уже приложены. Это учебная выборка, не полный перечень официальных или региональных языков; некоторые самоназвания и написания требуют индивидуальной проверки.
